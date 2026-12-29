import { packFolder } from './brotli/pack.ts';

const { files, before, after } = await packFolder('build/client');
const size = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;
process.stdout.write(`Packed ${files} files with Brotli: ${size(before)} to ${size(after)}\n`);
