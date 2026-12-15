const messages = document.getElementById('messages');
const promptBox = document.getElementById('prompt');
const modeTitle = document.getElementById('modeTitle');
const modeHint = document.getElementById('modeHint');
const sidebar = document.getElementById('sidebar');
const conversation = [];
const modes = {
  chat:['المحادثة الذكية','اسأل وتناقش مع المساعد بعد ربط مزوّد النموذج'],
  images:['إنشاء الصور','وحدة الصور مخططة للمرحلة التالية'],
  video:['إنشاء الفيديو','وحدة الفيديو مخططة للمرحلة التالية'],
  code:['مساعد البرمجة','مساعد متخصص في كتابة ومراجعة الأكواد — قيد التطوير'],
  research:['البحث والتحليل','أدوات البحث والتحليل — قيد التطوير'],
  agents:['الوكلاء الذكيون','وحدات تنفيذ المهام بصلاحيات آمنة — قيد التطوير']
};
function selectMode(mode){
  const selected=modes[mode]||modes.chat;
  modeTitle.textContent=selected[0]; modeHint.textContent=selected[1];
  document.querySelectorAll('.nav-item').forEach(el=>el.classList.toggle('active',el.dataset.mode===mode));
  sidebar.classList.remove('open'); promptBox.focus();
}
document.querySelectorAll('[data-mode]').forEach(el=>el.addEventListener('click',()=>selectMode(el.dataset.mode)));
document.getElementById('menuButton').addEventListener('click',()=>sidebar.classList.toggle('open'));
function addMessage(text,className){
  const item=document.createElement('div'); item.className=className; item.textContent=text;
  messages.appendChild(item); messages.scrollTop=messages.scrollHeight; return item;
}
function addAssistantMessage(text){
  const wrap=document.createElement('div'); wrap.className='assistant-message';
  const mark=document.createElement('span'); mark.className='mini-mark'; mark.textContent='M';
  const paragraph=document.createElement('p'); paragraph.textContent=text;
  wrap.append(mark,paragraph); messages.appendChild(wrap); messages.scrollTop=messages.scrollHeight;
}
function setBusy(busy){
  const button=document.querySelector('.composer button'); button.disabled=busy;
  button.textContent=busy?'…':'↑'; promptBox.disabled=busy;
}
document.getElementById('composer').addEventListener('submit',async event=>{
  event.preventDefault(); const value=promptBox.value.trim(); if(!value)return;
  addMessage(value,'user-message'); promptBox.value=''; conversation.push({role:'user',content:value});
  setBusy(true);
  try{
    const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:conversation.slice(-20)})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||'تعذر تنفيذ الطلب.');
    conversation.push({role:'assistant',content:data.reply}); addAssistantMessage(data.reply);
  }catch(error){
    addAssistantMessage(error instanceof TypeError
      ?'واجهة الموقع تعمل، لكن المحادثة تحتاج تشغيل الخادم الخلفي. فتح index.html مباشرة لا يشغّل /api/chat.'
      :error.message);
  }finally{setBusy(false);promptBox.focus();}
});
document.getElementById('newChat').addEventListener('click',()=>{
  conversation.length=0; messages.replaceChildren();
  addAssistantMessage('بدأنا محادثة جديدة. عند ربط مزوّد النموذج بالخادم ستصبح المحادثة قادرة على الرد فعليًا.');
  selectMode('chat');
});
