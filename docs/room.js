// AIIA-002: the public file is the sole source of room instructions.
// Separate from AIIA-001. No tracking, submission, external requests or skill execution.
(() => {
  'use strict';
  const expected = '341293af7688e5fa1a9dad57771306edbb182b39f7586fb38fb0fbb844fd5680';
  const file = 'skills/AIIA-002/v0.3.2-rc11/Room-0.3.2-rc11-public.txt';
  const field = document.getElementById('roomText');
  const detail = document.getElementById('room-instructions');
  const loadStatus = document.getElementById('room-load-status');
  const buttons = Array.from(document.querySelectorAll('.room-copy'));
  let instructions = '';
  function feedback(button, message) {
    const target = button.closest('.app, #room-instructions').querySelector('.room-status');
    if (target) target.textContent = message;
  }
  async function init() {
    try {
      const response = await fetch(file, {cache: 'no-cache', credentials: 'same-origin'});
      if (!response.ok) throw new Error('file unavailable');
      const bytes = await response.arrayBuffer();
      if (!window.crypto || !crypto.subtle) throw new Error('digest unavailable');
      const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
        byte => byte.toString(16).padStart(2, '0')).join('');
      if (digest !== expected) throw new Error('digest mismatch');
      instructions = new TextDecoder('utf-8', {fatal: true}).decode(bytes);
      field.value = instructions;
      loadStatus.textContent = 'تم تحميل ملف RC11 ومطابقة بصمته.';
      buttons.forEach(button => {button.disabled = false;});
    } catch {
      loadStatus.textContent = 'تعذر تحميل الملف أو التحقق من بصمته. حمّل الملف الثابت وقارن بصمته قبل إضافة التعليمات.';
      buttons.forEach(button => {button.title = 'حمّل الملف الثابت وتحقق من بصمته أولًا';});
    }
  }
  async function copyRoom(button) {
    if (!instructions) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(instructions);
      } else {
        const temp = document.createElement('textarea');
        temp.value = instructions;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.append(temp);
        try {
          temp.select();
          if (!document.execCommand('copy')) throw new Error('copy failed');
        } finally {temp.remove();}
      }
      feedback(button, 'تم نسخ تعليمات غرفة المناقشة RC11 كاملة. الصقها في محادثة جديدة.');
    } catch {
      detail.open = true;
      field.focus();
      field.select();
      feedback(button, 'تعذر النسخ التلقائي؛ انسخ النص المحدد يدويًا.');
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => copyRoom(button)));
  init();
})();
