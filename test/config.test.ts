import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseConfig, parseConfigYaml, ConfigError } from '../src/config/load.js';

describe('config', () => {
  it('applies defaults to a minimal config', () => {
    const config = parseConfig({ username: 'octocat' });
    expect(config.template).toBe('aurora');
    expect(config.theme).toBe('midnight');
    expect(config.output).toEqual({ readme: 'README.md', assets: 'profile-forge' });
    expect(config.snake.enabled).toBe(true);
  });

  it('accepts the bundled example configs', () => {
    for (const file of ['examples/starter.config.yml', 'examples/einfachlucaa.config.yml']) {
      expect(() => parseConfigYaml(readFileSync(file, 'utf8'))).not.toThrow();
    }
  });

  it('rejects invalid usernames, colors and unknown keys with readable messages', () => {
    try {
      parseConfig({ username: '-bad-', colors: { accent: 'blue' }, unknown: true });
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(ConfigError);
      const message = (err as Error).message;
      expect(message).toMatch(/username/);
      expect(message).toMatch(/colors\.accent/);
      expect(message).toMatch(/unknown/i);
    }
  });

  it('rejects unsafe links and paths', () => {
    expect(() =>
      parseConfig({
        username: 'a',
        socials: [{ icon: 'x', label: 'X', url: 'javascript:alert(1)' }],
      }),
    ).toThrow(ConfigError);
    expect(() => parseConfig({ username: 'a', output: { assets: '../outside' } })).toThrow(
      ConfigError,
    );
    expect(() => parseConfig({ username: 'a', output: { readme: '/etc/passwd' } })).toThrow(
      ConfigError,
    );
  });

  it('reports YAML syntax errors', () => {
    expect(() => parseConfigYaml('username: [oops')).toThrow(/Could not parse YAML/);
  });
});
