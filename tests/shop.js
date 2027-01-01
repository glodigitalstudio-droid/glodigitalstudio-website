// Ready-made frames and albums with real photos (Gift page): PW=<playwright> node tests/shop.js OUT PHOTO.jpg [pictures folder]   (OUT = made by build-copy.py)
// BUY=1 tries the page as it is once the server knows the prices (SHOPBUY true)
const {chromium}=require(process.env.PW||'playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [,,O,PH,SH]=process.argv,R=path.join(__dirname,'..'),BUY=!!process.env.BUY;let bad=0;
const ok=(c,t)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t)};
const T={html:'text/html',js:'text/javascript',svg:'image/svg+xml',png:'image/png',json:'application/json',jpg:'image/jpeg',css:'text/css'};
const serve=D=>new Promise(k=>{const s=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
  const f=D===R&&p.startsWith('/vendor/supabase')?path.join(O,'fake.js'):path.join(D,p);
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}
    if(BUY&&/(index\.html|builder\.js)$/.test(f))b=String(b).replace(/SHOPBUY ?= ?false/,'SHOPBUY=true');
    r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0,()=>k(s))});
(async()=>{
const a=await serve(O),d=await serve(R),b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']}),pub=fs.readFileSync(path.join(O,'out.json'),'utf8');
for(const[w,h]of[[320,568],[390,664]]){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto(`http://127.0.0.1:${a.address().port}/`);await p.waitForTimeout(800);await p.click('[data-mode=Gift]');await p.waitForTimeout(300);
 const t=await p.innerText('.shp');ok((await p.$$('.shp>div')).length===3&&/Rs 3,200[^]*Rs 3,750[^]*Rs 4,200/.test(t),w+': three photos with prices');
 await p.evaluate(()=>document.querySelector('#h_shop').scrollIntoView({block:'center'}));await p.waitForTimeout(500);
 if(SH)await p.screenshot({path:path.join(SH,'shop-'+w+(BUY?'-buy':'')+'.png')});
 await p.locator('.shp>div').last().scrollIntoViewIfNeeded();await p.waitForTimeout(400);
 ok(await p.evaluate(()=>[...document.querySelectorAll('.shp img')].every(i=>i.naturalWidth===800)),w+': pictures load');
 ok(await p.evaluate(()=>document.querySelector('.shp').getBoundingClientRect().right<=innerWidth&&[...document.querySelectorAll('.shp .btn,.shp b')].every(e=>e.scrollWidth<=e.clientWidth+1)),w+': nothing cut off');
 if(BUY){
  const B=p.locator('[data-shop=a2]');await B.click();await B.click();await p.click('[data-shop=a3]');
  await p.evaluate(()=>{GLOM.me({name:'Test',phone:'0770000000'});GLOM.basket()});await p.waitForTimeout(300);
  const x=await p.innerText('#bview');ok(/2 × Rs 3,750[^]*Rs 7,500[^]*Rs 4,200[^]*Rs 11,700/.test(x),w+': basket adds up');
  if(SH)await p.screenshot({path:path.join(SH,'shop-basket-'+w+'.png')});
  await p.click('#placeBtn');await p.waitForTimeout(700);const L=await p.evaluate(()=>window.LAST.items);
  ok(L.length===2&&L[0].type==='shop'&&L[0].item==='a2'&&L[0].qty===2,w+': order '+JSON.stringify(L));
  await p.click('[data-go=Frame]');await p.click('[data-mode=Gift]');
 }else ok(/wa\.me\/94776960118\?text=.*Plastic%20design/.test(await p.getAttribute('.shp a','href')),w+': order on WhatsApp with the name');
 await p.click('.shp [data-goph]');await p.waitForTimeout(300);
 ok(/Double-side/.test(await p.innerText('#sumline'))&&await p.evaluate(()=>document.querySelector('.tab[data-t=photo]').getAttribute('aria-selected')==='true'&&scrollY===0),w+': double-side goes to the photo');
 await p.setInputFiles('#file',PH);await p.waitForTimeout(500);ok(/3,200/.test(await p.innerText('#price')),w+': its price');
 await p.click('#add');await p.waitForTimeout(900);ok(await p.innerText('#bkn')==='1',w+': in the basket');ok(!er.length,w+': no errors '+er.join('|'));await c.close();
}
const c=await b.newContext({viewport:{width:1400,height:900}}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));
await p.route(u=>u.hostname!=='127.0.0.1',r=>/borders-out/.test(r.request().url())?r.fulfill({body:pub,contentType:'application/json',headers:{'access-control-allow-origin':'*'}}):r.abort());
await p.goto(`http://127.0.0.1:${d.address().port}/`);await p.waitForTimeout(1500);await p.evaluate(()=>{GLO.builder.setState({mode:'gift'})});await p.waitForTimeout(600);
const im=p.locator('img[src*="img/shop"]');ok(await im.count()===3,'computer: three photos');
await im.first().scrollIntoViewIfNeeded();await p.waitForTimeout(700);ok(await im.evaluateAll(L=>L.every(i=>i.naturalWidth===800)),'computer: pictures load');
if(SH)await p.screenshot({path:path.join(SH,'shop-pc.png')});
const text=()=>p.evaluate(()=>document.body.innerText);
if(BUY){const B=p.getByRole('button',{name:/Add to basket: Plastic/});await B.click();await p.waitForTimeout(300);await B.click();await p.waitForTimeout(400);ok(/Plastic design frame 4×6[^]*2 × Rs 3,750[^]*Rs 7,500/.test(await text()),'computer: basket')}
else ok(await p.getByRole('button',{name:/Order on WhatsApp: /}).count()===2,'computer: two on WhatsApp');
await p.getByRole('button',{name:/Add your photo: /}).click();await p.waitForTimeout(700);
ok(/Rs 3,200/.test(await text())&&await p.evaluate(()=>GLO.builder.state.gift==='Double-side frame'),'computer: double-side chosen');ok(!er.length,'computer: no errors '+er.join('|'));
await b.close();a.close();d.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
