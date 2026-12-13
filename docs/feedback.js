'use strict';
const button = document.getElementById('load-form');
const frame = document.getElementById('formFrame');
button.hidden = false;
button.addEventListener('click', () => {
  frame.src = frame.dataset.src;
  frame.hidden = false;
  button.hidden = true;
  frame.focus();
}, {once:true});
