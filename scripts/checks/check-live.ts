/* Looks whether the live website works. Usage: node scripts/checks/check-live.ts https://name.com
   With EXPECTED_COMMIT it first waits until exactly that version is live. */
import { liveCommit, look, waitUntil } from './live/look.ts';
import { livePages } from './live/pages.ts';

const [site] = process.argv.slice(2);
if (!site || !URL.canParse(site)) throw new Error('Which website? Add its address.');
const say = (text: string) => process.stdout.write(`${text}\n`);

const expected = process.env['EXPECTED_COMMIT'];
if (expected) {
  const isLive = await waitUntil(async () => (await liveCommit(site)) === expected, {
    tries: 60,
    pause: 10_000,
  });
  if (!isLive) throw new Error(`${expected} did not go live within ten minutes`);
  say(`${expected} is live`);
}

// A single hiccup is no outage, so each page gets three tries.
const problems = await Promise.all(
  livePages.map(async (page) => {
    let problem: string | null = null;
    await waitUntil(async () => (problem = await look(site, page)) === null, {
      tries: 3,
      pause: 5000,
    });
    say(problem ?? `${page.path} works`);
    return problem;
  }),
);
if (problems.some((problem) => problem !== null)) process.exitCode = 1;
