/**
 * Procedural, animated SVG background scenes.
 *
 * Every scene is pure vector + CSS keyframes (no external images, no fonts,
 * no scripts), which keeps the output small and compatible with GitHub's image
 * proxy. Randomness is seeded, so output is deterministic.
 */
import type { Theme } from '../themes.js';
import { mix, withAlpha } from '../../util/color.js';
import { createRandom, range, pick, r, type Random } from '../../util/random.js';

export const SCENE_NAMES = [
  'starfield',
  'aurora',
  'mountains',
  'synthwave',
  'ocean',
  'matrix',
  'embers',
  'nebula',
  'mesh',
  'grid',
  'none',
] as const;

export type SceneName = (typeof SCENE_NAMES)[number];

export interface SceneContext {
  width: number;
  height: number;
  theme: Theme;
  /** Seed for deterministic randomness (usually the username). */
  seed: string;
  animate: boolean;
  /** Prefix for ids/classes, unique within one SVG document. */
  id: string;
  /** 0..1, scales the number of particles. */
  density?: number;
}

export interface SceneOutput {
  defs: string;
  body: string;
  css: string;
}

type SceneRenderer = (ctx: SceneContext, rand: Random) => SceneOutput;

const base = (ctx: SceneContext): SceneOutput => {
  const { id, theme, width, height } = ctx;
  return {
    defs: `<linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.bg}"/><stop offset="1" stop-color="${theme.bgAlt}"/></linearGradient>`,
    body: `<rect width="${width}" height="${height}" fill="url(#${id}-bg)"/>`,
    css: '',
  };
};

const merge = (...parts: SceneOutput[]): SceneOutput => ({
  defs: parts.map((p) => p.defs).join(''),
  body: parts.map((p) => p.body).join(''),
  css: parts.map((p) => p.css).join(''),
});

function stars(ctx: SceneContext, rand: Random, count: number, maxY = ctx.height): SceneOutput {
  const { id, theme, animate } = ctx;
  const items: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = range(rand, 0, ctx.width);
    const y = range(rand, 0, maxY);
    const size = rand() < 0.12 ? range(rand, 1.4, 2.1) : range(rand, 0.5, 1.2);
    const color = rand() < 0.2 ? theme.accent3 : '#ffffff';
    const cls = animate && rand() < 0.65 ? ` class="${id}-tw"` : '';
    const style = cls
      ? ` style="animation-delay:-${r(range(rand, 0, 6))}s;animation-duration:${r(range(rand, 2.5, 6))}s"`
      : '';
    items.push(
      `<circle cx="${r(x)}" cy="${r(y)}" r="${r(size, 2)}" fill="${color}" opacity="${r(range(rand, 0.35, 0.95), 2)}"${cls}${style}/>`,
    );
  }
  return {
    defs: '',
    body: `<g>${items.join('')}</g>`,
    css: animate
      ? `.${id}-tw{animation:${id}-twinkle 4s ease-in-out infinite}@keyframes ${id}-twinkle{0%,100%{opacity:.9}50%{opacity:.15}}`
      : '',
  };
}

function shootingStars(ctx: SceneContext, rand: Random, count: number): SceneOutput {
  if (!ctx.animate) return { defs: '', body: '', css: '' };
  const { id, width, height } = ctx;
  const items: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = range(rand, width * 0.3, width * 0.95);
    const y = range(rand, -10, height * 0.35);
    items.push(
      `<g transform="translate(${r(x)} ${r(y)}) rotate(152)"><line class="${id}-shoot" x1="0" y1="0" x2="120" y2="0" stroke="url(#${id}-shoot)" stroke-width="1.6" stroke-linecap="round" style="animation-delay:${r(i * 4.3 + range(rand, 0, 2))}s"/></g>`,
    );
  }
  return {
    defs: `<linearGradient id="${id}-shoot"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
    body: items.join(''),
    css: `.${id}-shoot{opacity:0;animation:${id}-shoot 9s ease-out infinite}@keyframes ${id}-shoot{0%{opacity:0;transform:translateX(0)}2%{opacity:1}12%{opacity:0;transform:translateX(-420px)}100%{opacity:0;transform:translateX(-420px)}}`,
  };
}

function glow(
  ctx: SceneContext,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  opacity = 0.35,
): SceneOutput {
  const gid = `${ctx.id}-glow-${Math.round(cx)}-${Math.round(cy)}`;
  return {
    defs: `<radialGradient id="${gid}"><stop offset="0" stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    body: `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}" fill="url(#${gid})"/>`,
    css: '',
  };
}

