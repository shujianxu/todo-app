const SUPABASE_URL = 'https://gasnwcbnedjsyvziwugs.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdhc253Y2JuZWRqc3l2eml3dWdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2MjgwMTQsImV4cCI6MjA5NDIwNDAxNH0.xAT7Z5X8nM6PKDrpgldrA0ML6JjgtH48CwRMJ_7jdzY';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const taskInput      = document.getElementById('taskInput');
const addButton      = document.getElementById('addButton');
const priorityCheck  = document.getElementById('priorityCheck');
const clearAllButton = document.getElementById('clearAllButton');
const taskList       = document.getElementById('taskList');
const nameModal      = document.getElementById('nameModal');
const nameInput      = document.getElementById('nameInput');
const nameSubmit     = document.getElementById('nameSubmit');
const currentUserNameEl = document.getElementById('currentUserName');
const teamPanel      = document.getElementById('teamPanel');

let myName = localStorage.getItem('todoAppUserName');

function formatDate(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// ── Name modal ──────────────────────────────────────────
function saveName() {
  const name = nameInput.value.trim();
  if (!name) { nameInput.focus(); return; }
  myName = name;
  localStorage.setItem('todoAppUserName', name);
  currentUserNameEl.textContent = name;
  nameModal.hidden = true;
  loadAndRender();
}

nameSubmit.addEventListener('click', saveName);
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') saveName(); });

// ── Build one task row ───────────────────────────────────
function createTaskItem(task) {
  const isOwner = task.user_name === myName;

  const li = document.createElement('li');
  li.className = 'task-item' + (task.important ? ' important' : '');

  const dot = document.createElement('span');
  dot.className = 'priority-dot';

  const label = document.createElement('p');
  label.className = 'task-label' + (task.completed ? ' completed' : '');
  label.textContent = task.text;

  const time = document.createElement('span');
  time.className = 'task-time';
  time.textContent = formatDate(task.created_at);

  const wrap = document.createElement('div');
  wrap.className = 'task-label-wrap';
  wrap.append(label, time);

  li.append(dot, wrap);

  if (isOwner) {
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const completeBtn = document.createElement('button');
    completeBtn.type = 'button';
    completeBtn.className = 'action-button complete-button';
    completeBtn.textContent = task.completed ? '已完成' : '完成';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'action-button delete-button';
    deleteBtn.textContent = '删除';

    completeBtn.addEventListener('click', async () => {
      const next = !task.completed;
      await db.from('tasks').update({ completed: next }).eq('id', task.id);
      task.completed = next;
      label.classList.toggle('completed', next);
      completeBtn.textContent = next ? '已完成' : '完成';
    });

    label.addEventListener('click', () => completeBtn.click());

    deleteBtn.addEventListener('click', async () => {
      await db.from('tasks').delete().eq('id', task.id);
      loadAndRender();
    });

    actions.append(completeBtn, deleteBtn);
    li.appendChild(actions);
  }

  return li;
}

// ── Render all tasks grouped by user ────────────────────
function renderTasks(tasks) {
  taskList.innerHTML = '';

  const grouped = {};
  tasks.forEach(t => {
    (grouped[t.user_name] = grouped[t.user_name] || []).push(t);
  });

  const members = Object.keys(grouped);

  // Team panel chips
  teamPanel.innerHTML = members.length
    ? members.map(name =>
        `<span class="member-chip${name === myName ? ' me' : ''}">
          ${name}<em>${grouped[name].length}</em>
        </span>`
      ).join('')
    : '<span class="member-empty">团队暂无任务</span>';

  // Current user first, then others
  const order = myName
    ? [myName, ...members.filter(n => n !== myName)]
    : members;

  order.forEach(userName => {
    if (!grouped[userName]) return;

    const section = document.createElement('div');
    section.className = 'user-section';

    const header = document.createElement('div');
    header.className = 'user-section-header';
    header.textContent = userName === myName ? `${userName}（我）` : userName;
    section.appendChild(header);

    const ul = document.createElement('ul');
    ul.className = 'task-list';
    grouped[userName].forEach(t => ul.appendChild(createTaskItem(t)));
    section.appendChild(ul);

    taskList.appendChild(section);
  });
}

// ── Data operations ─────────────────────────────────────
async function loadAndRender() {
  const { data } = await db
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });
  if (data) renderTasks(data);
}

async function addTask() {
  const text = taskInput.value.trim();
  if (!text || !myName) return;
  await db.from('tasks').insert({
    user_name: myName,
    text,
    important: priorityCheck.checked,
    completed: false,
  });
  taskInput.value = '';
  priorityCheck.checked = false;
  taskInput.focus();
  loadAndRender();
}

clearAllButton.addEventListener('click', async () => {
  if (!myName) return;
  if (!confirm('确定要删除你的所有任务吗？')) return;
  await db.from('tasks').delete().eq('user_name', myName);
  loadAndRender();
});

addButton.addEventListener('click', addTask);
taskInput.addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

// Poll every 5s so team updates are visible without refresh
setInterval(loadAndRender, 5000);

// ── Init ────────────────────────────────────────────────
if (!myName) {
  nameModal.hidden = false;
  nameInput.focus();
} else {
  nameModal.hidden = true;
  currentUserNameEl.textContent = myName;
  loadAndRender();
}
