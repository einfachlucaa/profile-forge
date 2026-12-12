/**
 * Configuration schema for `profile.config.yml`.
 *
 * The schema is the single source of truth: TypeScript types, runtime
 * validation, defaults and the published JSON schema (editor autocompletion)
 * are all derived from it.
 */
import { z } from 'zod';
import { THEME_NAMES, type ThemeName } from '../render/themes.js';
import { SCENE_NAMES } from '../render/scenes/index.js';
import { FONT_NAMES } from '../render/fonts.js';
import { isHexColor } from '../util/xml.js';

export const TEMPLATE_NAMES = ['aurora', 'terminal', 'minimal', 'showcase'] as const;
export type TemplateName = (typeof TEMPLATE_NAMES)[number];

export const SECTION_NAMES = [
  'hero',
  'about',
  'stack',
  'stats',
  'activity',
  'projects',
  'focus',
  'snake',
  'socials',
  'custom',
  'footer',
] as const;
export type SectionName = (typeof SECTION_NAMES)[number];

export const STAT_NAMES = [
  'stars',
  'commits',
  'prs',
  'issues',
  'reviews',
  'repos',
  'followers',
  'contributions',
  'contributedTo',
  'streak',
] as const;
export type StatName = (typeof STAT_NAMES)[number];

const hexColor = z.string().refine(isHexColor, { message: 'Expected a hex color like #4c8dff' });
const httpUrl = z
  .string()
  .trim()
  .refine((v) => /^(https?:\/\/|mailto:)/i.test(v), {
    message: 'Only http(s):// and mailto: links are allowed',
  });
const shortText = (max: number) => z.string().trim().max(max);
const relativePath = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .refine((v) => !/^([a-z]:)?[\\/]/i.test(v) && !v.split(/[\\/]/).includes('..'), {
    message: 'Must be a relative path inside the repository (no "..", no absolute paths)',
  });

const stackItemSchema = z.union([
  z.string().trim().min(1).max(40),
  z
    .object({
      icon: z
        .string()
        .trim()
        .min(1)
        .max(40)
        .describe('simple-icons slug or alias, e.g. "openjdk" or "java"'),
      label: shortText(28).optional(),
      url: httpUrl.optional(),
      color: hexColor.optional(),
    })
    .strict(),
]);

const socialSchema = z
  .object({
    icon: z
      .string()
      .trim()
      .min(1)
      .max(40)
      .describe('simple-icons slug, e.g. github, discord, x, youtube'),
    label: shortText(32),
    url: httpUrl,
    color: hexColor.optional(),
  })
  .strict();

