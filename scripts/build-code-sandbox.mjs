// Makes the machine image that runs learners' C++ and Java (lib/codeSandbox.ts)
// and prints its id. Needed only to update the compilers. Delete the old image
// after the new id is live: vercel sandbox snapshots.
//
//   vercel link && vercel env pull .env.local
//   node --env-file=.env.local scripts/build-code-sandbox.mjs
import { Sandbox } from "@vercel/sandbox";

const sandbox = await Sandbox.create({ region: "hnd1", timeout: 8 * 60 * 1000, persistent: false });
const r = await sandbox.runCommand({
  cmd: "bash",
  args: ["-c", "export DEBIAN_FRONTEND=noninteractive; apt-get update -qq && apt-get install -y -qq --no-install-recommends g++ openjdk-21-jdk-headless && g++ --version && javac -version"],
  sudo: true,
});
if (r.exitCode !== 0) {
  console.error(await r.stderr());
  await sandbox.stop();
  process.exit(1);
}
console.log((await sandbox.snapshot({ expiration: 0 })).snapshotId);
