import {GARDENS} from '../shared/demo-data.js';
import {leadPreview} from '../shared/demo-forms.js';
import {escapeHTML as e} from '../shared/ui.js';
import {makeGrass} from './grass.js?v=meadow2';

let grass;
try{grass=makeGrass(document.querySelector('#grass'),{mode:new URLSearchParams(location.search).get('grass')==='canvas'?'canvas':'auto'})}catch(error){console.error(error);document.querySelector('.pointer-note').textContent='Природа в деталях. Вдохновение в движении.'}
document.querySelectorAll('[data-time]').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.hero').dataset.time=button.dataset.time;document.querySelectorAll('[data-time]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});grass?.setLight({dawn:1.25,day:1.7,dusk:.85}[button.dataset.time])}));
document.querySelector('#wind').addEventListener('input',event=>grass?.setWind(Number(event.target.value)/50));
const pause=document.querySelector('#pause');
function showPause(paused){pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?'Продолжить анимацию':'Приостановить анимацию');pause.textContent=paused?'▷':'Ⅱ'}
document.querySelector('.hero').addEventListener('grasspause',event=>showPause(event.detail.paused));
showPause(grass?.paused||false);pause.addEventListener('click',()=>showPause(grass?.toggle()||false));
document.querySelector('#project-grid').innerHTML=GARDENS.map(p=>`<article class="project-card"><img src="../assets/${e(p.image)}" alt="${e(p.description)}" loading="lazy"><div class="project-meta"><h3>${e(p.name)}</h3><span>${e(p.location)}</span></div><p>${e(p.description)}</p></article>`).join('');
document.querySelector('#lead-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  form.querySelector('[role=status]').textContent = leadPreview();
  form.reset();
});
