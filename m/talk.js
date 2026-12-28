/* Order by voice (owner, voice, 28 Dec 2026): the customer talks or types, Claude fills in the order page. Server: sql/functions/store-talk (limits, what Claude is told).
   The phone itself turns speech into words and reads the answer aloud. The customer adds the photo and sends the order themselves.
   The button shows only while the server says that it is on. */
{
const G=window.GLOM,SR=window.SpeechRecognition||window.webkitSpeechRecognition,TTS=window.speechSynthesis;
const b=document.createElement('button');b.type='button';b.id='tkb';b.hidden=true;b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>Order by voice';
const el=document.createElement('section');el.id='tk';el.hidden=true;el.setAttribute('aria-label','Order by voice');
el.innerHTML=`<div class="tkh"><b>Claude, AI assistant</b><button type="button" id="tkv" aria-pressed="true">Voice on</button><button type="button" id="tkx" aria-label="Close">✕</button></div><p id="tks" role="status"></p><p id="tky"></p><button type="button" class="btn g" id="tkp" hidden>＋ Add your photo</button>
<form id="tkf"><input id="tki" autocomplete="off" maxlength="300" aria-label="Say or type"><button class="btn g" id="tkg">OK</button></form><button type="button" class="btn g" id="tkm">Touch and speak</button><p class="tkn">Your phone turns your speech into words. Please don't say bank or card details.</p>`;
document.body.append(b,el);
const $=i=>document.getElementById(i);let L=[],busy=false,ear=null,loud=true;
const HELLO='What would you like, a frame or prints? You can also tell me the size.';
const phone=()=>(G.me().phone||'').replace(/\D/g,'');
function hush(){if(TTS)TTS.cancel();if(ear){const e=ear;ear=null;e.abort()}look()}
function say(t){$('tks').textContent=t;if(!TTS||!loud)return;TTS.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d)\s*×\s*(\d)/g,'$1 by $2'));u.lang='en-IN';TTS.speak(u)}
function look(){const p=phone().length<9;$('tkm').hidden=p||!SR;$('tkm').disabled=busy;$('tkm').textContent=busy?'One moment…':ear?'I am listening…':'Touch and speak';$('tkm').classList.toggle('on',!!ear);const i=$('tki');i.type=p?'tel':'text';i.placeholder=p?'Your WhatsApp number':SR?'Or type here':'Type here, or use the microphone on your keyboard';$('tkg').disabled=busy}
function open(){el.hidden=false;document.body.classList.add('talking');look();if(!L.length)say(phone().length<9?'Please type your WhatsApp number first. Then we can talk.':HELLO)}
function close(){hush();el.hidden=true;document.body.classList.remove('talking')}
const SORRY={enough:'That is all I can do for this number today. Please touch your choices on the page, or ask us on WhatsApp under Help.',limit:'I can’t talk any more today. Please touch your choices on the page, or ask us on WhatsApp under Help.',off:'I can’t talk right now. Please touch your choices on the page.',phone:'Please type your WhatsApp number again.',busy:'Sorry, I didn’t get that. Please try once more.'};
async function send(t){t=t.trim().slice(0,300);if(!t||busy)return;hush();busy=true;$('tky').textContent='You: '+t;look();
 let r;try{r=await G.ask({act:'say',phone:phone(),page:G.page(),talk:[...L,{role:'user',content:t}]})}catch(e){}busy=false;
 if(!r||r.error||!r.say){if(r&&r.error==='phone')G.me({name:G.me().name,phone:''});look();return say(SORRY[r&&r.error]||SORRY.busy)}
 L.push({role:'user',content:t},{role:'assistant',content:r.say});if(L.length>30)L=L.slice(-30);
 G.fill(r.do||{});$('tkp').hidden=r.next!=='photo'||G.page().photo;look();say(r.say);
 if(r.next==='add')G.add();else if(r.next==='order'){location.hash='basket';shut()}}
/* in the order itself the customer types name and address: the window makes room, the last sentence is still spoken */
function shut(){el.hidden=true;document.body.classList.remove('talking')}
addEventListener('hashchange',()=>{if(location.hash==='#basket')shut()});
$('tkf').onsubmit=e=>{e.preventDefault();const i=$('tki'),v=i.value;i.value='';if(phone().length<9){const d=v.replace(/\D/g,'');if(d.length<9)return say('Please type your WhatsApp number, for example 077 123 4567.');G.me({name:G.me().name,phone:v});look();return say(HELLO)}send(v)};
$('tkm').onclick=()=>{if(ear)return hush();if(busy)return;hush();const e=ear=new SR();let got='';e.lang='en-IN';e.interimResults=true;
 e.onresult=x=>{got=[...x.results].map(r=>r[0].transcript).join(' ');$('tky').textContent='You: '+got};
 e.onerror=x=>{if(ear===e&&/not-allowed|service/.test(x.error)){ear=null;got='';say('The microphone is not allowed here. You can type instead.')}};
 e.onend=()=>{if(ear!==e&&!got)return look();if(ear!==e)return;ear=null;look();if(got)send(got);else say('I didn’t hear anything. Please touch and speak again.')};
 try{e.start()}catch(x){ear=null}look()};
$('tkv').onclick=()=>{loud=!loud;if(!loud&&TTS)TTS.cancel();$('tkv').textContent=loud?'Voice on':'Voice off';$('tkv').setAttribute('aria-pressed',loud)};
$('tkx').onclick=close;b.onclick=open;
$('tkp').onclick=()=>$('file').click();$('file').addEventListener('change',()=>{if(!el.hidden&&!$('tkp').hidden){$('tkp').hidden=true;say('Lovely photo. Shall I add this to your order?');L.push({role:'user',content:'I added my photo.'},{role:'assistant',content:'Lovely photo. Shall I add this to your order?'})}});
G.started.then(()=>G.ask({act:'on'})).then(r=>{b.hidden=!(r&&r.on)}).catch(()=>{});
}
