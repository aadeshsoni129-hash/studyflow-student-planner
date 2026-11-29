/* StudyFlow: plain JavaScript, no frameworks or external dependencies. */
const STORAGE_KEY = 'studyflow-v1';
const SUBJECTS = ['Frontend', 'DSA', 'OOPM', 'Mathematics', 'Other'];
const $ = (selector) => document.querySelector(selector);
let activeFilter = 'all';
let undoAction = null;
let toastTimeout;

// Local dates avoid UTC shifting a task to the previous or next day.
function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function defaultState() {
  return {
    sample: true,
    tasks: [
      { id: 'sample-1', title: 'Revise HTML forms and input types', subject: 'Frontend', due: localDate(), priority: 'high', done: false },
      { id: 'sample-2', title: 'Practice array operations', subject: 'DSA', due: localDate(1), priority: 'normal', done: false },
      { id: 'sample-3', title: 'Read inheritance notes', subject: 'OOPM', due: localDate(), priority: 'normal', done: true },
      { id: 'sample-4', title: 'Solve two integration problems', subject: 'Mathematics', due: localDate(1), priority: 'normal', done: false }
    ],
    focusMinutes: 0, sessions: 0,
    timer: { mode: 'focus', duration: 25, remaining: 1500, endAt: null }
  };
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.getFullYear() === Number(value.slice(0, 4)) && date.getMonth() + 1 === Number(value.slice(5, 7)) && date.getDate() === Number(value.slice(8, 10));
}

function loadState() {
  const fallback = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    if (!saved || !Array.isArray(saved.tasks)) return fallback;
    // Validate stored data so an old or malformed entry cannot break the page.
    const seen = new Set();
    const tasks = saved.tasks.filter(task => {
      if (!task || typeof task.id !== 'string' || seen.has(task.id) || typeof task.title !== 'string' || !task.title.trim() || task.title.length > 100 || !SUBJECTS.includes(task.subject) || !validDate(task.due)) return false;
      seen.add(task.id);
      return true;
    }).map(task => ({ ...task, done: task.done === true, priority: task.priority === 'high' ? 'high' : 'normal' }));
    const timer = saved.timer;
    const timerIsValid = timer && ['focus', 'break'].includes(timer.mode) && [15, 25, 45].includes(timer.duration) && Number.isFinite(timer.remaining) && timer.remaining >= 0 && timer.remaining <= (timer.mode === 'focus' ? timer.duration * 60 : 300) && (timer.endAt === null || (Number.isFinite(timer.endAt) && timer.endAt > 0));
    return { sample: saved.sample === true, tasks, focusMinutes: Number.isSafeInteger(saved.focusMinutes) && saved.focusMinutes >= 0 ? saved.focusMinutes : 0, sessions: Number.isSafeInteger(saved.sessions) && saved.sessions >= 0 ? saved.sessions : 0, timer: timerIsValid ? timer : fallback.timer };
  } catch {
    $('#storage-warning').hidden = false;
    return fallback;
  }
}

let state = loadState();
function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { $('#storage-warning').hidden = false; }
}

function notify(message, undo = null) {
  clearTimeout(toastTimeout);
  $('#toast-text').textContent = message;
  $('#undo-button').hidden = !undo;
  undoAction = undo;
  $('#toast').hidden = false;
  toastTimeout = setTimeout(() => { $('#toast').hidden = true; undoAction = null; }, undo ? 9000 : 4500);
}

