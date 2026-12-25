// Reads the Greasemonkey-style metadata block at the top of a patch.
// See docs/user/skills/create-patch.md for the format.

/** @typedef {'document-start' | 'document-end' | 'document-idle'} RunAt */

/**
 * @typedef {object} PatchMetadata
 * @property {string} [name]
 * @property {string} [description]
 * @property {string} [version]
 * @property {string[]} match
 * @property {string[]} include
 * @property {string[]} exclude
 * @property {string[]} grant
 * @property {RunAt} runAt
 */

/** @type {readonly RunAt[]} */
const RUN_AT = ['document-start', 'document-end', 'document-idle'];

/**
 * @param {string} value
 * @returns {value is RunAt}
 */
const isRunAt = (value) => /** @type {readonly string[]} */ (RUN_AT).includes(value);

/**
 * @param {string} code
 * @returns {PatchMetadata}
 */
export function parseMetadata(code) {
  /** @type {PatchMetadata} */
  const meta = { match: [], include: [], exclude: [], grant: [], runAt: 'document-idle' };
  const block = /\/\/\s*==UserScript==([\s\S]*?)\/\/\s*==\/UserScript==/.exec(code)?.[1];
  if (!block) return meta;

  for (const line of block.split('\n')) {
    const m = /^\s*\/\/\s*@(\S+)(?:\s+(.*?))?\s*$/.exec(line);
    if (!m) continue;
    const key = m[1];
    const value = m[2] ?? '';
    switch (key) {
      // Localized keys like @name:fr don't match these, so the default wins.
      case 'name':
        meta.name ??= value;
        break;
      case 'description':
        meta.description ??= value;
        break;
      case 'version':
        meta.version = value;
        break;
      case 'match':
        if (value) meta.match.push(value);
        break;
      case 'include':
        if (value) meta.include.push(value);
        break;
      case 'exclude':
        if (value) meta.exclude.push(value);
        break;
      case 'grant':
        if (value) meta.grant.push(value);
        break;
      case 'run-at':
        if (isRunAt(value)) meta.runAt = value;
        break;
    }
  }
  return meta;
}
