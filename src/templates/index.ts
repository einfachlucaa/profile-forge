import type { SectionName, TemplateName } from '../config/schema.js';

export interface TemplateDefinition {
  name: TemplateName;
  description: string;
  sections: SectionName[];
  headings: 'svg' | 'markdown';
  stackStyle: 'tiles' | 'icons' | 'pills';
  /** Render the about section as an animated terminal window. */
  terminalAbout: boolean;
  /** Insert animated dividers between sections. */
  dividers: boolean;
}

export const TEMPLATES: Record<TemplateName, TemplateDefinition> = {
  aurora: {
    name: 'aurora',
    description:
      'The full experience: banner, numbered section headings, logo tiles, stat cards and projects.',
    sections: [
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
    ],
    headings: 'svg',
    stackStyle: 'tiles',
    terminalAbout: false,
    dividers: false,
  },
  terminal: {
    name: 'terminal',
    description: 'Hacker vibes: your about section is typed into an animated terminal window.',
    sections: [
      'hero',
      'about',
      'stack',
      'stats',
      'projects',
      'snake',
      'socials',
      'custom',
      'footer',
    ],
    headings: 'svg',
    stackStyle: 'icons',
    terminalAbout: true,
    dividers: false,
  },
  minimal: {
    name: 'minimal',
    description: 'Clean and calm: banner, plain Markdown headings, compact logo pills and cards.',
    sections: ['hero', 'about', 'stack', 'stats', 'projects', 'socials', 'custom', 'footer'],
    headings: 'markdown',
    stackStyle: 'pills',
    terminalAbout: false,
    dividers: true,
  },
  showcase: {
    name: 'showcase',
    description: 'Projects first: socials and featured repositories right below the banner.',
    sections: [
      'hero',
      'socials',
      'projects',
      'stack',
      'stats',
      'activity',
      'about',
      'focus',
      'snake',
      'custom',
      'footer',
    ],
    headings: 'svg',
    stackStyle: 'tiles',
    terminalAbout: false,
    dividers: false,
  },
};
