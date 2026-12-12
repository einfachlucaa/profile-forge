import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { z } from 'zod';
import { configSchema, type ProfileConfig } from './schema.js';

export class ConfigError extends Error {
  constructor(
    message: string,
    readonly issues: string[] = [],
  ) {
    super(issues.length ? `${message}\n${issues.map((i) => `  • ${i}`).join('\n')}` : message);
    this.name = 'ConfigError';
  }
}

/** Formats zod issues as `path.to.key: message`. */
function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length ? issue.path.join('.') : '(root)';
    return `${path}: ${issue.message}`;
  });
}

export function parseConfig(raw: unknown): ProfileConfig {
  const result = configSchema.safeParse(raw ?? {});
  if (!result.success) {
    throw new ConfigError('Invalid profile configuration:', formatIssues(result.error));
  }
  return result.data;
}

export function parseConfigYaml(source: string): ProfileConfig {
  let raw: unknown;
  try {
    raw = parse(source, { maxAliasCount: 50 });
  } catch (err) {
    throw new ConfigError(`Could not parse YAML: ${(err as Error).message}`);
  }
  return parseConfig(raw);
}

export async function loadConfig(path: string): Promise<ProfileConfig> {
  let source: string;
  try {
    source = await readFile(path, 'utf8');
  } catch (err) {
    throw new ConfigError(`Could not read config file "${path}": ${(err as Error).message}`);
  }
  return parseConfigYaml(source);
}
