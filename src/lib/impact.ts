import { portfolioData } from '../data/portfolio';

// Impact strip values are read from portfolio.ts at build time. If a source sentence changes so the
// pattern no longer matches, the build fails instead of showing a stale or typed-in number.
const { profile, showcase } = portfolioData;

function need(text: string, re: RegExp, what: string): RegExpMatchArray {
  const m = text.match(re);
  if (!m) throw new Error('impact: "' + what + '" not found in portfolio.ts');
  return m;
}

export interface ImpactItem {
  value: string;
  label: string;
  source: string;
}

const years = need(profile.tagline, /\d+(?:\.\d+)?\+? years/, 'years');
const apps = need(profile.tagline, /(\d+) live Flutter apps/, 'live apps');
const hallu = need(showcase[0].headline, /(\d+)%/, 'hallucination');
const sync = need(showcase[1].stats[0], /^(\d+-way)\s+(.+)$/, 'sync');

export const impact: ImpactItem[] = [
  { value: years[0], label: 'production experience', source: 'profile.tagline' },
  { value: apps[1], label: 'live apps on Google Play and the App Store', source: 'profile.tagline' },
  { value: '-' + hallu[1] + '%', label: 'hallucination rate, UniGuide AI v2 RAG evaluation', source: 'showcase[0].headline' },
  { value: sync[1], label: sync[2] + ', apartment CRM', source: 'showcase[1].stats[0]' },
];
