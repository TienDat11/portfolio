import { portfolioData } from '../data/portfolio';
import type { ProjectTrack } from '../types';

// Slug for each project page is the project id. portfolio.ts stays the single source of truth.
export const TRACK_LABEL: Record<ProjectTrack, string> = {
  ai: 'Applied AI & RAG',
  fullstack: 'Full-Stack & Cloud',
  mobile: 'Mobile',
};

export const projects = portfolioData.projects;
export const moreProjects = portfolioData.moreProjects;
