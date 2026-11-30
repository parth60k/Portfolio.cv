export interface ExternalLink {
  label: string;
  url: string;
}

export interface AboutFact {
  label: string;
  value: string;
}

export interface AboutFocusArea {
  index: string;
  title: string;
  description: string;
}

export interface AboutSectionContent {
  leadPrefix: string;
  leadEmphasis: string;
  paragraphs: string[];
  facts: AboutFact[];
  focusAreas: AboutFocusArea[];
}

export interface ProfileData {
  name: string;
  headlineLines: string[];
  headlineEmphasis: string;
  summary: string;
  location: string;
  domain: string;
  email?: string;
  socials: ExternalLink[];
  about: AboutSectionContent;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  focus?: string;
  startDate: string;
  endDate: string;
  location?: string;
  summary?: string;
  responsibilities: string[];
  outcome?: string;
  collaborativeNote?: string;
  technologies?: string[];
  links?: ExternalLink[];
}

export type ProjectStatus = 'completed' | 'prototype' | 'in-progress' | 'archived';

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  event?: string;
  recognition?: string;
  team?: string;
  problem: string;
  description: string;
  contribution: string;
  technologies: string[];
  highlights?: string[];
  caveat?: string;
  repositoryUrl?: string;
  repositoryNote?: string;
  liveUrl?: string;
  year?: string;
  status?: ProjectStatus;
  featured: boolean;
  published: boolean;
}

export interface LeadershipItem {
  id: string;
  organization: string;
  role: string;
  startDate?: string;
  endDate?: string;
  year?: string;
  location?: string;
  kind: 'leadership' | 'program';
  summary?: string;
  link?: string;
}
