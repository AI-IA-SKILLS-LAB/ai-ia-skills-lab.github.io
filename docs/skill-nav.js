'use strict';
const menu=document.getElementById('menuToggle'),links=document.getElementById('navLinks');
if(menu&&links){
 function setMenu(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'إغلاق القائمة':'فتح القائمة');}
 menu.addEventListener('click',()=>setMenu(!links.classList.contains('open')));
 links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){setMenu(false);menu.focus();}});
 function mark(){links.querySelectorAll('a').forEach(a=>{if(a.getAttribute('href')===location.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
 window.addEventListener('hashchange',mark);mark();
}
