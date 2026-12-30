// @ts-nocheck: __SOURCES__ and __FALLBACK__ aren't code until filled in.
// The bookmarklet itself. Clicking it loads the basic-vanilla build into
// the current page, and it must never break, so it tries in turn:
// 1. the host picked on the install page (jsDelivr or GitHub Pages);
// 2. the other host;
// 3. a snapshot of the build, embedded in the bookmarklet when it was
//    dragged, for when neither host loads (down, blocked by the site's
//    security settings, or offline).
// bookmarklet/href.js fills in the placeholders and turns this file into
// a javascript: link:
// - __SOURCES__: the script URLs to try, in order. Auto-updating ones end
//   with `+t`, so the browser fetches them fresh each click.
// - __FALLBACK__: runs the embedded snapshot, or says it couldn't load.
// It marks the script with the bookmark's format, so the build can tell
// people with an older bookmark to replace it. Raise it here and in
// BOOKMARK_FORMAT in main.js when old bookmarks need replacing, not on
// every release. Bookmarks from before 0.3.9 have no mark.
// Keep it small, end every statement with a semicolon, and keep every
// comment on a line of its own.
(() => {
  const t = '?t=' + Date.now();
  const sources = __SOURCES__;
  const next = () => {
    const src = sources.shift();
    if (src) {
      const script = document.createElement('script');
      script.src = src;
      script.dataset.bookmark = '2';
      script.onerror = () => {
        script.remove();
        next();
      };
      document.documentElement.append(script);
    } else {
      __FALLBACK__;
    }
  };
  next();
})();
