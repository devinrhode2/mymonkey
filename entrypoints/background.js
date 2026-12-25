export default defineBackground(() => {
  console.log('mymonkey background started', { id: browser.runtime.id });
});
