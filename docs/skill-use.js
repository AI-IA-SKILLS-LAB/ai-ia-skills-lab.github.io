'use strict';
(() => {
 const $=id=>document.getElementById(id),kind=document.body.dataset.skill,status=$('availability'),actionStatus=$('action-status'),copyButton=$('copy-instructions'),downloadButton=$('download-instructions');
 const fixed={
  meeting:{version:'1.2',file:'skills/AIIA-001/v1.2/SKILL.txt',sha256:'fe6440d5f503fbadc0818e77f67368d2080c0cdee465f0590fb68b9f3001ef49'},
  compass:{version:'1.0',file:'skills/AIIA-002/v1.0/Planning-Compass-1.0.txt',sha256:'924dcf42dda63561734f4cd1f1d505a3905017092ff4d64a515d03d5557b9dcf'},
  room:{version:'0.3.2-rc11',file:'skills/AIIA-003/v0.3.2-rc11/Room-0.3.2-rc11-public.txt',sha256:'903e71ef060070ab9b7868fcd85626b2494a498cacea7300d90379c2bf4c09b9'}
 };
 const defaults={chatgpt:'https://chatgpt.com/',gemini:'https://gemini.google.com/app',claude:'https://claude.ai/new'};
 const domains={chatgpt:['chatgpt.com'],gemini:['gemini.google.com','share.gemini.google'],claude:['claude.ai']};
 const localPreview=['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&['http:','https:'].includes(location.protocol)&&window.isSecureContext;
 const config=fixed[kind]; let bytes, decoded;
 function safeUrl(k, candidate){try{const u=new URL(candidate);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&domains[k].includes(u.hostname)?u.href:null;}catch{return null;}}
 function activate(a,url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.removeAttribute('aria-disabled');a.removeAttribute('tabindex');}
 function text(s){status.textContent=s;}
 async function load(){
  try{
   if(!config)throw Error('config');
   if(location.protocol==='file:'){text('المعاينة من ملف مباشر لا تدعم التحقق. افتح الصفحة عبر خادم محلي على localhost أو بيئة HTTPS خاصة مصرح بها.');return;}
   if(!window.isSecureContext||!globalThis.crypto?.subtle){text('يتطلب التحقق من بصمة الملف اتصالًا آمنًا. النسخ والتنزيل غير متاحين في هذه البيئة.');return;}
   let gate=null;
   if(kind==='compass'){
    const g=await fetch('planning-compass-release.json',{cache:'no-store'});if(!g.ok)throw Error('gate');
    gate=await g.json();
    if(gate.version!==config.version||gate.file!==config.file||gate.sha256!==config.sha256||typeof gate.enabled!=='boolean'||!gate.apps)throw Error('gate');
    if(!gate.enabled&&!localPreview){text('لم تُفعّل الإتاحة العامة بعد. خيارات التشغيل والنسخ والتنزيل مغلقة حتى الإذن.');return;}
    if(!localPreview&&!Object.keys(defaults).some(k=>gate.apps[k]?.verified===true)){text('لا توجد وجهة تشغيل موثقة؛ الإتاحة معلقة.');return;}
   }
   const response=await fetch(config.file,{cache:'no-store'});if(!response.ok)throw Error('file');
   bytes=await response.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);
   const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
   if(actual!==config.sha256)throw Error('hash');
   decoded=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
   $('instruction-text').value=decoded;$('manual-text').hidden=false;
   copyButton.disabled=false;downloadButton.disabled=false;
   if(kind==='compass'){
    let opened=0;
    for(const a of document.querySelectorAll('[data-app]')){
     const k=a.dataset.app;
     if(!Object.hasOwn(defaults,k))continue;
     const verified=gate.enabled&&gate.apps[k]?.verified===true;
     if(!verified&&!localPreview)continue;
     const approved=verified&&gate.apps[k].shareUrl?safeUrl(k,gate.apps[k].shareUrl):null;
     // A supplied but invalid link fails closed, never silently substituted.
     if(verified&&gate.apps[k].shareUrl&&!approved)continue;
     activate(a,approved||defaults[k]);opened++;
    }
    text(localPreview?'معاينة محلية فقط: طابقت بصمة الملف. تفتح الخيارات غير الموثقة صفحة التطبيق الفارغة ولا تعني اعتماد الإتاحة.':'طابقت بصمة الملف. تفتح خيارات التطبيقات الموثقة فقط؛ قد تتطلب تهيئة يدوية.');
    if(!opened&&!localPreview){copyButton.disabled=true;downloadButton.disabled=true;$('manual-text').hidden=true;$('instruction-text').value='';text('لا توجد وجهة صالحة؛ خيارات الإتاحة مغلقة.');}
   }else text('طابقت بصمة ملف التعليمات؛ النسخ والتنزيل متاحان. لا يعني ذلك نجاح تشغيل المهارة أو تقييم جودتها.');
  }catch(e){bytes=undefined;decoded=undefined;copyButton.disabled=true;downloadButton.disabled=true;$('manual-text').hidden=true;$('instruction-text').value='';text('تعذر التحقق من الملف أو بصمته أو إعداد الإتاحة. لم تُفتح خيارات النسخ والتنزيل. أبلغ المنصة والتقنية.');}
 }
 copyButton.addEventListener('click',async()=>{
  if(!decoded||copyButton.disabled)return;
  try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(decoded);actionStatus.textContent='تم نسخ التعليمات كاملة.';}
  catch{$('manual-text').hidden=false;$('manual-text').open=true;$('instruction-text').focus();$('instruction-text').select();actionStatus.textContent='تعذر النسخ التلقائي؛ انسخ النص المحدد يدويًا.';}
 });
 downloadButton.addEventListener('click',()=>{
  if(!bytes||downloadButton.disabled)return;
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=config.file.split('/').pop();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);actionStatus.textContent='أُرسل الملف المطابق للتنزيل.';
 });
 load();
})();
