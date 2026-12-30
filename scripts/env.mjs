// Reads .env when there is one. Without it game/setup.js uses its own start values, for example on Vercel.
// --crazygames: this build is for CrazyGames. It is set first, so .env cannot change it.
import { existsSync } from 'node:fs';
if (process.argv.includes('--crazygames')) process.env.NEXT_PUBLIC_PORTAL = 'crazygames';
if (existsSync('.env')) process.loadEnvFile('.env');
