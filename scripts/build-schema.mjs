#!/usr/bin/env node
/** Writes the JSON schema for profile.config.yml (editor autocompletion + validation). */
import { writeFile, mkdir } from 'node:fs/promises';
import { z } from 'zod';
import { configSchema } from '../dist/config/schema.js';

const schema = z.toJSONSchema(configSchema, { io: 'input', unrepresentable: 'any' });
schema.$id =
  'https://raw.githubusercontent.com/einfachlucaa/profile-forge/main/schema/profile.config.schema.json';
schema.title = 'profile-forge configuration';
await mkdir(new URL('../schema/', import.meta.url), { recursive: true });
await writeFile(
  new URL('../schema/profile.config.schema.json', import.meta.url),
  JSON.stringify(schema, null, 2) + '\n',
);
console.log('✔ Wrote schema/profile.config.schema.json');
