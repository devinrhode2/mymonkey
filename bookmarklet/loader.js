// The bookmarklet itself. Clicking it downloads the basic-vanilla build
// and runs it on the current page. The build turns this file into a
// javascript: link, with __SCRIPT_URL__ replaced by where the build is
// hosted and __SCRIPT_TYPE__ by "text/javascript" for the bundle or
// "module" for the debug build. Keep it small, and keep every comment on
// a line of its own.
(() => {
  const script = document.createElement('script');
  script.type = '__SCRIPT_TYPE__';
  script.src = '__SCRIPT_URL__?t=' + Date.now();
  script.onerror = () => alert("mymonkey couldn't load on this site. Its security settings may block outside scripts.");
  document.documentElement.append(script);
})();
