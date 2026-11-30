import assert from 'node:assert/strict';
import test from 'node:test';
import { REDIS_KEYS } from '../api/_lib/config.ts';
import { UpstashRestStore } from '../api/_lib/store.ts';
import { createBaselineCodingStats } from '../src/data/coding.ts';

interface CapturedRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  command: unknown[];
}

function createMockUpstashFetch(
  responder: (command: unknown[], callIndex: number) => Response
): { fetchImpl: typeof fetch; calls: CapturedRequest[] } {
  const calls: CapturedRequest[] = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const rawHeaders = init?.headers as Record<string, string> | undefined;
    const command = JSON.parse(String(init?.body ?? '[]')) as unknown[];
    const idx = calls.length;

    calls.push({
      url: String(input),
      method: init?.method ?? 'GET',
      headers: rawHeaders ?? {},
      command,
    });

    return responder(command, idx);
  };

  return { fetchImpl, calls };
}

test('UpstashRestStore sends proper auth headers, commands, and atomic Lua args', async () => {
  const baseline = createBaselineCodingStats();
  const sampleRecord = {
    data: baseline,
    syncedAtIso: '2026-12-01T00:00:00.000Z',
    fenceEpoch: 3,
  };

  const { fetchImpl, calls } = createMockUpstashFetch((cmd) => {
    const op = cmd[0];
    if (op === 'GET' && cmd[1] === REDIS_KEYS.snapshot) {
      return new Response(JSON.stringify({ result: JSON.stringify(sampleRecord) }), { status: 200 });
    }
    if (op === 'GET' && cmd[1] === REDIS_KEYS.cooldown) {
      return new Response(JSON.stringify({ result: '2026-12-01T00:05:00.000Z' }), { status: 200 });
    }
    if (op === 'EVAL') {
      const script = String(cmd[1]);
      if (script.includes('incr')) {
        return new Response(JSON.stringify({ result: [1, 3] }), { status: 200 });
      }
      if (script.includes('expire')) {
        return new Response(JSON.stringify({ result: 1 }), { status: 200 });
      }
      if (script.includes('curEpoch')) {
        return new Response(JSON.stringify({ result: 1 }), { status: 200 });
      }
      return new Response(JSON.stringify({ result: 1 }), { status: 200 });
    }
    return new Response(JSON.stringify({ result: 'OK' }), { status: 200 });
  });

  const store = new UpstashRestStore(
    { restUrl: 'https://example.upstash.io/', restToken: 'secret-token' },
    fetchImpl
  );

  const lease = await store.acquireLease('tok-1', 15);
  assert.equal(lease.acquired, true);
  assert.equal(lease.epoch, 3);
  assert.equal(calls[0].url, 'https://example.upstash.io/');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].headers.Authorization, 'Bearer secret-token');
  assert.equal(calls[0].command[2], 2);
  assert.equal(calls[0].command[3], REDIS_KEYS.lock);
  assert.equal(calls[0].command[4], REDIS_KEYS.epoch);
  assert.equal(calls[0].command[5], 'tok-1');
  assert.equal(calls[0].command[6], 15);

  const renewed = await store.renewLease('tok-1', 15);
  assert.equal(renewed, true);
  assert.equal(calls[1].command[2], 1);
  assert.equal(calls[1].command[3], REDIS_KEYS.lock);

  const commitRes = await store.commitSnapshotWithLease('tok-1', sampleRecord, {
    nextRefreshAvailableAtIso: '2026-12-01T00:05:00.000Z',
    ttlSeconds: 300,
  });
  assert.equal(commitRes.committed, true);
  assert.equal(calls[2].command[2], 4);
  assert.equal(calls[2].command[3], REDIS_KEYS.lock);
  assert.equal(calls[2].command[4], REDIS_KEYS.snapshot);
  assert.equal(calls[2].command[5], REDIS_KEYS.snapshotEpoch);
  assert.equal(calls[2].command[6], REDIS_KEYS.cooldown);
  assert.equal(calls[2].command[7], 'tok-1');
  assert.equal(calls[2].command[9], 3);
  assert.equal(calls[2].command[10], '2026-12-01T00:05:00.000Z');
  assert.equal(calls[2].command[11], 300);

  const snapshot = await store.getSnapshot();
  assert.equal(snapshot?.fenceEpoch, 3);

  const cooldown = await store.getCooldown();
  assert.equal(cooldown?.nextRefreshAvailableAtIso, '2026-12-01T00:05:00.000Z');

  await store.setCooldown('2026-12-01T00:10:00.000Z', 300);
  assert.deepEqual(calls[5].command, [
    'SET',
    REDIS_KEYS.cooldown,
    '2026-12-01T00:10:00.000Z',
    'EX',
    300,
  ]);

  const released = await store.releaseLease('tok-1');
  assert.equal(released, true);
});

test('UpstashRestStore maps -1 and -2 commit Lua codes and handles malformed/error responses', async () => {
  const baseline = createBaselineCodingStats();
  const sampleRecord = {
    data: baseline,
    syncedAtIso: '2026-12-01T00:00:00.000Z',
    fenceEpoch: 2,
  };

  let step = 0;
  const { fetchImpl } = createMockUpstashFetch(() => {
    step += 1;
    if (step === 1) {
      return new Response(JSON.stringify({ result: -1 }), { status: 200 });
    }
    if (step === 2) {
      return new Response(JSON.stringify({ result: -2 }), { status: 200 });
    }
    if (step === 3) {
      return new Response(JSON.stringify({ result: '{corrupt-json' }), { status: 200 });
    }
    if (step === 4) {
      return new Response(JSON.stringify({ result: JSON.stringify({ missingFields: true }) }), {
        status: 200,
      });
    }
    if (step === 5) {
      return new Response('Internal Server Error', { status: 500 });
    }
    return new Response(JSON.stringify({ error: 'ERR max daily request limit exceeded' }), {
      status: 200,
    });
  });

  const store = new UpstashRestStore(
    { restUrl: 'https://example.upstash.io', restToken: 'secret' },
    fetchImpl
  );

  const lost = await store.commitSnapshotWithLease('tok', sampleRecord);
  assert.deepEqual(lost, { committed: false, reason: 'lease-lost' });

  const stale = await store.commitSnapshotWithLease('tok', sampleRecord);
  assert.deepEqual(stale, { committed: false, reason: 'stale-epoch' });

  // Corrupted or incomplete snapshot strings degrade cleanly to null rather than crashing
  assert.equal(await store.getSnapshot(), null);
  assert.equal(await store.getSnapshot(), null);

  await assert.rejects(store.acquireLease('tok', 15));
  await assert.rejects(store.getCooldown());
});
