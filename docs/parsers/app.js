import {PROJECTS} from './data.js';
import {filterOptions, selectRows, cellValue} from './model.js';
import {escapeHTML as e} from '../shared/ui.js';

let active = PROJECTS[0], query = '', filter = '', expanded = false;
const search = document.querySelector('#data-search');
const category = document.querySelector('#data-filter');
const tabs = document.querySelector('#project-tabs');
const download = document.querySelector('#active-download');
const showMore = document.querySelector('#show-more');

function renderRows() {
  const rows = selectRows(active, {query, filter});
  const visible = expanded ? rows : rows.slice(0, 6);
  document.querySelector('#table-count').textContent = `Показано ${visible.length} из ${rows.length} записей`;
  document.querySelector('#data-head').innerHTML = `<tr>${active.headers.map(value => `<th scope="col">${e(value)}</th>`).join('')}</tr>`;
  document.querySelector('#data-body').innerHTML = visible.length ? visible.map(row => `<tr>${active.fields.map(field => {
    const value = cellValue(row, field);
    return `<td${field === 'per_unit' || field === 'nominal' ? ' class="numeric"' : ''}><span title="${e(value)}">${e(value)}</span></td>`;
  }).join('')}</tr>`).join('') : `<tr><td colspan="${active.fields.length}" class="empty-result">Ничего не найдено. Измените запрос или сбросьте фильтры.</td></tr>`;
  showMore.hidden = rows.length <= 6;
  showMore.textContent = expanded ? 'Свернуть таблицу' : `Показать все ${rows.length}`;
}

function choose(id, moveFocus = false) {
  const selected = PROJECTS.find(project => project.id === id);
  if (!selected) return;
  active = selected; query = ''; filter = ''; expanded = false;
  search.value = '';
  category.innerHTML = `<option value="">Все</option>${filterOptions(active).map(value => `<option value="${e(value)}">${e(value)}</option>`).join('')}`;
  document.querySelector('#filter-label').textContent = active.filter_label;
  document.querySelector('#preview-name').textContent = active.name;
  document.querySelector('#preview-note').textContent = active.note;
  document.querySelector('#preview-meta').textContent = `Срез от 20.11.2026 · ${active.count} записей в файле`;
  download.href = `files/${active.id}.xlsx`;
  download.download = `${active.id}.xlsx`;
  document.querySelector('#image-preview').href = `files/${active.id}.preview.png`;
  tabs.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.project === id)));
  renderRows();
  if (moveFocus) document.querySelector('#preview-title').focus({preventScroll: true});
}

tabs.addEventListener('click', event => {
  const button = event.target.closest('button[data-project]');
  if (button) choose(button.dataset.project);
});
document.querySelectorAll('[data-preview]').forEach(link => link.addEventListener('click', () => choose(link.dataset.preview, true)));
search.addEventListener('input', event => {query = event.target.value; expanded = false; renderRows();});
category.addEventListener('change', event => {filter = event.target.value; expanded = false; renderRows();});
document.querySelector('#reset-filters').addEventListener('click', () => {choose(active.id); search.focus();});
showMore.addEventListener('click', () => {expanded = !expanded; renderRows();});
choose(active.id);
