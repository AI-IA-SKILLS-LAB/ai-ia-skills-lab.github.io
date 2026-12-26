'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const status=$('availability'),actionStatus=$('action-status'),copyButton=$('copy-instructions'),downloadButton=$('download-instructions'),manual=$('manual-text'),field=$('instruction-text');
 const anchors=[...document.querySelectorAll('[data-app]')];
 const fixed={version:'1.0',file:'skills/AIIA-002/v1.0/Planning-Compass-1.0.txt',sha256:'924dcf42dda63561734f4cd1f1d505a3905017092ff4d64a515d03d5557b9dcf'};
 const urls={chatgpt:'https://chatgpt.com/',gemini:'https://gemini.google.com/app',claude:'https://claude.ai/new'};
 const approvedRoutes=Object.freeze({chatgpt:'https://ai-ia-skills-lab.github.io/go/compass/chatgpt/',gemini:'https://ai-ia-skills-lab.github.io/go/compass/gemini/',claude:'https://ai-ia-skills-lab.github.io/go/compass/claude/'});
 let bytes,decoded;
 function write(s){status.textContent=s;}
 function lock(){bytes=undefined;decoded=undefined;copyButton.disabled=true;downloadButton.disabled=true;manual.hidden=true;field.value='';for(const a of anchors){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('tabindex','-1');}}
 // Verified here means the approved launch route, not professional quality or proof of full retrieval.
 function shareUrl(app,value){return Object.hasOwn(approvedRoutes,app)&&value===approvedRoutes[app]?value:null;}
 function activate(a,url,label){a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';a.removeAttribute('aria-disabled');a.removeAttribute('tabindex');}
 async function load(){
  lock();
  try{
   if(location.protocol==='file:'){write('افتح الموقع عبر خادم محلي على localhost أو اتصال HTTPS خاص؛ لا يدعم فتح الملف مباشرة التحقق الآمن.');return;}
   if(!window.isSecureContext||!globalThis.crypto?.subtle){write('تحتاج خيارات الإتاحة إلى اتصال آمن والتحقق من بصمة الملف.');return;}
   const r=await fetch('planning-compass-release.json',{cache:'no-store'});if(!r.ok)throw Error('config');
   const g=await r.json();
   if(g.version!==fixed.version||g.file!==fixed.file||g.sha256!==fixed.sha256||typeof g.enabled!=='boolean'||typeof g.manualEnabled!=='boolean'||!g.apps||typeof g.apps!=='object')throw Error('config');
   if(!g.enabled){write('الإتاحة معلقة.');return;}
   // No configuration or local preview can bypass integrity verification.
   const f=await fetch(fixed.file,{cache:'no-store'});if(!f.ok)throw Error('file');
   const data=await f.arrayBuffer(),actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
   if(actual!==fixed.sha256)throw Error('hash');
   const verifiedText=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(data);
   // File use is independent of whether a provider has a dedicated conversation link.
   bytes=data;decoded=verifiedText;field.value=decoded;manual.hidden=false;copyButton.disabled=false;downloadButton.disabled=false;
   let direct=0,manualCount=0;
   for(const a of anchors){
    const k=a.dataset.app;if(!Object.hasOwn(urls,k))continue;
    const app=g.apps[k];if(!app||typeof app.verified!=='boolean')continue;
    // An unverified or invalid dedicated URL is never opened; an explicitly allowed neutral homepage may be used separately.
    const verified=app.verified===true&&typeof app.shareUrl==='string'?shareUrl(k,app.shareUrl):null;
    if(verified){activate(a,verified,'ابدأ المحادثة');direct++;continue;}
    if(g.manualEnabled&&app.manualUrl===urls[k]){activate(a,urls[k],'فتح التطبيق');manualCount++;}
   }
   if(manualCount===0&&direct===0)write('تطابقت بصمة الملف. النسخ والتنزيل متاحان، ولا توجد وجهة تطبيق مفعلة.');
   else if(direct===0)write('تطابقت بصمة ملف الإصدار 1.0. النسخ والتنزيل متاحان؛ الروابط تفتح التطبيقات للتهيئة اليدوية فقط.');
   else write('تطابقت بصمة الملف. تعرض الأزرار روابط التشغيل المعتمدة عند توفرها؛ والنسخ والتنزيل بدائل اختيارية. لا يثبت ذلك قراءة التعليمات كاملة داخل التطبيق أو اجتياز الاختبارات المهنية.');
  }catch(e){lock();write('تعذر التحقق من إعداد الإتاحة أو الإصدار أو بصمة الملف. جميع الخيارات مغلقة حفاظًا على سلامة التعليمات.');}
 }
 copyButton.addEventListener('click',async()=>{
  if(!decoded||copyButton.disabled)return;
  try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(decoded);actionStatus.textContent='تم نسخ التعليمات كاملة.';}
  catch{manual.hidden=false;manual.open=true;field.focus();field.select();actionStatus.textContent='تعذر النسخ التلقائي؛ انسخ النص المحدد يدويًا.';}
 });
 downloadButton.addEventListener('click',()=>{
  if(!bytes||downloadButton.disabled)return;
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=fixed.file.split('/').pop();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);actionStatus.textContent='أُرسل ملف التعليمات المطابق للتنزيل.';
 });
 load();
})();