/** Builds a smooth periodic wave path that tiles horizontally every `wavelength`. */
function wavePath(
  width: number,
  baseY: number,
  amplitude: number,
  wavelength: number,
  bottom: number,
): string {
  const segments: string[] = [`M ${r(-wavelength)} ${r(baseY)}`];
  for (let x = -wavelength; x < width + wavelength * 2; x += wavelength) {
    const q = wavelength / 4;
    segments.push(
      `Q ${r(x + q)} ${r(baseY - amplitude)} ${r(x + q * 2)} ${r(baseY)}`,
      `T ${r(x + wavelength)} ${r(baseY)}`,
    );
  }
  segments.push(`V ${r(bottom)} H ${r(-wavelength)} Z`);
  return segments.join(' ');
}

const scenes: Record<SceneName, SceneRenderer> = {
  none: (ctx) => base(ctx),

  starfield: (ctx, rand) =>
    merge(
      base(ctx),
      glow(ctx, ctx.width * 0.85, ctx.height * 0.1, ctx.height * 1.1, ctx.theme.accent2, 0.22),
      glow(ctx, ctx.width * 0.15, ctx.height * 1.1, ctx.height * 0.9, ctx.theme.accent, 0.18),
      stars(ctx, rand, Math.round(130 * (ctx.density ?? 1))),
      shootingStars(ctx, rand, 2),
    ),

  nebula: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const blobs = [theme.accent, theme.accent2, theme.accent3]
      .map((color, i) => {
        const cx = width * (0.25 + i * 0.28);
        const cy = height * (0.35 + (i % 2) * 0.3);
        return `<ellipse class="${animate ? `${id}-drift` : ''}" style="animation-delay:-${i * 7}s" cx="${r(cx)}" cy="${r(cy)}" rx="${r(width * 0.22)}" ry="${r(height * 0.45)}" fill="${color}" opacity=".32"/>`;
      })
      .join('');
    return merge(
      base(ctx),
      {
        defs: `<filter id="${id}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>`,
        body: `<g filter="url(#${id}-blur)">${blobs}</g>`,
        css: animate
          ? `.${id}-drift{transform-box:fill-box;transform-origin:center;animation:${id}-drift 22s ease-in-out infinite alternate}@keyframes ${id}-drift{0%{transform:translate(0,0) scale(1)}50%{transform:translate(60px,-20px) scale(1.12)}100%{transform:translate(-50px,15px) scale(.92)}}`
          : '',
      },
      stars(ctx, rand, Math.round(110 * (ctx.density ?? 1))),
      shootingStars(ctx, rand, 1),
    );
  },

  aurora: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const bands = [theme.accent, theme.accent3, theme.accent2]
      .map((color, i) => {
        const y = height * (0.18 + i * 0.14);
        const amp = height * range(rand, 0.12, 0.2);
        const d = `M ${-200} ${r(y)} C ${r(width * 0.25)} ${r(y - amp)}, ${r(width * 0.45)} ${r(y + amp)}, ${r(width * 0.7)} ${r(y - amp * 0.6)} S ${r(width + 150)} ${r(y + amp * 0.5)}, ${r(width + 300)} ${r(y)}`;
        return `<path class="${animate ? `${id}-band` : ''}" style="animation-delay:-${i * 5}s;animation-duration:${14 + i * 4}s" d="${d}" stroke="${color}" stroke-width="${r(height * (0.16 - i * 0.03))}" fill="none" stroke-linecap="round" opacity="${r(0.55 - i * 0.1, 2)}"/>`;
      })
      .join('');
    return merge(base(ctx), stars(ctx, rand, Math.round(70 * (ctx.density ?? 1)), height * 0.7), {
      defs: `<filter id="${id}-aur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="28"/></filter><linearGradient id="${id}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${theme.bg}" stop-opacity="0"/><stop offset="1" stop-color="${theme.bg}" stop-opacity=".9"/></linearGradient>`,
      body: `<g filter="url(#${id}-aur)">${bands}</g><rect width="${width}" height="${height}" fill="url(#${id}-fade)"/>`,
      css: animate
        ? `.${id}-band{animation:${id}-band 16s ease-in-out infinite alternate}@keyframes ${id}-band{0%{transform:translateX(-40px) skewX(-4deg);opacity:.35}50%{opacity:.6}100%{transform:translateX(60px) skewX(5deg);opacity:.42}}`
        : '',
    });
  },

  mountains: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const ridge = (baseY: number, rough: number, step: number) => {
      const pts: string[] = [`M 0 ${r(height)}`];
      let y = baseY;
      for (let x = 0; x <= width + step; x += step) {
        y = Math.min(height * 0.97, Math.max(height * 0.25, y + range(rand, -rough, rough)));
        pts.push(`L ${r(x)} ${r(y)}`);
      }
      pts.push(`L ${r(width + step)} ${r(height)} Z`);
      return pts.join(' ');
    };
    const layers = [
      {
        y: height * 0.55,
        rough: height * 0.12,
        step: 70,
        color: mix(theme.bgAlt, theme.accent, 0.22),
      },
      { y: height * 0.68, rough: height * 0.1, step: 55, color: mix(theme.bgAlt, theme.bg, 0.35) },
      { y: height * 0.82, rough: height * 0.06, step: 40, color: mix(theme.bg, '#000000', 0.25) },
    ]
      .map((l) => `<path d="${ridge(l.y, l.rough, l.step)}" fill="${l.color}"/>`)
      .join('');
    const trees: string[] = [];
    for (let x = 0; x < width; x += range(rand, 14, 34)) {
      const h = range(rand, height * 0.08, height * 0.17);
      const by = height * range(rand, 0.93, 1.0);
      trees.push(
        `<path d="M ${r(x)} ${r(by - h)} L ${r(x + h * 0.28)} ${r(by)} L ${r(x - h * 0.28)} ${r(by)} Z"/>`,
      );
    }
    const flakes: string[] = [];
    const flakeCount = Math.round(70 * (ctx.density ?? 1));
    for (let i = 0; i < flakeCount; i++) {
      const x = range(rand, 0, width);
      const y = range(rand, -height, 0);
      flakes.push(
        `<circle class="${animate ? `${id}-snow` : ''}" style="animation-duration:${r(range(rand, 7, 14))}s;animation-delay:-${r(range(rand, 0, 14))}s" cx="${r(x)}" cy="${r(animate ? y : range(rand, 0, height))}" r="${r(range(rand, 0.8, 2.2), 2)}" fill="#ffffff" opacity="${r(range(rand, 0.4, 0.9), 2)}"/>`,
      );
    }
    return merge(
      base(ctx),
      stars(ctx, rand, Math.round(60 * (ctx.density ?? 1)), height * 0.5),
      glow(ctx, width * 0.665, height * 0.17, height * 0.55, theme.accent3, 0.3),
      {
        defs: '',
        body: `<circle cx="${r(width * 0.665)}" cy="${r(height * 0.17)}" r="${r(height * 0.08)}" fill="${mix(theme.accent3, '#ffffff', 0.6)}" opacity=".85"/>${layers}<g fill="${mix(theme.bg, '#000000', 0.45)}">${trees.join('')}</g><g>${flakes.join('')}</g>`,
        css: animate
          ? `.${id}-snow{animation:${id}-snow 10s linear infinite}@keyframes ${id}-snow{0%{transform:translate(0,0)}100%{transform:translate(-40px,${r(height * 2)}px)}}`
          : '',
      },
    );
  },

  synthwave: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const horizon = height * 0.62;
    const sunR = height * 0.3;
    const sunCx = width * 0.6;
    const stripes = Array.from({ length: 6 }, (_, i) => {
      const y = horizon - sunR * 0.55 + i * (sunR * 0.11);
      return `<rect x="${r(sunCx - sunR)}" y="${r(y)}" width="${r(sunR * 2)}" height="${r(2 + i * 1.6)}" fill="#000"/>`;
    }).join('');
    const verticals: string[] = [];
    const vx = width / 2;
    for (let i = -14; i <= 14; i++) {
      verticals.push(
        `<line x1="${r(vx + i * 22)}" y1="${r(horizon)}" x2="${r(vx + i * 170)}" y2="${r(height)}"/>`,
      );
    }
    const horizontals: string[] = [];
    const lines = 9;
    for (let i = 0; i < lines; i++) {
      horizontals.push(
        `<line class="${animate ? `${id}-hl` : ''}" style="animation-delay:-${r((i / lines) * 3.6, 2)}s" x1="0" y1="${r(animate ? horizon : horizon + (height - horizon) * (i / lines) ** 2)}" x2="${width}" y2="${r(animate ? horizon : horizon + (height - horizon) * (i / lines) ** 2)}"/>`,
      );
    }
    return merge(
      base(ctx),
      stars(ctx, rand, Math.round(55 * (ctx.density ?? 1)), horizon * 0.9),
      glow(ctx, sunCx, horizon, sunR * 2.2, theme.accent, 0.35),
      {
        defs: `<linearGradient id="${id}-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.accent2}"/><stop offset="1" stop-color="${theme.accent}"/></linearGradient><mask id="${id}-sunmask"><rect width="${width}" height="${height}" fill="#fff"/>${stripes}<rect y="${r(horizon)}" width="${width}" height="${r(height - horizon)}" fill="#000"/></mask><linearGradient id="${id}-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.bgAlt}"/><stop offset="1" stop-color="${theme.bg}"/></linearGradient>`,
        body: `<circle cx="${r(sunCx)}" cy="${r(horizon)}" r="${r(sunR)}" fill="url(#${id}-sun)" mask="url(#${id}-sunmask)"/><rect y="${r(horizon)}" width="${width}" height="${r(height - horizon)}" fill="url(#${id}-ground)"/><g stroke="${theme.accent}" stroke-width="1.2" opacity=".55">${verticals.join('')}${horizontals.join('')}</g><line x1="0" y1="${r(horizon)}" x2="${width}" y2="${r(horizon)}" stroke="${theme.accent3}" stroke-width="1.5" opacity=".8"/>`,
        css: animate
          ? `.${id}-hl{animation:${id}-hl 3.6s cubic-bezier(.55,0,1,.45) infinite}@keyframes ${id}-hl{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(${r(height - horizon)}px);opacity:1}}`
          : '',
      },
    );
  },

  ocean: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const waves = [
      { y: 0.58, amp: 10, wl: 240, color: mix(theme.bgAlt, theme.accent, 0.25), dur: 14, op: 0.55 },
      { y: 0.7, amp: 14, wl: 320, color: mix(theme.bgAlt, theme.accent3, 0.18), dur: 10, op: 0.7 },
      { y: 0.84, amp: 12, wl: 200, color: mix(theme.bg, theme.accent2, 0.15), dur: 7, op: 0.9 },
    ]
      .map(
        (w, i) =>
          `<path class="${animate ? `${id}-wave` : ''}" style="animation-duration:${w.dur}s;--wl:${w.wl}px;animation-direction:${i % 2 ? 'reverse' : 'normal'}" d="${wavePath(width, height * w.y, w.amp, w.wl, height)}" fill="${w.color}" opacity="${w.op}"/>`,
      )
      .join('');
    const bubbles: string[] = [];
    const count = animate ? Math.round(26 * (ctx.density ?? 1)) : 0;
    for (let i = 0; i < count; i++) {
      bubbles.push(
        `<circle class="${id}-bub" style="animation-duration:${r(range(rand, 6, 12))}s;animation-delay:-${r(range(rand, 0, 12))}s" cx="${r(range(rand, 0, width))}" cy="${r(height + 10)}" r="${r(range(rand, 1, 3.5), 2)}" fill="none" stroke="${theme.accent3}" stroke-opacity=".5"/>`,
      );
    }
    return merge(
      base(ctx),
      glow(ctx, width * 0.5, -height * 0.2, height * 1.1, theme.accent3, 0.18),
      stars(ctx, rand, Math.round(35 * (ctx.density ?? 1)), height * 0.45),
      {
        defs: '',
        body: `${waves}<g>${bubbles.join('')}</g>`,
        css: animate
          ? `.${id}-wave{animation:${id}-wave 10s linear infinite}@keyframes ${id}-wave{to{transform:translateX(var(--wl))}}.${id}-bub{animation:${id}-bub 9s ease-in infinite}@keyframes ${id}-bub{0%{transform:translateY(0);opacity:0}10%{opacity:1}100%{transform:translateY(-${r(height * 0.55)}px);opacity:0}}`
          : '',
      },
    );
  },

  matrix: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const glyphs = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ<>/{}=+*#$';
    const columns: string[] = [];
    const colWidth = 18;
    for (let x = 6; x < width; x += colWidth) {
      if (rand() < 0.35) continue;
      const len = Math.floor(range(rand, 6, 16));
      const chars = Array.from({ length: len }, () => pick(rand, [...glyphs]));
      const tspans = chars
        .map((c, i) => {
          const fade = r(0.15 + (i / len) * 0.85, 2);
          const fill = i === len - 1 ? mix(theme.accent, '#ffffff', 0.7) : theme.accent;
          return `<tspan x="${r(x)}" dy="16" fill="${fill}" fill-opacity="${fade}">${c === '<' ? '&lt;' : c === '>' ? '&gt;' : c}</tspan>`;
        })
        .join('');
      const startY = animate ? -len * 16 : range(rand, -len * 16, height - len * 8);
      columns.push(
        `<text class="${animate ? `${id}-rain` : ''}" style="animation-duration:${r(range(rand, 5, 11))}s;animation-delay:-${r(range(rand, 0, 11))}s" y="${r(startY)}">${tspans}</text>`,
      );
    }
    return merge(base(ctx), {
      defs: `<linearGradient id="${id}-mfade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.bg}" stop-opacity=".92"/><stop offset=".6" stop-color="${theme.bg}" stop-opacity=".55"/><stop offset="1" stop-color="${theme.bg}" stop-opacity=".2"/></linearGradient>`,
      body: `<g font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="14">${columns.join('')}</g><rect width="${width}" height="${height}" fill="url(#${id}-mfade)"/>`,
      css: animate
        ? `.${id}-rain{animation:${id}-rain 8s linear infinite}@keyframes ${id}-rain{to{transform:translateY(${r(height + 280)}px)}}`
        : '',
    });
  },

  embers: (ctx, rand) => {
    const { id, width, height, theme, animate } = ctx;
    const particles: string[] = [];
    const count = Math.round(60 * (ctx.density ?? 1));
    for (let i = 0; i < count; i++) {
      const color = pick(rand, [theme.accent, theme.accent2, theme.accent3]);
      particles.push(
        `<circle class="${animate ? `${id}-ember` : ''}" style="animation-duration:${r(range(rand, 5, 11))}s;animation-delay:-${r(range(rand, 0, 11))}s;--dx:${r(range(rand, -60, 60))}px" cx="${r(range(rand, 0, width))}" cy="${r(animate ? height + 6 : range(rand, 0, height))}" r="${r(range(rand, 0.8, 2.6), 2)}" fill="${color}"/>`,
      );
    }
    return merge(
      base(ctx),
      glow(ctx, width * 0.5, height * 1.25, width * 0.55, theme.accent, 0.4),
      glow(ctx, width * 0.85, height * 1.1, height * 0.9, theme.accent3, 0.25),
      {
        defs: '',
        body: `<g>${particles.join('')}</g>`,
        css: animate
          ? `.${id}-ember{animation:${id}-ember 8s ease-out infinite}@keyframes ${id}-ember{0%{transform:translate(0,0);opacity:0}10%{opacity:1}70%{opacity:.8}100%{transform:translate(var(--dx),-${r(height * 1.05)}px);opacity:0}}`
          : '',
      },
    );
  },

  mesh: (ctx) => {
    const { id, width, height, theme, animate } = ctx;
    const blobs = [
      { cx: 0.15, cy: 0.2, color: theme.accent },
      { cx: 0.6, cy: 0.9, color: theme.accent2 },
      { cx: 0.9, cy: 0.15, color: theme.accent3 },
    ]
      .map(
        (b, i) =>
          `<circle class="${animate ? `${id}-mesh` : ''}" style="animation-delay:-${i * 6}s" cx="${r(width * b.cx)}" cy="${r(height * b.cy)}" r="${r(height * 0.75)}" fill="${b.color}" opacity="${theme.appearance === 'light' ? '.22' : '.3'}"/>`,
      )
      .join('');
    return merge(base(ctx), {
      defs: `<filter id="${id}-mblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>`,
      body: `<g filter="url(#${id}-mblur)">${blobs}</g>`,
      css: animate
        ? `.${id}-mesh{transform-box:fill-box;transform-origin:center;animation:${id}-mesh 18s ease-in-out infinite alternate}@keyframes ${id}-mesh{0%{transform:translate(0,0)}50%{transform:translate(80px,30px)}100%{transform:translate(-60px,-20px)}}`
        : '',
    });
  },

  grid: (ctx) => {
    const { id, width, height, theme, animate } = ctx;
    return merge(base(ctx), {
      defs: `<pattern id="${id}-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" fill="${withAlpha(theme.text, 0.16)}"/></pattern><linearGradient id="${id}-scan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent}" stop-opacity="0"/><stop offset=".5" stop-color="${theme.accent}" stop-opacity=".18"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></linearGradient>`,
      body: `<rect width="${width}" height="${height}" fill="url(#${id}-dots)"/>${animate ? `<rect class="${id}-scan" x="-240" width="240" height="${height}" fill="url(#${id}-scan)"/>` : ''}`,
      css: animate
        ? `.${id}-scan{animation:${id}-scan 7s ease-in-out infinite}@keyframes ${id}-scan{0%{transform:translateX(0)}100%{transform:translateX(${width + 480}px)}}`
        : '',
    });
  },
};

/** Renders a background scene. */
export function renderScene(name: SceneName, ctx: SceneContext): SceneOutput {
  const rand = createRandom(`${ctx.seed}:${name}:${ctx.width}x${ctx.height}`);
  return scenes[name](ctx, rand);
}