export const configSchema = z
  .object({
    $schema: z.string().optional(),
    username: z
      .string()
      .trim()
      .regex(/^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/, 'Not a valid GitHub username'),
    template: z.enum(TEMPLATE_NAMES).default('aurora'),
    theme: z.enum(THEME_NAMES as [ThemeName, ...ThemeName[]]).default('midnight'),
    scene: z.enum(SCENE_NAMES).optional().describe('Override the background scene of the theme'),
    colors: z
      .object({
        bg: hexColor,
        bgAlt: hexColor,
        surface: hexColor,
        border: hexColor,
        text: hexColor,
        muted: hexColor,
        accent: hexColor,
        accent2: hexColor,
        accent3: hexColor,
      })
      .partial()
      .strict()
      .default({}),
    font: z
      .enum(FONT_NAMES)
      .default('space-grotesk')
      .describe('Display font for the banner name, section headings and stack group labels'),
    animations: z.boolean().default(true),
    radius: z.number().int().min(0).max(32).default(18),
    output: z
      .object({
        readme: relativePath.default('README.md'),
        assets: relativePath.default('profile-forge'),
      })
      .strict()
      .default({ readme: 'README.md', assets: 'profile-forge' }),

    profile: z
      .object({
        name: shortText(40).optional(),
        greeting: shortText(40).default("Hi, I'm"),
        title: shortText(60).optional(),
        tagline: shortText(110).optional(),
        location: shortText(40).optional(),
        roles: z.array(shortText(40)).max(8).default([]),
        avatar: z.boolean().default(true),
        stats: z
          .union([z.boolean(), z.array(z.enum(STAT_NAMES)).min(1).max(4)])
          .default(true)
          .describe('Show the stats panel inside the banner (true/false or up to 4 stat names)'),
      })
      .strict()
      .default({ greeting: "Hi, I'm", roles: [], avatar: true, stats: true }),

    about: z
      .object({
        title: shortText(40).default('About me'),
        text: z.string().max(4000).default(''),
        highlights: z.array(shortText(140)).max(12).default([]),
        terminal: z
          .array(
            z.object({ command: shortText(60), output: z.array(shortText(90)).max(6) }).strict(),
          )
          .max(6)
          .default([]),
      })
      .strict()
      .default({ title: 'About me', text: '', highlights: [], terminal: [] }),

    stack: z
      .object({
        title: shortText(40).default('Tech Stack'),
        style: z
          .enum(['tiles', 'icons', 'pills'])
          .optional()
          .describe('Defaults to the style preferred by the chosen template'),
        logos: z
          .enum(['color', 'mono'])
          .default('color')
          .describe(
            'color = official full-color logos where available, mono = single-color brand icons',
          ),
        size: z.number().int().min(32).max(96).default(56),
        labels: z.boolean().default(true),
        groups: z
          .array(
            z
              .object({
                name: shortText(40),
                items: z.array(stackItemSchema).min(1).max(40),
              })
              .strict(),
          )
          .max(12)
          .default([]),
      })
      .strict()
      .default({ title: 'Tech Stack', logos: 'color', size: 56, labels: true, groups: [] }),

    stats: z
      .object({
        title: shortText(40).default('GitHub Stats'),
        show: z
          .array(z.enum(STAT_NAMES))
          .default(['stars', 'commits', 'prs', 'issues', 'contributedTo', 'streak']),
        languages: z
          .object({
            enabled: z.boolean().default(true),
            count: z.number().int().min(1).max(10).default(6),
            exclude: z.array(shortText(40)).default([]),
          })
          .strict()
          .default({ enabled: true, count: 6, exclude: [] }),
        includeForks: z.boolean().default(false),
      })
      .strict()
      .default({
        title: 'GitHub Stats',
        show: ['stars', 'commits', 'prs', 'issues', 'contributedTo', 'streak'],
        languages: { enabled: true, count: 6, exclude: [] },
        includeForks: false,
      }),

    projects: z
      .object({
        title: shortText(40).default('Featured Projects'),
        repos: z
          .array(
            z
              .string()
              .trim()
              .regex(/^[\w.-]+(\/[\w.-]+)?$/, 'Use "repo" or "owner/repo"'),
          )
          .max(10)
          .default([]),
        auto: z
          .number()
          .int()
          .min(0)
          .max(10)
          .default(4)
          .describe('Fill up with your top starred repositories'),
      })
      .strict()
      .default({ title: 'Featured Projects', repos: [], auto: 4 }),

    focus: z
      .object({
        title: shortText(40).default('Current Focus'),
        items: z
          .array(z.object({ label: shortText(30), value: shortText(140) }).strict())
          .max(8)
          .default([]),
        note: z.string().max(1000).default(''),
      })
      .strict()
      .default({ title: 'Current Focus', items: [], note: '' }),

    socials: z.array(socialSchema).max(12).default([]),

    snake: z
      .object({
        enabled: z.boolean().default(true),
        title: shortText(40).default('Contribution Snake'),
      })
      .strict()
      .default({ enabled: true, title: 'Contribution Snake' }),

    custom: z
      .array(z.object({ title: shortText(40), markdown: z.string().max(6000) }).strict())
      .max(6)
      .default([]),

    footer: z
      .object({
        text: shortText(120).default(''),
        credit: z.boolean().default(true),
      })
      .strict()
      .default({ text: '', credit: true }),

    sections: z
      .array(z.enum(SECTION_NAMES))
      .optional()
      .describe('Order and selection of sections. Defaults to the order of the chosen template.'),
  })
  .strict();

export type ProfileConfig = z.output<typeof configSchema>;
export type ProfileConfigInput = z.input<typeof configSchema>;
export type StackItem = z.output<typeof stackItemSchema>;
export type SocialLink = z.output<typeof socialSchema>;
