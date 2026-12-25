// The bookmarklet itself. Clicking it downloads the basic-vanilla build
// and runs it on the current page. The build turns this file into a
// javascript: link, with __SCRIPT_URL__ replaced by where the build is
// hosted. Keep it small, and keep every comment on a line of its own.
(() => {
  const script = document.createElement('script');
  script.src = '__SCRIPT_URL__?t=' + Date.now();
  script.onerror = () => alert("mymonkey couldn't load on this site. Its security settings may block outside scripts.");
  document.documentElement.append(script);
})();
