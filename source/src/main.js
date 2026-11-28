import '@fontsource/lilita-one/400.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/900.css';
import './ui/styles.css';
import { App } from './app.js';

window.addEventListener('error', (e) => {
  const tip = document.querySelector('#boot .boot-tip');
  if (tip) tip.textContent = 'Error: ' + (e.message || e.error);
  console.error(e.error || e.message);
});

const app = new App();
window.__app = app;
app.boot().catch((err) => {
  console.error(err);
  const tip = document.querySelector('#boot .boot-tip');
  if (tip) tip.textContent = 'Failed to start: ' + err.message;
});
