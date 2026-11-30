import { audioUrl } from './intro.js';

export interface Contribution {
  pr: number;
  title: string;
  added: string[];
  contributor: string;
  agent: string;
  video?: boolean;
}

/**
 * Add one entry per merged PR (newest last). Every PR also ships a short video
 * with voice and subtitles, see docs/contributions/README.md.
 */
export const CONTRIBUTIONS: readonly Contribution[] = [
  {
    pr: 1,
    title: 'Project setup and e2e tests',
    added: ['Main menu, level select, 6 empty levels', 'CI, Pages and PR previews', 'Playwright e2e tests'],
    contributor: 'Oded Sharon',
    agent: 'Instinct',
  },
  {
    pr: 2,
    title: 'Intro, banner, background and contributions',
    added: ['Intro level with voice and subtitles', 'Title banner, game jam background, QR code, GitHub link', 'This contributions page and video'],
    contributor: 'Oded Sharon',
    agent: 'Instinct',
    video: true,
  },
];

export const contributionLine = (c: Contribution): string =>
  `PR ${c.pr}: ${c.title}. ${c.added.join('; ')}. By ${c.contributor} with ${c.agent}.`;

export const contributionsText = (): string =>
  CONTRIBUTIONS.map(contributionLine).join('\n');

/** Video for PR 2: a card (motion graphic) and a spoken, subtitled line per step. */
export interface VideoStep {
  card: string;
  text: string;
}
export const PR2_VIDEO: readonly VideoStep[] = [
  { card: 'PR 2', text: 'This is PR 2 of the UnitedXR Unofficial Game Jam.' },
  { card: 'Intro level', text: 'It adds an intro level. Voice and subtitles explain how the jam works.' },
  { card: 'Banner + background', text: 'It adds a title banner on the main menu, and a game jam background on the flat screen.' },
  { card: 'QR + GitHub + Contributions', text: 'It also adds a QR code, a GitHub link, and this contributions page.' },
  { card: 'Every PR gets a video', text: 'Every pull request should come with a short video like this one, so everyone knows what it adds.' },
];
export const pr2Clip = (i: number): string => audioUrl(`pr2-${i + 1}`);

/** Draws one frame of the motion-graphic card (used as the flat-screen backdrop while the video plays). */
export function drawCard(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  card: string,
  t: number,
): void {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1b0f3a');
  g.addColorStop(0.55, '#3b1d6e');
  g.addColorStop(1, '#0b5d6b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) {
    const x = w * (0.5 + 0.35 * Math.sin(t * 0.6 + i * 2.1));
    const y = h * (0.5 + 0.3 * Math.cos(t * 0.5 + i * 1.7));
    const r = h * (0.55 + 0.1 * i);
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, i === 0 ? 'rgba(245,217,10,0.35)' : 'rgba(120,200,255,0.25)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }
  const k = Math.min(1, t / 0.6);
  const ease = 1 - Math.pow(1 - k, 3);
  ctx.save();
  ctx.translate(w / 2, h * 0.82);
  ctx.scale(0.7 + 0.3 * ease, 0.7 + 0.3 * ease);
  ctx.globalAlpha = ease;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 96px system-ui, sans-serif';
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.fillText(card, 0, 0, w * 0.9);
  ctx.restore();
}
