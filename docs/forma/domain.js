export function sanitizeCart(value,products){
 if(!Array.isArray(value))return [];
 const allowed=new Set(products.map(p=>p.id)),seen=new Set();
 return value.filter(item=>item&&allowed.has(item.id)&&Number.isInteger(item.quantity)&&item.quantity>0&&item.quantity<=20&&!seen.has(item.id)&&seen.add(item.id)).map(({id,quantity})=>({id,quantity}));
}
export function addItem(cart,id){const found=cart.find(item=>item.id===id);return found?cart.map(item=>item.id===id?{...item,quantity:Math.min(20,item.quantity+1)}:item):[...cart,{id,quantity:1}]}
export function setQuantity(cart,id,quantity){return cart.map(item=>item.id===id?{...item,quantity:Math.min(20,quantity)}:item).filter(item=>item.quantity>0)}
export function total(cart,products){const lookup=new Map(products.map(p=>[p.id,p.price]));return cart.reduce((sum,item)=>sum+(lookup.get(item.id)||0)*item.quantity,0)}
export function filterProducts(products,{category='Все',search='',sort='featured'}={}){const query=search.trim().toLocaleLowerCase('ru');const rows=products.filter(p=>(category==='Все'||p.category===category)&&`${p.name} ${p.material} ${p.category}`.toLocaleLowerCase('ru').includes(query));return sort==='price-asc'?rows.sort((a,b)=>a.price-b.price):sort==='price-desc'?rows.sort((a,b)=>b.price-a.price):sort==='name'?rows.sort((a,b)=>a.name.localeCompare(b.name,'ru')):rows}
