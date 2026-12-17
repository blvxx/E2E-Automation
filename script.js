const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const footer = document.getElementById('footer');
const taskCount = document.getElementById('taskCount');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');

const STORAGE_KEY = 'tasks';
const MAX_TASKS = 1000;
const MAX_TASK_LENGTH = 160;
const MAX_STORAGE_CHARACTERS = 2_000_000;

function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY) || '[]';
        if (raw.length > MAX_STORAGE_CHARACTERS) return [];

        const stored = JSON.parse(raw);
        if (!Array.isArray(stored) || stored.length > MAX_TASKS) return [];

        return stored.flatMap((task) => {
            if (!task || typeof task !== 'object' || Array.isArray(task)) return [];
            if (typeof task.text !== 'string' || typeof task.completed !== 'boolean') return [];

            const text = task.text.trim();
            if (!text || text.length > MAX_TASK_LENGTH) return [];

            // Keep only the fields supported by this application.
            return [{ text, completed: task.completed }];
        });
    } catch {
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error('Could not save tasks to local storage:', error);
    }
}

function formatActiveTaskCount(count) {
    const forms = {
        one: 'активная задача',
        few: 'активные задачи',
        many: 'активных задач',
        other: 'активных задач',
    };
    const pluralCategory = new Intl.PluralRules('ru').select(count);
    return `${count} ${forms[pluralCategory] || forms.other}`;
}

function updateUI() {
    taskList.replaceChildren();

    const hasTasks = tasks.length > 0;
    emptyState.hidden = hasTasks;
    footer.hidden = !hasTasks;

    tasks.forEach((task, index) => {
        const item = document.createElement('li');
        if (task.completed) item.classList.add('completed');

        const label = document.createElement('label');
        label.className = 'task-content';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = `task-${index}`;
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => toggleTask(index));

        const text = document.createElement('span');
        text.className = 'task-text';
        text.textContent = task.text;

        label.append(checkbox, text);

        const deleteButton = document.createElement('button');
        deleteButton.className = 'delete-btn';
        deleteButton.type = 'button';
        deleteButton.setAttribute('aria-label', 'Удалить задачу');
        deleteButton.title = 'Удалить задачу';
        deleteButton.textContent = '×';
        deleteButton.addEventListener('click', () => deleteTask(index));

        item.append(label, deleteButton);
        taskList.appendChild(item);
    });

    const activeTasks = tasks.filter((task) => !task.completed).length;
    taskCount.textContent = formatActiveTaskCount(activeTasks);
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    if (text.length > MAX_TASK_LENGTH || tasks.length >= MAX_TASKS) return;

    tasks.push({ text, completed: false });
    taskInput.value = '';
    saveTasks();
    updateUI();
    taskInput.focus();
}

function toggleTask(index) {
    if (!tasks[index]) return;
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    updateUI();

    // Re-rendering replaces the old checkbox node; return focus to its new counterpart.
    document.getElementById(`task-${index}`)?.focus();
}

function deleteTask(index) {
    if (index < 0 || index >= tasks.length) return;
    tasks.splice(index, 1);
    saveTasks();
    updateUI();

    // Focus the next task's delete control, or return to task entry when the list is empty.
    const nextIndex = Math.min(index, tasks.length - 1);
    if (nextIndex >= 0) {
        taskList.children[nextIndex]?.querySelector('.delete-btn')?.focus();
    } else {
        taskInput.focus();
    }
}

function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    updateUI();
}

taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask();
});
clearCompletedBtn.addEventListener('click', clearCompleted);

updateUI();
