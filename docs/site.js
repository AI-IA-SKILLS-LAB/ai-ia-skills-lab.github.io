
const field=document.getElementById('skillText');field.value=skill;
const status=document.getElementById('status');
const copySuccess = 'تم نسخ التعليمات كاملة. الصقها في محادثة جديدة داخل تطبيقك المفضل، ثم أرسل محتوى الاجتماع.';
const copyFailure = 'تعذر النسخ التلقائي؛ انسخ النص المحدد يدويًا.';

function feedbackNextTo(button) {
  let message = button.nextElementSibling;
  if (!message?.classList.contains('copy-status')) {
    message = document.createElement('p');
    message.className = 'copy-status';
    message.setAttribute('role', 'status');
    button.insertAdjacentElement('afterend', message);
  }
  return message;
}

async function copyText(text, kind, button) {
  const feedback = button ? feedbackNextTo(button) : null;
  let result;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temporary = document.createElement('textarea');
      temporary.value = text;
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      try {
        temporary.select();
        if (!document.execCommand('copy')) throw Error('copy failed');
      } finally {
        temporary.remove();
      }
    }
    result = kind === 'sample' ? 'تم نسخ المثال. الصقه في التطبيق بعد تهيئة المهارة واطلب التحليل.' : copySuccess;
  } catch {
    if (kind === 'sample') {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById('sample'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    } else {
      document.getElementById('instructions').open = true;
      field.focus({preventScroll:true});
      field.select();
    }
    result = copyFailure;
  }
  if (feedback) feedback.textContent = result;
  else status.textContent = result;
  return result;
}

document.querySelectorAll('.copy').forEach(button =>
  button.addEventListener('click', () => copyText(skill, 'skill', button))
);
document.getElementById('copySample').addEventListener('click', event =>
  copyText(document.getElementById('sample').textContent, 'sample', event.currentTarget)
);

const menu = document.getElementById('menuToggle');
const links = document.getElementById('navLinks');
function setMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
}
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const repository="https://github.com/AmrAllihyani/AI-IA-SKILLS-LAB";
document.querySelectorAll(".repo-copy").forEach(b=>b.addEventListener("click",async()=>{let msg=b.parentElement.querySelector(".repo-status");if(!msg){msg=document.createElement("p");msg.className="repo-status";msg.setAttribute("role","status");b.insertAdjacentElement("afterend",msg);}try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(repository);}else{const t=document.createElement("textarea");t.value=repository;document.body.append(t);t.select();const ok=document.execCommand("copy");t.remove();if(!ok)throw Error("copy");}msg.textContent="تم نسخ رابط المكتبة. افتح كلاود وأضفه حسب الخطوات أدناه.";}catch(e){msg.textContent="انسخ هذا الرابط يدويًا: "+repository;}}));

// Open the real chat via the anchor's default navigation. Copy in the click event
// (no delayed popup); never claim the destination has received the text.
document.querySelectorAll('.copy-open').forEach(a=>a.addEventListener('click',()=>{
 const local=a.closest('.app').querySelector('.launch-status');
 local.textContent='محاولة نسخ التعليمات كاملة…';
 copyText(skill,'skill').then(message=>{local.textContent=message;});
}));

// Highlight the current destination in the main navigation.
(function(){const items=Array.from(document.querySelectorAll('#navLinks a'));function mark(){const h=location.hash;items.forEach(a=>{if(a.getAttribute('href')===h)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}window.addEventListener('hashchange',mark);mark();})();
