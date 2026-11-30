import type { ExperienceItem } from '../types/content';

export const experience: ExperienceItem[] = [
  {
    id: 'flyrank-ai',
    organization: 'FLYRANK AI',
    role: 'AI Intern — Backend AI Engineering',
    startDate: 'August 2026',
    endDate: 'Present',
    summary:
      'Backend REST API implementation, endpoint documentation, and request/response workflow validation backed by SQLite.',
    responsibilities: [
      'Built a RESTful Task CRUD API with Node.js and Express.js.',
      'Implemented GET, POST, PUT, and DELETE endpoints backed by SQLite.',
      'Documented endpoints with Swagger.',
      'Tested request and response behaviour using Postman and curl.',
      'Debugged and validated backend workflows.',
    ],
    outcome:
      'Delivered documented SQLite-backed CRUD endpoints with validated request/response workflows.',
    technologies: ['Node.js', 'Express.js', 'SQLite', 'Swagger', 'Postman', 'curl'],
  },
  {
    id: 'yojak',
    organization: 'YOJAK',
    role: 'Content & Automation Intern',
    startDate: 'May 2026',
    endDate: 'July 2026',
    location: 'Pune',
    summary:
      'Admissions document automation, curriculum resource authoring, and collaborative student Virtual Lab modules.',
    responsibilities: [
      'Automated admission document generation using Google Sheets, Google Docs, and Autocrat.',
      'Digitized and verified 500 student records.',
      'Created curriculum-aligned resources for an E-Resources platform serving 500+ students.',
      'Collaborated on interactive Virtual Lab modules.',
    ],
    outcome:
      'Reduced manual processing time by 80% through automated document generation and verified 500 student records.',
    collaborativeNote:
      'Scope distinction: Admissions automation and curriculum content were individual deliverables; interactive Virtual Lab modules were collaborative team work.',
    technologies: ['Google Sheets', 'Google Docs', 'Autocrat'],
  },
];
