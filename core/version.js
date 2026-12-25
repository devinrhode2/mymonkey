// mymonkey's version. Each deploy publishes it, for good, under
// /v/<version>/, so bookmarklets can pin it and roll back to it. Bump it
// with every deploy, and keep package.json's "version" the same; the
// pre-push hook checks.

/** Major.minor.patch, each part up to 3 digits. */
export const VERSION = '0.3.3';
