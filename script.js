const taskInput = document.getElementById('taskInput');
const addButton = document.getElementById('addButton');
const priorityCheck = document.getElementById('priorityCheck');
const clearAllButton = document.getElementById('clearAllButton');
const taskList = document.getElementById('taskList');

function formatDate(iso) {
  const d = new Date(iso);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function saveTasks() {
  const tasks = [];
  taskList.querySelectorAll('.task-item').forEach(li => {
    const label = li.querySelector('.task-label');
    tasks.push({
      text: label.textContent,
      completed: label.classList.contains('completed'),
      important: li.classList.contains('important'),
      createdAt: li.dataset.createdAt,
    });
  });
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function createTaskItem(text, completed = false, important = false, createdAt = new Date().toISOString()) {
  const li = document.createElement('li');
  li.className = 'task-item' + (important ? ' important' : '');
  li.dataset.createdAt = createdAt;

  const priorityDot = document.createElement('span');
  priorityDot.className = 'priority-dot';

  const label = document.createElement('p');
  label.className = 'task-label';
  label.textContent = text;
  if (completed) label.classList.add('completed');

  const timeEl = document.createElement('span');
  timeEl.className = 'task-time';
  timeEl.textContent = formatDate(createdAt);

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const completeButton = document.createElement('button');
  completeButton.type = 'button';
  completeButton.className = 'action-button complete-button';
  completeButton.textContent = completed ? '已完成' : '完成';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'action-button delete-button';
  deleteButton.textContent = '删除';

  completeButton.addEventListener('click', () => {
    label.classList.toggle('completed');
    completeButton.textContent = label.classList.contains('completed') ? '已完成' : '完成';
    saveTasks();
  });

  label.addEventListener('click', () => {
    completeButton.click();
  });

  deleteButton.addEventListener('click', () => {
    li.remove();
    saveTasks();
  });

  actions.append(completeButton, deleteButton);

  const labelWrap = document.createElement('div');
  labelWrap.className = 'task-label-wrap';
  labelWrap.append(label, timeEl);

  li.append(priorityDot, labelWrap, actions);
  return li;
}

function addTask() {
  const taskText = taskInput.value.trim();
  if (!taskText) {
    taskInput.focus();
    return;
  }

  const taskItem = createTaskItem(taskText, false, priorityCheck.checked);
  taskList.prepend(taskItem);
  taskInput.value = '';
  priorityCheck.checked = false;
  taskInput.focus();
  saveTasks();
}

clearAllButton.addEventListener('click', () => {
  if (taskList.children.length === 0) return;
  if (!confirm('确定要删除所有任务吗？')) return;
  taskList.innerHTML = '';
  saveTasks();
});

function loadTasks() {
  const saved = localStorage.getItem('tasks');
  if (!saved) return;
  const tasks = JSON.parse(saved);
  tasks.forEach(({ text, completed, important, createdAt }) => {
    taskList.append(createTaskItem(text, completed, important ?? false, createdAt));
  });
}

addButton.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    addTask();
  }
});

loadTasks();
