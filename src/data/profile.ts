import type { ProfileData } from '../types/content';

export const profile: ProfileData = {
  name: 'Parth Mane',
  headlineLines: ['BUILDING THINGS THAT', 'MAKE THE INTERNET'],
  headlineEmphasis: 'more useful.',
  summary:
    'Computer Science undergraduate interested in backend systems, full-stack development, and building useful products.',
  location: 'Pune, India',
  domain: 'parth.zya.me',
  email: 'parthmane140@gmail.com',
  socials: [
    { label: 'GitHub', url: 'https://github.com/parth60k' },
    { label: 'LinkedIn', url: 'https://linkedin.com/in/parth-mane-b28287367' },
    { label: 'Codolio', url: 'https://codolio.com/profile/static_2007' },
    { label: 'Codeforces', url: 'https://codeforces.com/profile/parth_mane6' },
  ],
  about: {
    leadPrefix: 'Learning systems by building software that ',
    leadEmphasis: 'holds up under real constraints.',
    paragraphs: [
      'I am a Computer Science undergraduate at DY Patil International University in Pune, learning software engineering primarily by shipping projects—mostly backend APIs, database schemas, permission models, and full-stack web tools.',
      'Across internship tasks and 24-to-36-hour hackathons, I tend to start from the data model and API boundary first: how requests are validated, who is allowed to touch a record, and what breaks when assumptions are wrong.',
      'Alongside web and AI integrations, I practice algorithmic problem solving in C++ on Codeforces and stay active in Pune developer communities.',
    ],
    facts: [
      { label: 'Institution', value: 'DY Patil International University, Pune' },
      { label: 'Program', value: 'B.Tech Computer Science (2025–2029)' },
      { label: 'Milestone', value: 'CodeSprint 2026 Top 35 Finalist' },
      { label: 'Focus', value: 'REST APIs · Databases · RBAC · AI SDKs' },
    ],
    focusAreas: [
      {
        index: '01',
        title: 'Backend APIs & Persistence',
        description:
          'Structuring Express REST routes, SQLite/PostgreSQL schemas, request validation with Zod, and clear API docs using Swagger.',
      },
      {
        index: '02',
        title: 'Access & Full-Stack Wiring',
        description:
          'Connecting React and TypeScript interfaces to authenticated routes with role-based boundaries instead of loose client-only state.',
      },
      {
        index: '03',
        title: 'Practical Experimentation',
        description:
          'Testing AI SDK and Gemini workflows alongside data automation and regular problem solving in C++ to tighten fundamentals.',
      },
    ],
  },
};
