import type { ProjectItem } from '../types/content';

export const projects: ProjectItem[] = [
  {
    id: 'kinova',
    name: 'KINOVA',
    tagline: 'Family Care Coordination Platform',
    event: 'CodeSprint 2026 · UPES Dehradun',
    recognition: 'Finalist — Top 35 of 1,500+ ideas',
    team: 'Team Outlaw Builders',
    problem:
      'Families sharing daily care for elders or dependents struggle to keep medication schedules and care responsibilities straight without exposing private records equally to every relative or caretaker.',
    description:
      'Role-gated family care coordination platform managing shared care circles, task assignments, and medication schedules across distinct participant permissions.',
    contribution:
      'Co-built the full-stack codebase with Team Outlaw Builders, implementing role-based access rules across owner, family member, caretaker, and recipient roles, Supabase authentication guards on Express endpoints, Zod validation, and PostgreSQL schema migrations.',
    technologies: [
      'React',
      'TypeScript',
      'Node.js',
      'Express',
      'Supabase',
      'PostgreSQL',
      'Zod',
      'Render',
      'Cloudflare Pages',
    ],
    highlights: [
      'Role-based access control separating owner, family member, caretaker, and recipient actions',
      'Express REST endpoints protected by Supabase authentication and Zod validation',
      'PostgreSQL migrations persisting care tasks and medication schedules',
    ],
    repositoryUrl: 'https://github.com/parth60k/kinova',
    liveUrl: 'https://kinova-amber.vercel.app',
    year: '2026',
    status: 'in-progress',
    featured: true,
    published: true,
  },
  {
    id: 'humified',
    name: 'HUMIFIED',
    tagline: 'Question-Driven AI Prompt Coach',
    event: 'IIIT Pune HCI Hackathon',
    problem:
      'Standard LLM interfaces either accept vague prompts quietly or rewrite them for the user without explaining which constraints or context were missing.',
    description:
      'Interactive prompt coaching web app that evaluates drafts with Gemini against a seven-dimensional Prompt DNA framework and guides revisions through targeted questions before comparing versions and exporting.',
    contribution:
      'Built the prompt evaluation workflow, question-driven coaching UI, before/after comparison view, and multi-target export flow using React 19, TypeScript, TanStack Start, Tailwind CSS v4, and the AI SDK with Gemini.',
    technologies: [
      'React 19',
      'TypeScript',
      'TanStack Start',
      'Tailwind CSS v4',
      'AI SDK',
      'Gemini',
    ],
    repositoryUrl: 'https://github.com/parth60k/IIIT-Pune-HCI-',
    liveUrl: 'https://iiit-pune-hci.vercel.app',
    year: '2026',
    status: 'prototype',
    featured: false,
    published: true,
  },
  {
    id: 'ai-campus-assistant',
    name: 'AI CAMPUS ASSISTANT',
    tagline: 'Student Workflow & Wallet Prototype',
    event: 'Monad Blitz Pune Hackathon',
    problem:
      'Students track attendance thresholds, assignment deadlines, timetables, club discovery, and activity certificates across disconnected spreadsheets and portals.',
    description:
      'Hackathon prototype bundling Gemini-powered attendance tracking, assignment planning, timetable/syllabus parsing, club matching, and certificate evaluation behind Ethers.js wallet sign-in on Monad Testnet.',
    contribution:
      'Built the student workflow tools, Gemini backend endpoints, and Ethers.js wallet sign-in flow linking campus helper utilities with Monad Testnet demo interactions.',
    technologies: [
      'React',
      'TypeScript',
      'Express',
      'Gemini API',
      'Ethers.js',
      'Monad Testnet',
    ],
    caveat:
      'Demo boundary: On-chain certificate transactions are simulated as test interactions in this hackathon prototype, not production blockchain credentials.',
    repositoryUrl: 'https://github.com/parth60k/monad-blitz-pune',
    liveUrl: 'https://monad-blitz-ruddy.vercel.app',
    year: '2026',
    status: 'prototype',
    featured: false,
    published: true,
  },
  {
    // Conditional candidate: kept unpublished until repository inspection and contribution verification.
    id: 'pickpoint',
    name: 'PickPoint',
    tagline: 'Pending repository verification',
    problem: 'Pending verification.',
    description: 'Pending verification.',
    contribution: 'Pending repository inspection and contribution verification.',
    technologies: [],
    featured: false,
    published: false,
  },
];
