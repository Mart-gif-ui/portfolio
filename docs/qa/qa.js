const iframe=document.querySelector('#preview'),site=document.querySelector('#site'),width=document.querySelector('#width');
site.addEventListener('change',()=>iframe.src=`../${site.value}/`);
width.addEventListener('change',()=>iframe.style.width=width.value+'px');
