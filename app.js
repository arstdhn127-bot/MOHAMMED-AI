const messages = document.getElementById('messages');
const promptBox = document.getElementById('prompt');
const modeTitle = document.getElementById('modeTitle');
const modeHint = document.getElementById('modeHint');
const sidebar = document.getElementById('sidebar');

const modes = {
  chat: ['ابدأ محادثة جديدة', 'اكتب ما تريد وسنطوّر التجربة معًا'],
  images: ['إنشاء الصور', 'واجهة إنشاء الصور قيد التجهيز'],
  video: ['إنشاء الفيديو', 'واجهة إنشاء الفيديو قيد التجهيز'],
  code: ['مساعد البرمجة', 'اكتب فكرة موقع أو تطبيق تريد العمل عليه'],
  research: ['البحث والتحليل', 'اكتب موضوعًا تريد تنظيمه أو تحليله'],
  agents: ['الوكلاء الذكيون', 'نظام الوكلاء سيتم بناؤه في مرحلة لاحقة']
};

function selectMode(mode) {
  const selected = modes[mode] || modes.chat;
  modeTitle.textContent = selected[0];
  modeHint.textContent = selected[1];
  document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.mode === mode));
  sidebar.classList.remove('open');
  promptBox.focus();
}

document.querySelectorAll('[data-mode]').forEach(el => {
  el.addEventListener('click', () => selectMode(el.dataset.mode));
});

document.getElementById('menuButton').addEventListener('click', () => sidebar.classList.toggle('open'));

function addMessage(text, className) {
  const item = document.createElement('div');
  item.className = className;
  item.textContent = text;
  messages.appendChild(item);
  messages.scrollTop = messages.scrollHeight;
}

document.getElementById('composer').addEventListener('submit', event => {
  event.preventDefault();
  const value = promptBox.value.trim();
  if (!value) return;
  addMessage(value, 'user-message');
  addMessage('وصلت رسالتك إلى الواجهة التجريبية. ربط نموذج الذكاء الاصطناعي الحقيقي هو الخطوة التالية.', 'user-message');
  promptBox.value = '';
});

document.getElementById('newChat').addEventListener('click', () => {
  messages.innerHTML = '<div class="assistant-message"><span class="mini-mark">M</span><p>بدأنا محادثة جديدة. تذكّر أن الردود في هذه النسخة تجريبية وليست متصلة بنموذج AI بعد.</p></div>';
  selectMode('chat');
});