// Create text safely: task titles are never inserted as HTML.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function dueLabel(task) {
  if (task.due === localDate()) return 'Today';
  if (task.due === localDate(1)) return 'Tomorrow';
  return new Date(`${task.due}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function makeTaskRow(task) {
  const row = element('li', `task-row${task.done ? ' done' : ''}`);
  const checkbox = element('input', 'task-check');
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  checkbox.id = `check-${task.id}`;
  checkbox.addEventListener('change', () => {
    task.done = checkbox.checked;
    saveState(); renderAll();
    // Keep keyboard focus on the next visible control after filtering/re-rendering.
    const replacement = document.getElementById(checkbox.id);
    (replacement || $('#task-list input') || $('#search')).focus();
  });
  const content = element('div', 'task-content');
  const title = element('label', 'task-title', task.title);
  title.htmlFor = checkbox.id;
  const meta = element('div', 'task-meta');
  const overdue = !task.done && task.due < localDate();
  meta.append(element('span', `subject-tag ${task.subject.toLowerCase()}`, task.subject), element('span', `due${overdue ? ' overdue' : ''}`, `${overdue ? 'Overdue · ' : ''}${dueLabel(task)}`));
  content.append(title, meta);
  row.append(checkbox, content);
  if (task.priority === 'high' && !task.done) row.append(element('span', 'priority', 'High priority'));
  const remove = element('button', 'icon-button delete-button');
  remove.setAttribute('aria-label', `Delete ${task.title}`);
  remove.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg>';
  remove.addEventListener('click', () => {
    const index = state.tasks.findIndex(item => item.id === task.id);
    state.tasks.splice(index, 1);
    saveState(); renderAll();
    ($('#task-list .delete-button') || $('#search')).focus();
    notify('Task removed.', () => { state.tasks.splice(index, 0, task); saveState(); renderAll(); });
  });
  row.append(remove);
  return row;
}

function renderTasks() {
  const search = $('#search').value.trim().toLowerCase();
  const subject = $('#subject-filter').value;
  const visible = state.tasks.filter(task => (activeFilter === 'all' || (activeFilter === 'done' ? task.done : !task.done)) && (subject === 'all' || task.subject === subject) && task.title.toLowerCase().includes(search));
  visible.sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));
  $('#task-list').replaceChildren(...visible.map(makeTaskRow));
  $('#task-list').hidden = visible.length === 0;
  $('#empty-state').hidden = visible.length > 0;
  $('#empty-title').textContent = state.tasks.length ? 'No tasks in this view' : 'A little space for your next goal';
  $('#empty-description').textContent = state.tasks.length ? 'Try another filter or add a new task.' : 'Add your first task and start making progress.';
  const remaining = state.tasks.filter(task => !task.done).length;
  $('#task-summary').textContent = `${visible.length} shown · ${remaining} task${remaining === 1 ? '' : 's'} left to do`;
  $('#clear-done').disabled = !state.tasks.some(task => task.done);
}

function renderStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(task => task.done).length;
  const percent = total ? Math.round(completed / total * 100) : 0;
  $('#total-count').textContent = total;
  $('#done-count').textContent = completed;
  $('#done-caption').textContent = total && total === completed ? 'All done. Well done!' : `${percent}% of your plan`;
  $('#nav-count').textContent = total - completed;
  $('#hero-percent').textContent = `${percent}%`;
  $('#hero-ring').style.strokeDashoffset = 427.257 * (1 - percent / 100);
  $('.hero').setAttribute('aria-label', `${percent}% of your plan complete; ${completed} of ${total} tasks done`);
  $('#focus-minutes').textContent = state.focusMinutes;
  $('#session-count').textContent = state.sessions;
  $('#sample-badge').hidden = !state.sample;
}

function renderSubjects() {
  const subjects = SUBJECTS.filter(subject => subject !== 'Other' || state.tasks.some(task => task.subject === subject));
  $('#subjects-grid').replaceChildren(...subjects.map(subject => {
    const tasks = state.tasks.filter(task => task.subject === subject);
    const completed = tasks.filter(task => task.done).length;
    const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    const card = element('article', 'subject-card');
    const heading = element('div', 'subject-card-header');
    heading.append(element('span', `subject-initial subject-tag ${subject.toLowerCase()}`, subject[0]), element('h3', '', subject));
    const text = element('div', 'subject-progress-text');
    text.append(element('span', '', `${completed} of ${tasks.length} complete`), element('strong', '', `${percent}%`));
    const progress = element('progress');
    progress.max = 100; progress.value = percent;
    progress.setAttribute('aria-label', `${subject}: ${percent}% complete`);
    card.append(heading, text, progress);
    return card;
  }));
}

function renderAll() { renderTasks(); renderStats(); renderSubjects(); }

// The timer uses a deadline, so background-tab throttling does not slow it down.
function sessionSeconds() { return state.timer.mode === 'focus' ? state.timer.duration * 60 : 300; }
function remainingSeconds() { return state.timer.endAt === null ? state.timer.remaining : Math.max(0, Math.ceil((state.timer.endAt - Date.now()) / 1000)); }
function renderTimer() {
  const seconds = remainingSeconds();
  const minutes = Math.floor(seconds / 60);
  $('#timer-display').textContent = `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  $('#timer-display').setAttribute('aria-label', `${minutes} minutes ${seconds % 60} seconds remaining`);
  $('#timer-ring').style.strokeDashoffset = 565.487 * (1 - seconds / sessionSeconds());
  const running = state.timer.endAt !== null;
  const isFocus = state.timer.mode === 'focus';
  $('#timer-label').textContent = isFocus ? 'TIME TO FOCUS' : 'TAKE A BREATHER';
  $('#timer-status').textContent = running ? (isFocus ? 'You are making time for progress.' : 'Rest. Stretch. Come back fresh.') : (seconds < sessionSeconds() ? 'Paused. Pick up when you are ready.' : (isFocus ? 'One task. Your full attention.' : 'A small pause goes a long way.'));
  $('#timer-toggle').textContent = running ? 'Pause timer' : seconds < sessionSeconds() ? 'Resume timer' : isFocus ? 'Start focus' : 'Start break';
  $('#focus-duration').value = state.timer.duration;
  $('#focus-duration').disabled = running || !isFocus;
  document.querySelectorAll('[data-mode]').forEach(button => {
    const active = button.dataset.mode === state.timer.mode;
    button.classList.toggle('active', active); button.setAttribute('aria-pressed', active);
    button.disabled = running;
  });
}

