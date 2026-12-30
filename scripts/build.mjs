// Runs the Next.js build with the settings of scripts/env.mjs. node scripts/build.mjs --crazygames
import './env.mjs';
import { spawnSync } from 'node:child_process';
process.exit(spawnSync(process.execPath, ['node_modules/next/dist/bin/next', 'build'], { stdio: 'inherit', env: process.env }).status ?? 1);
