# Backup restore

**Target RPO: 24 hours.** The nightly workflow (`.github/workflows/backup.yml`)
dumps the irreplaceable tables once a day at 02:30 UTC. Actual recovery-point loss
depends on the most recent successful backup, so check the run timestamp before
starting a restore.

## What is backed up

Two files each night:

- `mahayuddh-backup-<stamp>.sql.gz.enc`: `pg_dump --data-only --column-inserts`
  of every table people write to. The list is in the workflow.
- `mahayuddh-accounts-<stamp>.csv.gz.enc`: the id and email of every sign-in
  account. No passwords, sessions or sign-in provider details.

Derived tables (`problems`, `catalog_sync_state`, `daily_battles`,
`sync_rate_limits`, analytics) are intentionally excluded — they rebuild from
the sync workflows.

The workflow encrypts each file with AES-256-CBC, PBKDF2, and 600,000 iterations
before it leaves the runner. It requires the `BACKUP_PASSPHRASE` secret; keep a
secure copy outside GitHub, since it is required to decrypt every backup.

Backups live in two places:

1. The private repository `prem22k/mahayuddh-backups`, newest 30 nights. The
   workflow writes there with a deploy key that opens that repository only
   (secret `BACKUP_DEPLOY_KEY`). To replace the key: `ssh-keygen -t ed25519`,
   add the public half under that repository's Settings, Deploy keys, with write
   access, and save the private half as the secret.
2. Optional S3 copy at `s3://$BACKUP_S3_BUCKET/mahayuddh/` when the S3
   secrets are configured (skipped gracefully otherwise).

## Restore

You need the Supabase Postgres connection string (the same value as the
`SUPABASE_DB_URL` Actions secret — pooled port 6543 or direct port 5432 both
work for `psql`), the backup passphrase, `openssl`, `gzip`, and `psql`.

The dump contains ordinary `INSERT` statements, **not upserts**. It is not safe
to rerun into populated tables: existing primary keys will cause errors. Restore
to an empty/rebuilt target, or use a separately planned merge procedure. Do not
pipe this dump into a partially populated production database and assume that
later rows will replace earlier ones.

```bash
# 1. Get the newest encrypted files (or from S3 with `aws s3 cp`):
gh repo clone prem22k/mahayuddh-backups -- --depth 1
cd mahayuddh-backups && ls | tail -n 40

# 2. Read the passphrase without putting it in shell history, then decrypt.
read -rsp 'Backup passphrase: ' BACKUP_PASSPHRASE; echo
export BACKUP_PASSPHRASE
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 \
  -pass env:BACKUP_PASSPHRASE \
  -in mahayuddh-backup-<stamp>.sql.gz.enc \
  -out mahayuddh-backup-<stamp>.sql.gz
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 \
  -pass env:BACKUP_PASSPHRASE \
  -in mahayuddh-accounts-<stamp>.csv.gz.enc \
  -out mahayuddh-accounts-<stamp>.csv.gz
unset BACKUP_PASSPHRASE

# 3. Check the compressed stream and inspect it before restoring.
gzip -t mahayuddh-backup-<stamp>.sql.gz
gzip -dc mahayuddh-backup-<stamp>.sql.gz | head -n 50

# 4. Only when the sign-in accounts are gone too: make them again with the same
#    ids. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are the target project's.
gzip -dc mahayuddh-accounts-<stamp>.csv.gz | node scripts/restore-accounts.mjs

# 5. Restore into an EMPTY target. Stop on the first SQL error and make the
#    restore all-or-nothing rather than leaving a partially restored database.
#    Triggers and reference checks are off for this one transaction, because
#    profiles and squads point at each other. The deletes clear the lessons and
#    lists a fresh database is seeded with; the backup has its own copy.
gzip -dc mahayuddh-backup-<stamp>.sql.gz | \
  psql --set ON_ERROR_STOP=1 --single-transaction \
    -c 'set local session_replication_role = replica' \
    -c 'delete from public.list_problems; delete from public.custom_lists; delete from public.primers' \
    -f - "$SUPABASE_DB_URL"

# 6. Verify row counts, and that every profile has its sign-in account:
psql "$SUPABASE_DB_URL" -c "select 'profiles', count(*) from profiles union all \
  select 'battles', count(*) from battles union all \
  select 'user_problem_status', count(*) from user_problem_status union all \
  select 'profiles without an account (must be 0)', count(*) from profiles p \
    where not exists (select 1 from auth.users u where u.id = p.id);"
```

If restoring to an empty project, build the current schema before the data
restore, with the "Fresh database" steps in `README.md`. `supabase/schema.sql`
alone is not enough: it stops at migration `20261105000001`.

The data file holds the `public` tables only. People reach their restored
profiles through `auth.users`, so the accounts must be in the target with the
same ids first (step 4). Passwords are not in the backup: people sign in with
Google or GitHub on the same email, or with "Forgot password". See
`docs/RUNBOOK.md` for the surrounding outage steps.