function tick() {
  if (state.timer.endAt !== null && remainingSeconds() === 0) {
    if (state.timer.mode === 'focus') {
      state.focusMinutes += state.timer.duration;
      state.sessions++;
      notify('Focus session complete. Nice work — take a short break!');
    } else notify('Break complete. Ready for a fresh start?');
    state.timer.endAt = null;
    state.timer.remaining = sessionSeconds();
    saveState(); renderStats();
  }
  renderTimer();
}

// Event listeners connect the HTML controls to the data and render functions.
document.querySelectorAll('[data-add-task]').forEach(button => button.addEventListener('click', () => {
  $('#task-form').reset(); $('#task-due').value = localDate();
  $('#task-title').setCustomValidity('');
  $('#task-dialog').showModal(); $('#task-title').focus();
}));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
$('#about-button').addEventListener('click', () => $('#about-dialog').showModal());
$('#footer-about').addEventListener('click', () => $('#about-dialog').showModal());
$('#task-title').addEventListener('input', () => $('#task-title').setCustomValidity(''));
$('#task-form').addEventListener('submit', event => {
  event.preventDefault();
  const title = $('#task-title').value.trim();
  if (!title) { $('#task-title').setCustomValidity('Please enter a task, not just spaces.'); $('#task-title').reportValidity(); return; }
  const due = $('#task-due').value;
  if (!validDate(due)) return;
  state.tasks.push({ id: globalThis.crypto?.randomUUID ? crypto.randomUUID() : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`, title, subject: $('#task-subject').value, due, priority: $('#task-priority').value, done: false });
  state.sample = false;
  activeFilter = 'all'; $('#search').value = ''; $('#subject-filter').value = 'all';
  updateFilterButtons(); saveState(); renderAll();
  $('#task-dialog').close(); notify('Task added. You have a plan!');
});

function updateFilterButtons() {
  document.querySelectorAll('[data-filter]').forEach(button => { const active = button.dataset.filter === activeFilter; button.classList.toggle('active', active); button.setAttribute('aria-pressed', active); });
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { activeFilter = button.dataset.filter; updateFilterButtons(); renderTasks(); }));
$('#search').addEventListener('input', renderTasks);
$('#subject-filter').addEventListener('change', renderTasks);
$('#clear-done').addEventListener('click', () => {
  const completed = state.tasks.filter(task => task.done);
  state.tasks = state.tasks.filter(task => !task.done);
  saveState(); renderAll();
  notify(`${completed.length} completed task${completed.length === 1 ? '' : 's'} cleared.`, () => { state.tasks.push(...completed); saveState(); renderAll(); });
});
$('#undo-button').addEventListener('click', () => { if (undoAction) undoAction(); notify('Restored to your plan.'); });

$('#timer-toggle').addEventListener('click', () => {
  tick();
  if (state.timer.endAt !== null) { state.timer.remaining = remainingSeconds(); state.timer.endAt = null; }
  else state.timer.endAt = Date.now() + state.timer.remaining * 1000;
  saveState(); renderTimer();
});
$('#timer-reset').addEventListener('click', () => { state.timer.endAt = null; state.timer.remaining = sessionSeconds(); saveState(); renderTimer(); notify('Timer reset. Start whenever you are ready.'); });
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  if (state.timer.endAt !== null || button.dataset.mode === state.timer.mode) return;
  state.timer.mode = button.dataset.mode; state.timer.remaining = sessionSeconds(); saveState(); renderTimer();
}));
$('#focus-duration').addEventListener('change', () => { state.timer.duration = Number($('#focus-duration').value); state.timer.remaining = sessionSeconds(); saveState(); renderTimer(); });
function highlightNavigation() { document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.hash === (location.hash || '#overview'))); }
window.addEventListener('hashchange', highlightNavigation);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

$('#today-date').dateTime = localDate();
$('#today-date').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
renderAll(); tick(); highlightNavigation(); saveState();
setInterval(tick, 1000);
