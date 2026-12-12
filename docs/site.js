
const field=document.getElementById('skillText');field.value=skill;
const status=document.getElementById('status');
async function copyText(text,kind){try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);}else{const t=document.createElement('textarea');t.value=text; t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('copy');}status.textContent=kind==='sample'?'تم نسخ المثال. الصقه في التطبيق بعد تهيئة المهارة واطلب التحليل.':'تم نسخ التعليمات كاملة. الصقها في محادثة جديدة داخل تطبيقك المفضل، ثم أرسل محتوى الاجتماع.';}catch(e){if(kind==='sample'){const range=document.createRange();range.selectNodeContents(document.getElementById('sample'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);}else{document.getElementById('instructions').open=true;field.focus();field.select();}status.textContent='تعذر النسخ التلقائي؛ انسخ النص المحدد يدويًا.';}}
document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',()=>copyText(skill,'skill')));document.getElementById('copySample').addEventListener('click',()=>copyText(document.getElementById('sample').textContent,'sample'));

const menu=document.getElementById('menuToggle'), links=document.getElementById('navLinks');menu.addEventListener('click',()=>{const on=links.classList.toggle('open');menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'إغلاق القائمة':'فتح القائمة');});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','فتح القائمة');}));
// Keep copy feedback beside the pressed control, including the example below the fold.
document.querySelectorAll('.copy,#copySample').forEach(b=>b.addEventListener('click',()=>{const isSample=b.id==='copySample';const st=document.getElementById('status');const parent=b.parentElement; if(isSample){let s=parent.querySelector('.example-status');if(!s){s=document.createElement('span');s.className='example-status';s.setAttribute('role','status');s.style.fontSize='13px';parent.append(s);}setTimeout(()=>{s.textContent=st.textContent;},300);}}));

const repository="https://github.com/AmrAllihyani/AI-IA-SKILLS-LAB";
document.querySelectorAll(".repo-copy").forEach(b=>b.addEventListener("click",async()=>{let msg=b.parentElement.querySelector(".repo-status");if(!msg){msg=document.createElement("p");msg.className="repo-status";msg.setAttribute("role","status");b.insertAdjacentElement("afterend",msg);}try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(repository);}else{const t=document.createElement("textarea");t.value=repository;document.body.append(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok)throw Error("copy");}msg.textContent="تم نسخ رابط المكتبة. افتح كلاود وأضفه حسب الخطوات أدناه.";}catch(e){msg.textContent="انسخ هذا الرابط يدويًا: "+repository;}}));

// Open the real chat via the anchor's default navigation. Copy in the click event
// (no delayed popup); never claim the destination has received the text.
document.querySelectorAll('.copy-open').forEach(a=>a.addEventListener('click',()=>{
 const local=a.closest('.app').querySelector('.launch-status');
 local.textContent='محاولة نسخ التعليمات كاملة…';
 copyText(skill,'skill').then(()=>{local.textContent=status.textContent;});
}));

// Highlight the current destination in the main navigation.
(function(){const items=Array.from(document.querySelectorAll('#navLinks a'));function mark(){const h=location.hash;items.forEach(a=>{if(a.getAttribute('href')===h)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}window.addEventListener('hashchange',mark);mark();})();
