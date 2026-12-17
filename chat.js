/* Chat for Keembar's portfolio.
   Visitors' messages are emailed to Keembar through web3forms.com (free, 250 messages a month).
   ACCESS_KEY is a public form key, made to be visible in website code. */
{
// Address of the AI service. Leave empty to use the simple chat only.
const AGENT='https://portfolio-assistant.keembar.workers.dev/';
const TO='kebar12desta@gmail.com', ACCESS_KEY='6c502fdc-23f6-468f-a633-227bcd4a5b47', KEY='kd-chat';
const ANSWERS={
 Projects:['Keembar has four projects to show: Resource Optimizer, EthioMart, Fintech Review Analysis and a Vehicle Accident Prevention System.','projects.html','Open projects'],
 Experience:['Keembar has worked at Commercial Bank of Ethiopia, Kifiya & 10 Academy, and Ethio Telecom.','experience.html','Open experience'],
 Education:['M.S. at Carnegie Mellon University Africa (2026–2028, expected) and B.Sc. with Great Distinction from Addis Ababa University, both in Electrical and Computer Engineering.','about.html','Open about'],
 Skills:['Mainly Python, machine learning, NLP and MLOps tools.','skills.html','Open skills']};
const HELLO={who:'bot',text:AGENT?'Hello! I am an AI assistant. Ask me about Keembar, paste a job description to compare it with the CV, or ask me to write to Keembar for you.':'Hello! I am the automatic assistant on this site. Write your message for Keembar below and I will send it by email. You can also tap a topic for a quick answer.'};
const fresh=()=>({open:false,step:'message',log:[HELLO],message:'',name:'',email:'',draft:'',ai:!!AGENT});
let s=fresh(),busy=false;
try{const o=JSON.parse(sessionStorage.getItem(KEY));if(o&&Array.isArray(o.log))s={...s,...o}}catch{}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch{}};

document.body.insertAdjacentHTML('beforeend',`<button class="fab" id="chat-open" type="button">Message me</button>
<section class="chat" id="chat" role="dialog" aria-label="Message Keembar" hidden>
<header><img src="keembar.webp" alt=""><div><h2>Message Keembar</h2><p>${AGENT?'AI assistant':'Automatic assistant'}</p></div><button id="chat-close" type="button" aria-label="Close chat"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header>
<div class="log" id="chat-log" role="log" aria-live="polite" tabindex="0"></div><div class="chips" id="chat-chips"></div>
<form id="chat-form" novalidate><textarea id="chat-text" rows="1" maxlength="6000"></textarea><button type="submit">Next</button></form>
<small>${AGENT?'AI can make mistakes. Questions go to outside AI services that may keep them, so leave out private details. Messages are emailed through Web3Forms.':'Messages are delivered and stored by Web3Forms, an email service.'}</small></section>`);
const $=i=>document.getElementById(i),log=$('chat-log'),chips=$('chat-chips'),text=$('chat-text'),form=$('chat-form');
const HINT={message:'Write your message',ask:'Ask, or paste a job description',thinking:'Thinking',offline:'Use the buttons above',name:'Your name',email:'Your email address',review:'Use the buttons above',sending:'Sending your message',failed:'Use the buttons above'};

