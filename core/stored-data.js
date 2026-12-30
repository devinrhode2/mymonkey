// The format of the patches stored in the browser, and what happens when
// the stored data doesn't match it. Other tools, or the user in DevTools,
// can change this data, so it's checked on every read. When the format
// changes, migrate it; see docs/contributor/stored-data.md.
import * as v from 'valibot';

export const PatchSchema = v.strictObject({
  id: v.string(),
  name: v.string(),
  code: v.string(),
  /** Run when mymonkey opens on a matching page. */
  autoRun: v.boolean(),
  savedAt: v.string(),
});

/** Version 1: a bare array of patches. */
export const StoredPatchesSchema = v.array(PatchSchema);

/** @typedef {v.InferOutput<typeof PatchSchema>} Patch A saved patch. */

/** A backup copy of the patches, version 1. */
export const PatchesBackupSchema = v.strictObject({
  version: v.literal(1),
  /** When this copy was made, so the newest of several can be picked. */
  savedAt: v.pipe(v.string(), v.isoTimestamp()),
  patches: StoredPatchesSchema,
});

/** @typedef {v.InferOutput<typeof PatchesBackupSchema>} PatchesBackup */

const ISSUES_URL = 'https://github.com/devinrhode2/mymonkey/issues/new';

/** Keep values quoted in messages short, so a link stays a sane length. */
/** @param {string} text */
const clip = (text, max = 300) => (text.length > max ? `${text.slice(0, max)}…` : text);

/** Stored data that doesn't match the schema, with what's wrong where. */
export class StoredDataError extends Error {
  /** @override */
  name = 'StoredDataError';

  /**
   * @param {string} location Where it's stored, e.g. the localStorage key.
   * @param {string[]} problems One line per problem.
   * @param {string | null} stored The data as stored, shown locally only, never put in the issue link.
   */
  constructor(location, problems, stored) {
    super('Stored mymonkey script entry data is malformed');
    /** @readonly */
    this.location = location;
    /** @readonly */
    this.problems = problems;
    /** @readonly */
    this.stored = stored;
  }

  /** Everything, for the user to read or hand to an AI. */
  /** @returns {string} */
  get details() {
    return [
      `${this.message}.`,
      `Stored in: ${this.location}`,
      'Problems:',
      ...this.problems.map((p) => `- ${p}`),
      '',
      'Stored data:',
      this.stored ?? '(nothing)',
    ].join('\n');
  }

  /**
   * A link to a prefilled GitHub issue. It lists the problems but not the
   * stored data, which holds the user's patch code.
   * @returns {string}
   */
  get issueUrl() {
    const body = [
      `${this.message}.`,
      '',
      `Stored in: \`${this.location}\``,
      'Problems:',
      ...this.problems.map((p) => `- ${clip(p)}`),
      '',
      'Where this happened, and what else might have changed this data:',
      '',
      '<!-- Your patch code is not included. Check the above for anything private before submitting. -->',
    ].join('\n');
    const url = new URL(ISSUES_URL);
    url.searchParams.set('title', this.message);
    url.searchParams.set('body', body);
    return url.href;
  }
}

/**
 * Parses the stored JSON text, or throws a StoredDataError saying what's wrong.
 * @template {v.GenericSchema} S
 * @param {S} schema
 * @param {string} location
 * @param {string} stored
 * @returns {v.InferOutput<S>}
 */
function parseStored(schema, location, stored) {
  /** @type {unknown} */
  let json;
  try {
    json = JSON.parse(stored);
  } catch (e) {
    throw new StoredDataError(location, [`Not valid JSON: ${String(e)}`], stored);
  }
  const result = v.safeParse(schema, json);
  if (result.success) return result.output;
  throw new StoredDataError(
    location,
    result.issues.map((issue) => {
      const path = v.getDotPath(issue);
      return path ? `${path}: ${issue.message}` : issue.message;
    }),
    stored,
  );
}

/**
 * @param {string} location
 * @param {string | null} stored
 * @returns {Patch[]}
 */
export function parseStoredPatches(location, stored) {
  return stored === null ? [] : parseStored(StoredPatchesSchema, location, stored);
}

/**
 * @param {string} location
 * @param {string | null} stored
 * @returns {PatchesBackup | undefined}
 */
export function parsePatchesBackup(location, stored) {
  return stored === null ? undefined : parseStored(PatchesBackupSchema, location, stored);
}
