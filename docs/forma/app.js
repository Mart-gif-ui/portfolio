import {PRODUCTS} from '../shared/demo-data.js';
import {browserStorage,readJSON,writeJSON} from '../shared/storage.js';
import {orderPreview} from '../shared/demo-forms.js';
import {escapeHTML as e,rubles,toast,icon,closeDialogs} from '../shared/ui.js';
import {sanitizeCart,addItem,setQuantity,total,filterProducts} from './domain.js';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));closeDialogs();
const products=PRODUCTS,storage=browserStorage(),cartKey='reversemice-forma-demo-cart-v1:'+new URL('../',import.meta.url).pathname;
let cart=sanitizeCart(readJSON(storage,cartKey),products),filters={category:'Все',search:'',sort:'featured'};
const productDialog=document.querySelector('#product-dialog'),cartDialog=document.querySelector('#cart-dialog');
function saveCart(){writeJSON(storage,cartKey,cart);renderCart()}
function renderCatalog(){const visible=filterProducts(products,filters);document.querySelector('#item-total').textContent=`${visible.length} предметов`;document.querySelector('#products').innerHTML=visible.length?visible.map(p=>`<article class="product-card" data-id="${e(p.id)}"><div class="product-image"><button data-detail="${e(p.id)}" aria-label="Подробнее: ${e(p.name)}"><img src="../assets/${e(p.image)}" alt="${e(p.name)} — иллюстрация концепт-каталога" loading="lazy"></button><span class="tag">${e(p.label)}</span><button class="quick-add" data-add="${e(p.id)}" aria-label="В корзину: ${e(p.name)}">+</button></div><div class="product-info"><div><button data-detail="${e(p.id)}">${e(p.name)}</button><p>${e(p.material)}</p></div><strong>${rubles(p.price)}</strong></div></article>`).join(''):'<p class="empty">Ничего не нашлось. Попробуйте другую категорию или запрос.</p>'}
function add(id){cart=addItem(cart,id);saveCart();toast('Предмет добавлен в вашу подборку')}
function details(id){const p=products.find(p=>p.id===id);if(!p)return;document.querySelector('#product-detail').innerHTML=`<img src="../assets/${e(p.image)}" alt="${e(p.name)}"><div><p class="eyebrow">${e(p.category)} / КОНЦЕПТ-КАТАЛОГ</p><h2 id="product-title">${e(p.name)}</h2><p class="detail-price">${rubles(p.price)}</p><p>${e(p.description)}</p><dl><dt>Материал</dt><dd>${e(p.material)}</dd><dt>Размеры концепта</dt><dd>${e(p.size)}</dd></dl><button class="dark-button" data-add="${e(p.id)}">Добавить в подборку <span>+</span></button></div>`;productDialog.showModal()}
function renderCart(){document.querySelector('#cart-count').textContent=cart.reduce((sum,p)=>sum+p.quantity,0);document.querySelector('#checkout-area').hidden=!cart.length;document.querySelector('#cart-total').textContent=rubles(total(cart,products));document.querySelector('#cart-items').innerHTML=cart.length?cart.map(item=>{const p=products.find(p=>p.id===item.id);return `<article class="cart-item"><img src="../assets/${e(p.image)}" alt="${e(p.name)}"><div><h3>${e(p.name)}</h3><p>${rubles(p.price)}</p><div class="quantity"><button data-quantity="${e(p.id)}" data-change="-1" aria-label="Уменьшить количество ${e(p.name)}">−</button><span>${item.quantity}</span><button data-quantity="${e(p.id)}" data-change="1" aria-label="Увеличить количество ${e(p.name)}">+</button><button class="remove" data-remove="${e(p.id)}" aria-label="Удалить ${e(p.name)}">Убрать</button></div></div></article>`}).join(''):'<div class="empty">Пока здесь пусто.<br>Начните с предмета, который вам близок.</div>'}
document.addEventListener('click',event=>{const addButton=event.target.closest('[data-add]'),detail=event.target.closest('[data-detail]'),quantity=event.target.closest('[data-quantity]'),remove=event.target.closest('[data-remove]');if(addButton)add(addButton.dataset.add);if(detail)details(detail.dataset.detail);if(quantity){const item=cart.find(i=>i.id===quantity.dataset.quantity);cart=setQuantity(cart,item.id,item.quantity+Number(quantity.dataset.change));saveCart()}if(remove){cart=setQuantity(cart,remove.dataset.remove,0);saveCart()}});
document.querySelector('#cart-open').addEventListener('click',()=>{document.querySelector('#checkout-status').textContent='';renderCart();cartDialog.showModal()});
document.querySelector('#search-open').addEventListener('click',()=>{document.querySelector('#search-row').hidden=false;document.querySelector('#catalog').scrollIntoView();document.querySelector('#search').focus()});
document.querySelector('#search').addEventListener('input',event=>{filters.search=event.target.value;renderCatalog()});
document.querySelector('#sort').addEventListener('change',event=>{filters.sort=event.target.value;renderCatalog()});
document.querySelector('#categories').addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;filters.category=button.dataset.category;document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b===button));renderCatalog()});
document.querySelector('#checkout').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  try {
    const result = orderPreview(cart, products);
    cart = [];
    saveCart();
    form.reset();
    cartDialog.close();
    toast(`Демонстрация заказа на ${rubles(result.total)} завершена. Данные не отправлялись, оплата не списывается.`);
  } catch (error) { document.querySelector('#checkout-status').textContent = error.message; }
});
renderCatalog();
renderCart();
