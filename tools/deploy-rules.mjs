// Publishes firestore.rules with whichever signed-in Google account owns the Firebase project,
// without changing the active login. Set it once (stored in this clone's git config, never committed):
//   git config deploy.googleAccount you@example.com
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const project = JSON.parse(readFileSync('.firebaserc', 'utf8')).projects.default;
const run = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();
let account;
try { account = run('git config deploy.googleAccount'); } catch { account = ''; }
if (!/^[\w.+-]+@[\w.-]+$/.test(account)) throw new Error('Run once: git config deploy.googleAccount <the Google account that owns the project>');
const token = run(`gcloud auth print-access-token --account=${account}`);

async function call(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(`https://firebaserules.googleapis.com/v1/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-goog-user-project': project },
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

const content = readFileSync('firestore.rules', 'utf8');
const release = `projects/${project}/releases/cloud.firestore`;
const ruleset = await call(`projects/${project}/rulesets`, { source: { files: [{ name: 'firestore.rules', content }] } });
await call(release, { release: { name: release, rulesetName: ruleset.name } }, 'PATCH');
console.log(`Firestore rules published to ${project}.`);
