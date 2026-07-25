import dotenv from 'dotenv';
import path from 'node:path';
import { EnvSchema, EnvConfig } from './config.schema.js';

let cachedConfig: EnvConfig | null = null;

export function loadConfig(customEnvPath?: string): EnvConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  if (customEnvPath) {
    dotenv.config({ path: customEnvPath });
  } else {
    dotenv.config();
  }

  const result = EnvSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Environment configuration error:', result.error.format());
    throw new Error('Invalid environment configuration');
  }

  cachedConfig = result.data;
  return cachedConfig;
}

export function resetConfigForTesting(): void {
  cachedConfig = null;
}

export * from './config.schema.js';
