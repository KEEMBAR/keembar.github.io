/* Chat for Keembar's portfolio.
   Visitors' messages are emailed to Keembar through web3forms.com (free, 250 messages a month).
   ACCESS_KEY is a public form key, made to be visible in website code. */
{
const TO='kebar12desta@gmail.com', ACCESS_KEY='6c502fdc-23f6-468f-a633-227bcd4a5b47', KEY='kd-chat';
const ANSWERS={
 Projects:['Keembar has four projects to show: Resource Optimizer, EthioMart, Fintech Review Analysis and a Vehicle Accident Prevention System.','projects.html','Open projects'],
 Experience:['Keembar has worked at Commercial Bank of Ethiopia, Kifiya & 10 Academy, and Ethio Telecom.','experience.html','Open experience'],
 Education:['M.S. at Carnegie Mellon University Africa (2026–2028, expected) and B.Sc. with Great Distinction from Addis Ababa University, both in Electrical and Computer Engineering.','about.html','Open about'],
 Skills:['Mainly Python, machine learning, NLP and MLOps tools.','skills.html','Open skills']};
const HELLO={who:'bot',text:'Hello! I am the automatic assistant on this site. Write your message for Keembar below and I will send it by email. You can also tap a topic for a quick answer.'};
const fresh=()=>({open:false,step:'message',log:[HELLO],message:'',name:'',email:''});
let s=fresh(),busy=false;
try{const o=JSON.parse(sessionStorage.getItem(KEY));if(o&&Array.isArray(o.log))s={...s,...o}}catch{}
const save=()=>{try{sessionStorage.setItem(KEY,JSON.stringify(s))}catch{}};

document.body.insertAdjacentHTML('beforeend',`<button class="fab" id="chat-open" type="button">Message me</button>
<section class="chat" id="chat" role="dialog" aria-label="Message Keembar" hidden>
<header><img src="keembar.webp" alt=""><div><h2>Message Keembar</h2><p>Automatic assistant</p></div><button id="chat-close" type="button" aria-label="Close chat"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></header>
<div class="log" id="chat-log" role="log" aria-live="polite" tabindex="0"></div><div class="chips" id="chat-chips"></div>
<form id="chat-form" novalidate><textarea id="chat-text" rows="1" maxlength="3000"></textarea><button type="submit">Next</button></form>
<small>Messages are delivered and stored by Web3Forms, an email service.</small></section>`);
const $=i=>document.getElementById(i),log=$('chat-log'),chips=$('chat-chips'),text=$('chat-text'),form=$('chat-form');
const HINT={message:'Write your message',name:'Your name',email:'Your email address',review:'Use the buttons above',sending:'Sending your message',failed:'Use the buttons above'};

const bot=(t,href,label)=>s.log.push({who:'bot',text:t,href,label});
const you=t=>s.log.push({who:'you',text:t});
function chip(label,fn,main){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=busy;if(main)b.className='main';b.onclick=fn;chips.append(b)}
function draw(){
 $('chat').hidden=!s.open;$('chat-open').hidden=s.open;
 log.textContent='';
 for(const m of s.log){const p=document.createElement('p');if(m.who==='you')p.className='you';p.textContent=m.text;
  if(m.href){const a=document.createElement('a');a.href=m.href;a.textContent=m.label;p.append(' ',a)}log.append(p)}
 chips.textContent='';
 if(s.step==='message')for(const k in ANSWERS)chip(k,()=>{you(k);bot(...ANSWERS[k]);draw()});
 if(s.step==='review'){chip(busy?'Sending':'Send message',send,true);chip('Start again',restart)}
 if(s.step==='failed'){chip(busy?'Sending':'Try again',send,true);chip('Copy message',copyMessage);chip('Start again',restart)}
 const off=busy||s.step==='review'||s.step==='failed';
 text.disabled=form.lastElementChild.disabled=off;text.placeholder=HINT[busy?'sending':s.step];text.setAttribute('aria-label',HINT[s.step]);
 text.inputMode=s.step==='email'?'email':'text';text.autocomplete=s.step==='email'?'email':s.step==='name'?'name':'off';
 log.scrollTop=log.scrollHeight;save();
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
 if(ok){bot('Your message was sent to Keembar. Replies will go to '+s.email+'.');Object.assign(s,{step:'message',message:'',name:'',email:''})}
 else{s.step='failed';bot('Sorry, I could not confirm that your message was sent. Try again, or email it here:','mailto:'+TO+'?subject='+encodeURIComponent('Message from your portfolio')+'&body='+encodeURIComponent(s.message),TO)}
 draw();if(ok&&s.open)text.focus();
}
form.addEventListener('submit',e=>{
 e.preventDefault();const v=text.value.trim();if(!v||text.disabled)return;
 text.value='';you(v);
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
