import {PROJECTS, freshWorkspace} from './demo-data.js';
import {browserStorage, readJSON, writeJSON} from './storage.js';
import {STATUSES, PRIORITIES} from '../orbit/domain.js';

export const WORKSPACE_KEY = 'reversemice-orbit-demo-v1:' + new URL('../', import.meta.url).pathname;
const projectIDs = new Set(PROJECTS.map(p => p.id));
const copy = value => JSON.parse(JSON.stringify(value));

function text(value, label, maximum) {
  if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > maximum) {
    throw new Error(`${label}: от 2 до ${maximum} символов.`);
  }
  return value.trim();
}

function taskValues(value) {
  if (!value || typeof value !== 'object') throw new Error('Проверьте поля задачи.');
  if (!projectIDs.has(value.project_id)) throw new Error('Выберите проект.');
  if (!Object.hasOwn(STATUSES, value.status)) throw new Error('Выберите этап задачи.');
  if (!Object.hasOwn(PRIORITIES, value.priority)) throw new Error('Выберите приоритет.');
  const date = value.due_date ?? '';
  if (typeof date !== 'string' || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date))) {
    throw new Error('Укажите корректную дату.');
  }
  return {title: text(value.title, 'Название задачи', 180), project_id: value.project_id,
    status: value.status, priority: value.priority, due_date: date};
}

function settingsValues(value) {
  if (!value || typeof value.compact !== 'boolean') throw new Error('Проверьте настройки.');
  return {name: text(value.name, 'Имя', 60), compact: value.compact};
}

function restore(value, now) {
  try {
    if (value?.version !== 1 || !Array.isArray(value.tasks) || value.tasks.length > 500) throw new Error();
    const seen = new Set();
    const tasks = value.tasks.map(task => {
      if (!Number.isSafeInteger(task?.id) || task.id < 1 || task.id >= Number.MAX_SAFE_INTEGER || seen.has(task.id)) throw new Error();
      seen.add(task.id);
      return {id: task.id, ...taskValues(task)};
    });
    const nextId = Math.max(0, ...tasks.map(task => task.id)) + 1;
    return {version: 1, tasks, settings: settingsValues(value.settings),
      nextId: Number.isSafeInteger(value.nextId) && value.nextId >= nextId ? value.nextId : nextId};
  } catch {
    const initial = freshWorkspace(now);
    return {...initial, nextId: initial.tasks.length + 1};
  }
}

// Every visitor owns an independent local demo. Mutations never send requests.
export function createWorkspaceStore({storage = browserStorage(), key = WORKSPACE_KEY,
    now = () => new Date()} = {}) {
  let state = restore(readJSON(storage, key), now());
  let persisted = writeJSON(storage, key, state);
  function save() { persisted = writeJSON(storage, key, state); }
  function find(id) {
    const task = state.tasks.find(item => item.id === id);
    if (!task) throw new Error('Задача уже удалена.');
    return task;
  }
  return {
    get persistent() { return persisted; },
    snapshot() { return {projects: copy(PROJECTS), tasks: copy(state.tasks), settings: copy(state.settings)}; },
    createTask(values) {
      if (state.tasks.length >= 500) throw new Error('В демо можно создать до 500 задач. Удалите лишние или сбросьте демо.');
      const clean = taskValues(values);
      if (!Number.isSafeInteger(state.nextId) || state.nextId >= Number.MAX_SAFE_INTEGER) throw new Error('Сбросьте демо для создания новых задач.');
      const task = {id: state.nextId++, ...clean};
      state.tasks.unshift(task); save(); return copy(task);
    },
    updateTask(id, changes) {
      const task = find(id);
      const updated = {id, ...taskValues({...task, ...changes})};
      state.tasks = state.tasks.map(item => item.id === id ? updated : item);
      save(); return copy(updated);
    },
    deleteTask(id) { find(id); state.tasks = state.tasks.filter(task => task.id !== id); save(); },
    updateSettings(values) { state.settings = settingsValues(values); save(); return copy(state.settings); },
    reset() { state = restore(null, now()); save(); return this.snapshot(); },
  };
}