const bot=(t,href,label)=>s.log.push({who:'bot',text:t,href,label});
const you=t=>s.log.push({who:'you',text:t});
function chip(label,fn,main){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=busy;if(main)b.className='main';b.onclick=fn;chips.append(b)}
function draw(){
 $('chat').hidden=!s.open;$('chat-open').hidden=s.open;
 log.textContent='';
 for(const m of s.log){const p=document.createElement('p');if(m.who==='you')p.className='you';p.textContent=m.text;
  if(m.href){const a=document.createElement('a');a.href=m.href;a.textContent=m.label;p.append(' ',a)}log.append(p)}
 chips.textContent='';
 const st=stage();
 if(st==='ask'){if(s.draft){chip('Use this message',()=>{s.message=s.draft;s.draft='';askName()},true);chip('Discard',()=>{s.draft='';draw();text.focus()})}
  else{chip('Compare a job',()=>local('Compare a job','Paste the job description below and I will compare it with the CV.'));
   chip('Request a meeting',()=>local('Request a meeting','What would you like to discuss, and which days and times suit you? Please include your time zone.'));
   chip('Projects',()=>{you('Projects');bot(...ANSWERS.Projects);draw()});
   chip('Write it myself',()=>{s.ai=false;local('Write it myself','Write your message to Keembar below. It will not go to the AI.')})}}
 if(st==='offline'){chip('Email this to Keembar',()=>{s.message=s.asked;askName()},true);chip('Write something else',()=>{s.step='message';s.ai=false;local('Write something else','Write your message to Keembar below.')})}
 if(st==='message')for(const k in ANSWERS)chip(k,()=>{you(k);bot(...ANSWERS[k]);draw()});
 if(s.step==='review'){chip(busy?'Sending':'Send message',send,true);chip('Start again',restart)}
 if(s.step==='failed'){chip(busy?'Sending':'Try again',send,true);chip('Copy message',copyMessage);chip('Start again',restart)}
 const off=busy||['review','failed','offline'].includes(s.step);
 text.disabled=form.lastElementChild.disabled=off;text.placeholder=HINT[busy?(st==='ask'?'thinking':'sending'):st];text.setAttribute('aria-label',HINT[st]);form.lastElementChild.textContent=st==='ask'?'Ask':'Next';
 text.inputMode=s.step==='email'?'email':'text';text.autocomplete=s.step==='email'?'email':s.step==='name'?'name':'off';
 log.scrollTop=log.scrollHeight;save();
}
const stage=()=>s.step==='message'&&s.ai&&AGENT?'ask':s.step;
function local(q,a){you(q);bot(a);draw();text.focus()}
function askName(){s.step='name';bot('What is your name?');draw();text.focus()}
async function ask(v){
 busy=true;s.draft='';s.asked=v;draw();let d=null;
 try{
  const messages=s.log.slice(1).filter(m=>!m.local).slice(-10).map(m=>({role:m.who==='you'?'user':'assistant',content:m.text}));
  const r=await fetch(AGENT,{method:'POST',signal:AbortSignal.timeout(45000),headers:{'Content-Type':'application/json'},body:JSON.stringify({messages})});
  d=await r.json();
 }catch{}
 busy=false;
 if(d&&d.reply){
  bot(d.reply);const a=d.action;
  if(a&&a.type==='draft_message'){s.draft=a.message;bot(a.message)}
  if(a&&a.type==='open_page'&&/^[a-z-]+$/.test(a.page)){const u=a.page+'.html',here=location.pathname.split('/').pop()||'index.html';if(u!==here)setTimeout(()=>location.href=u,1200)}
 }else{s.step='offline';bot(d&&d.error==='visitor_limit'?'You have reached the AI limit for today. I can still email your message to Keembar.':'The AI assistant is not available right now. I can still email your message to Keembar.')}
 draw();if(s.open&&!text.disabled)text.focus();
}
function open(){s.open=true;draw();(text.disabled?log:text).focus()}
function close(){s.open=false;draw();$('chat-open').focus()}
function restart(){s={...fresh(),open:true};draw();text.focus()}
async function copyMessage(){try{await navigator.clipboard.writeText(s.message);bot('Message copied. You can paste it into an email to '+TO+'.')}catch{bot('Copying is blocked here. Please select your message above and email it to '+TO+'.')}draw()}

async function send(){
 if(busy)return;busy=true;draw();let ok=false;
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
 try{
  const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({access_key:ACCESS_KEY,from_name:'Portfolio chat',name:s.name,email:s.email,message:s.message,subject:'New portfolio message from '+s.name})});
  const d=await r.json();ok=r.ok&&String(d.success)==='true';
 }catch{}
 clearTimeout(timer);busy=false;
 if(ok){bot('Your message was sent to Keembar. Replies will go to '+s.email+'.');Object.assign(s,{step:'message',message:'',name:'',email:'',ai:!!AGENT});s.log.forEach(m=>m.local=true)}
 else{s.step='failed';bot('Sorry, I could not confirm that your message was sent. Try again, or email it here:','mailto:'+TO+'?subject='+encodeURIComponent('Message from your portfolio')+'&body='+encodeURIComponent(s.message),TO)}
 draw();if(ok&&s.open)text.focus();
}
form.addEventListener('submit',e=>{
 e.preventDefault();const v=text.value.trim();if(!v||text.disabled)return;
 text.value='';you(v);
 if(stage()==='ask'){ask(v);return}
 if(s.step==='message'){s.message=v;s.step='name';bot('Thank you. What is your name?')}
 else if(s.step==='name'){s.name=v.replace(/\s+/g,' ').slice(0,100);s.step='email';bot('What is your email address, so Keembar can reply?')}
 else if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){s.email=v;s.step='review';bot('Ready to send this to Keembar?\n\n'+s.message+'\n\nFrom: '+s.name+'\nReply to: '+s.email)}
 else bot('That email address does not look complete. Please type it again, like name@example.com.');
 draw();(text.disabled?chips.firstElementChild:text).focus();
});
text.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
$('chat').addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('chat-open').onclick=open;$('chat-close').onclick=close;
document.querySelectorAll('[data-chat]').forEach(b=>b.onclick=open);
const copy=$('copy');if(copy)copy.onclick=async()=>{try{await navigator.clipboard.writeText(TO);copy.textContent='Email copied'}catch{copy.textContent='Select the address above to copy'}setTimeout(()=>copy.textContent='Copy email',2500)};
draw();
}
