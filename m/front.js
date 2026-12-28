/* The store's first screen: Frames and Prints only, and Help. Passport, NIC, visa and sittings are done at the studio, not on the website (owner, 28 Dec 2026).
   Look and steps follow the counter iPad's page: candidcineframe/glo-studio, ipad/ipad.js.
   Addresses: # (first screen), #help, and #frame #print #design #gift #basket for the order page (index.html). Design and gift have no button here, old links still open them. */
{
const G=window.GLOM,el=document.getElementById('front'),WA='https://wa.me/94776960118?text=',IMG='../img/i/';
const wa=(t,l)=>`<a class="btn w" href="${WA+encodeURIComponent(t)}" target="_blank" rel="noopener">${l}</a>`;
const MAP='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('GLO Digital, 118A Galle Road, Wellawatte, Colombo 06');
const HOURS='118A Galle Road, Wellawatte, Colombo 06. Monday to Saturday 9 to 7, Sundays and holidays 10 to 6.';
const home=()=>`<nav class="five" aria-label="What do you need?">${[['frame','Frames','frames'],['print','Prints','prints']].map(([h,n,p])=>`<a href="#${h}"><i style="background-image:url(${IMG+p}.jpg)"></i><b>${n}</b></a>`).join('')}</nav>
<div class="more"><a href="../track/">Track my order</a><a href="${MAP}" target="_blank" rel="noopener">Way to the studio</a><a href="../?home">About the studio</a><a href="#help">Questions</a></div><p class="hours">${HOURS}<br>Passport, NIC and visa photos: at the studio, just walk in.</p>`;
/* ---------- help: answers. Shop facts only; the way Claude talks at the counter stays on the iPad ---------- */
const QA=()=>[['Do you take passport, NIC and visa photos?','Yes, at the studio only. Just walk in, no booking is needed.'],['How long does it take?','Frames: usually 1 to 2 days. You choose the collection day when you order.'],['Glass frame or Duro?','A glass frame has a wooden border with glass, and a white card inside if you like. Duro is a laminated board without glass, light and safe.'],['How do I pay?','For an online order, by bank transfer. We send the bank details on WhatsApp after you order, and start once it is paid.'],['How much is delivery?',G.delivery()?'Usually '+G.delivery()+' by Uber or PickMe. We confirm it before sending. Collecting is free.':'By Uber or PickMe. It depends on the size and distance, and we confirm it before sending. Collecting is free.'],['Can you repair an old, torn photo?','Yes. Send it to us on WhatsApp, and we reply with the price and the time.'],['Do you keep my photos?','Only until you have your order. When you order you choose: we delete them as soon as you get it, or one week after.'],['Can I cancel?','Yes, with all your money back, before we start work. Not after, because it is made for you.'],['How long do you keep a finished frame?','Please collect it within two months of the ready date.']];
const help=()=>`<h2 style="margin-top:4px">How can we help you?</h2><div class="gv" style="margin-top:0"><div class="bx full"><p style="margin:0">${HOURS}</p><div class="acts">${wa('Hi GLO, I have a question: ','Ask us on WhatsApp')}<a class="btn l" href="tel:+94112502182">Call 011 250 2182</a></div></div></div><h2>Often asked</h2><div class="qa">${QA().map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
/* ---------- which page ---------- */
function go(){const [n,...r]=decodeURIComponent(location.hash.slice(1)).split('&'),b=document.body.classList;
if(['frame','print','prints','design','gift'].includes(n)){b.remove('isfront','sub','inbasket');G.open(n==='prints'?'print':n,new URLSearchParams(r.join('&')));return}
if(n==='basket'){b.remove('isfront','sub');G.basket();return}
b.remove('inbasket');b.add('isfront');b.toggle('sub',n==='help');el.innerHTML=n==='help'?help():home();scrollTo(0,0)}
document.getElementById('bkk').onclick=()=>{location.hash=''};
addEventListener('hashchange',go);
G.started.then(go);
}
