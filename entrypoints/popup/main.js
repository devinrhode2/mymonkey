import './style.css';

const app = document.querySelector('#app');
if (!(app instanceof HTMLDivElement)) throw new Error('popup: #app is missing');
app.innerHTML = `
  <h1>mymonkey</h1>
  <p>Prompt-to-patch isn't built yet.</p>
`;
