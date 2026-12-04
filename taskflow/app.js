const key = 'taskflow.tasks.v1';
const list = document.querySelector('#list');
const form = document.querySelector('#form');
const input = document.querySelector('#task');
const warning = document.querySelector('#warning');
let tasks = load();
let filter = 'all';
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(data) ? data.filter(t => t && typeof t.id === 'string' && typeof t.text === 'string' && typeof t.done === 'boolean') : [];
  } catch { return []; }
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(tasks)); warning.textContent = ''; }
  catch { warning.textContent = 'Storage unavailable. Changes may not survive a reload.'; }
}
function render() {
  list.replaceChildren();
  const visible = tasks.filter(t => filter === 'all' || (filter === 'done' ? t.done : !t.done));
  for (const task of visible) {
    const row = document.createElement('li');
    row.dataset.id = task.id;
    row.classList.toggle('done', task.done);
    const check = document.createElement('input');
    check.type = 'checkbox'; check.checked = task.done; check.dataset.action = 'toggle';
    check.setAttribute('aria-label', 'Complete: ' + task.text);
    const text = document.createElement('span'); text.textContent = task.text;
    const del = document.createElement('button'); del.textContent = 'Delete'; del.dataset.action = 'delete';
    del.setAttribute('aria-label', 'Delete: ' + task.text);
    row.append(check, text, del); list.append(row);
  }
  const done = tasks.filter(t => t.done).length;
  document.querySelector('#total').textContent = tasks.length;
  document.querySelector('#remaining').textContent = tasks.length - done;
  document.querySelector('#completed').textContent = done;
  document.querySelector('#count').textContent = `${tasks.length - done} task(s) remaining`;
  const empty = document.querySelector('#empty');
  empty.hidden = visible.length > 0;
  empty.textContent = tasks.length ? 'No tasks in this view.' : 'No tasks yet. Add one to get started.';
  document.querySelector('#clear').disabled = done === 0;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  tasks.push({id: globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random(), text, done:false});
  input.value = ''; filter = 'all'; updateFilters(); save(); render(); input.focus();
});
list.addEventListener('click', event => {
  const action = event.target.dataset.action;
  if (!action) return;
  const id = event.target.closest('li').dataset.id;
  if (action === 'delete') tasks = tasks.filter(t => t.id !== id);
  if (action === 'toggle') { const task = tasks.find(t => t.id === id); if (task) task.done = event.target.checked; }
  save(); render();
});
function updateFilters() {
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
}
document.querySelector('#filters').addEventListener('click', event => {
  if (!event.target.dataset.filter) return;
  filter = event.target.dataset.filter; updateFilters(); render();
});
document.querySelector('#clear').addEventListener('click', () => { tasks = tasks.filter(t => !t.done); save(); render(); });
render();
