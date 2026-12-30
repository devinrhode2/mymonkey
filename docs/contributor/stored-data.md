# Stored data and migrations

mymonkey keeps data in the user's browser: the bookmarklet keeps it in each site's `localStorage`, and the extension will keep it in extension storage. It's a small database that we can't reach, so treat its format the way you'd treat a database schema.

## What's stored today

| Key | Format | Read and written by |
|---|---|---|
| `mymonkey:patches` | JSON array of `Patch` (`StoredPatchesSchema` in `core/stored-data.js`) | `bookmarklet/storage.js` |

This is version 1. It has no version field, so a bare array means version 1.

The bookmarklet also keeps two backup copies (`bookmarklet/backup.js`), each the JSON text of a `PatchesBackup` (`{ version: 1, savedAt, patches }`, `PatchesBackupSchema`):

| Where | Name |
|---|---|
| IndexedDB | database `mymonkey`, store `backups`, key `patches` |
| Private file storage (OPFS), where the browser can write it | `mymonkey-patches.json` |

- **`localStorage` is the main copy,** because auto-run reads it without waiting. Backups are written after every save, and on start when they're out of date.
- **Restoring happens only when the key is missing.** Deleting the last patch leaves `[]`, so an empty list means "the user has none", and a missing key means "never used, or cleared". The newest backup by `savedAt` is put back.
- **Backups share the site's origin.** They survive `localStorage.clear()`, but not clearing all of the site's data, `Clear-Site-Data: "storage"`, or Safari's 7-day rule.
- **A new patch format needs a new backup version too,** since the backup holds the same patches.

## The rules

1. **Validate strictly when reading.** Parse stored data against a schema and throw when it doesn't match. Never fall back to an empty list, drop entries that don't fit, or fill in missing fields quietly. The schemas are [valibot](https://valibot.dev) schemas in `core/stored-data.js`. A mismatch throws a `StoredDataError`, and the panel shows "Stored mymonkey script entry data is malformed", the full error behind a toggle, and a link to file a GitHub issue. The user is a developer, so they can also hand the error to their AI.
2. **A schema error is how a format change shows up.** When you change what's stored, your own saved data fails the new schema with a validation error. Don't loosen the schema to make the error go away. Write a migration.
3. **Migrate like a database.** Each format gets a version number. A migration turns version N into version N+1, and reading runs every migration from the stored version up to the current one, in order. The rules are the usual ones for database migrations:
   - The first change adds a version, for example `{ version: 2, patches: [...] }`. The migration from version 1 wraps the bare array.
   - Migrations only go forward, one version at a time.
   - Never edit a migration that has shipped. Fix it with a new one.
   - After migrating, validate the result against the current schema, then write it back, so the migration runs once.
   - Keep the data you started from, for example under `mymonkey:patches:backup-v1`, until the new format has proven itself, so a bad migration can be undone.
   - Test each migration with a sample of real data in the old format.
4. **Old code must fail loudly on new data.** A tab can still be running an older mymonkey after another tab has migrated. That old code must throw on the new format, not overwrite it. Strict reading (rule 1) does this, because every write reads first. The version 1 reader already throws on anything that isn't an array, so wrapping the data in an object for version 2 is safe.
