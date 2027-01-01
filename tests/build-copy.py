#!/usr/bin/env python3
"""Makes the test copy of the store's order page: python3 -I tests/build-copy.py OUT
The same page as m/, with a made-up server: nothing is sent, no real order or booking is made."""
import base64, json, pathlib, re, shutil, sys
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
FAKE = r'''/* test copy: made-up server, nothing leaves this browser */
/* the real rules of store-talk (core.mjs, as CORE) with the real Claude of whoever looks at the copy, when the page may ask it; otherwise the few words below */
let bk=null;const claudeP=Promise.race([Promise.resolve().then(()=>window.claude?window.claude.use('sample'):null).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),8000))]);
const server=async b=>{const sample=await claudeP;if(!sample||b.act==='on')return talk(b);let no='';const r=await CORE.handle(b,{on:true,now:()=>Date.now(),hash:async x=>x,book:async()=>bk,keep:async x=>{bk=x;return true},
 ask:async(sys,m)=>{try{const a=await sample([{role:'user',content:sys+'\n\n'+m[0].content},...m.slice(1)],{cache:false});return{text:a.text,usage:{input_tokens:1500,output_tokens:100},model:'claude-opus-5-6'}}catch(e){no=e&&e.code;throw e}}});
 return no==='not_granted'?talk(b):r[1]};
/* stands in for Claude: knows only a few words, so the way of ordering can be tried without it */
const talk=b=>{if(b.act==='on')return{on:true};const t=b.talk[b.talk.length-1].content.toLowerCase(),old=b.talk.filter(x=>x.role==='user').map(x=>x.content.toLowerCase()).join(' | '),has=r=>r.test(old),d={};
 if(/print/.test(t))d.item='print';else if(/frame/.test(t))d.item='frame';const pr=d.item?d.item==='print':/^Print/.test(b.page.now);
 const z=t.match(/(\d+)\s*(?:by|x|×|into)\s*(\d+)/);if(z){const k=[z[1]+'×'+z[2],z[2]+'×'+z[1]].find(k=>(pr?b.page.prints:b.page.frames).includes(k));if(!k)return{do:d,next:'',say:'We don’t have '+z[1]+' by '+z[2]+'. Please choose one of the sizes on the screen.'};d.size=k}
 if(/duro/.test(t))d.kind='Duro';if(/canvas/.test(t))d.kind='Canvas';if(/hang|wall/.test(t))d.mount='Hang';else if(/stand|table/.test(t))d.mount='Stand';if(/landscape/.test(t))d.land=true;if(/portrait/.test(t))d.land=false;
 const c=t.match(/black|gold|mahogany|red|white|pink|blue|brown|wood/);if(c&&!pr){const m=b.page.borders.find(x=>x.toLowerCase().includes(c[0]));if(m)d.border=m.split(' ')[0]}const q=pr&&t.match(/(\d+)\s*(?:cop|print|photo)/);if(q)d.copies=+q[1];
 if(/\b(yes|ok|okay|add it|finished)\b/.test(t)&&b.page.photo)return{do:d,next:'add',say:'Done. Please check your order, type your name and press the order button.'};
 if(!pr&&!d.item&&!has(/frame/)&&!Object.keys(d).length)return{do:{},next:'',say:'This test copy knows only a few words. Try: an 8 by 12 frame, black, to hang.'};
 const Z=d.size||has(/\d+\s*(by|x|×|into)\s*\d+/);if(!Z)return{do:d,next:'',say:'Which size would you like?'};if(!pr&&!d.border&&!d.kind&&!has(/black|gold|mahogany|red|white|pink|blue|brown|wood|duro|canvas/))return{do:d,next:'',say:'Which border do you like? For example black, gold or red.'};if(!pr&&!d.mount&&!has(/hang|wall|stand|table/))return{do:d,next:'',say:'Should it stand on a table or hang on the wall?'};
 if(!b.page.photo)return{do:d,next:'photo',say:'Very nice. Now please add your photo.'};return{do:d,next:'',say:'It is ready on the screen. Shall I add it to your order?'}};
(()=>{let n=900;const info=__INFO__;
window.supabase={createClient:()=>({rpc:async(f,a)=>{await new Promise(r=>setTimeout(r,150));
 if(f==='glo_public_info')return{data:JSON.parse(JSON.stringify(info))};
 if(f==='glo_public_order'){window.LAST=a.p;const T={frame:x=>(x.kind==='Duro'?info.duro:info.glass)[x.size]||0,print:x=>(info.prints[x.size]||0)*x.files.reduce((s,y)=>s+(y.qty||1),0)};let fr=0,ot=0,q=0,c=0;for(const x of a.p.items){if(x.type==='frame'){fr+=T.frame(x);c++}else if(x.type==='print')ot+=T.print(x);else q++}const d=Math.round(fr*(c>=5?10:c>=3?5:0)/100);return{data:{ok:true,no:'TEST-'+(++n),total:fr+ot-d,disc:d,quotes:q,day:a.p.day}}}
 if(f==='glo_public_book'){window.LAST=a.p;return{data:{ok:true,no:'TEST-'+(++n),at:a.p.day+'T'+a.p.time,label:new Date(a.p.day+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+', '+a.p.time}}}
 return{error:new Error(f)}},functions:{invoke:async(f,o)=>{await new Promise(r=>setTimeout(r,400));return{data:await server(o.body)}}},storage:{from:()=>({upload:async()=>({})})}})}})();'''
G = {'4×6':1500,'5×7':1800,'6×8':2000,'6×10':2500,'8×10':2800,'8×12':2800,'10×12':3250,'10×15':3750,'12×15':4000,'12×16':4300,'12×18':5000,'16×20':6500,'16×24':7000,'18×24':7000,'20×24':7000,'20×30':8500,'24×30':9000,'24×36':9500}
info = {'glass':G,'duro':{k:round(v*.75/100)*100 for k,v in G.items()},'prints':{'4×6':200,'5×7':400,'6×8':400,'8×10':500,'8×12':500,'10×12':700,'10×15':800,'12×18':1000,'16×20':4000,'20×30':6500},'taken':[],'bulk46':100,'double':3200,'holidays':{}}
# as GLO Books publishes it: the new borders in 1 day, Y20 not in 12×16, one SP48A 8×12 on the shelf (made up)
NEW = ['Y10','Y20','Y30','Y40','Y45B','Y45C','Y50','Y60','Y60A','Y70','Y73','Y80','Y89','Y90','Y90A','Y90B','Y92','SP44C']
DAYS = {'out': [], 'std': None, 'w': {}, 'days': {**{c: {'*': 1} for c in NEW}, 'Y20': {'*': 1, '12×16': 0}, 'SP48A': {'8×12': 1}},
  'shop': [{'id': 'a1', 'n': 'Double-side frame 5×7', 'p': 3200, 'img': 'img/shop/double-side-5x7.jpg'}, {'id': 'a2', 'n': 'Plastic design frame 4×6', 'p': 3750, 'img': 'img/shop/design-frame-4x6.jpg'}, {'id': 'a3', 'n': 'Album for 300 photos, 4×6 (box)', 'p': 4200, 'img': 'img/shop/album-300.jpg'}]}
core = (R/'sql/functions/store-talk/core.mjs').read_text(encoding='utf8').replace('export async function handle', 'async function handle').replace('export function', 'function').replace('export const', 'const')
assert 'export ' not in core
(O/'fake.js').write_text('const CORE=(()=>{' + core + '\nreturn{handle}})();\n' + FAKE.replace('__INFO__', json.dumps(info, ensure_ascii=False)), encoding='utf8')
h = (R/'m/index.html').read_text(encoding='utf8')
h = re.sub(r'<link rel="preload"[^>]*supabase[^>]*>|<link rel="canonical"[^>]*>|<meta property="og:[^>]*>', '', h)
h = re.sub(r'<script src="\.\./vendor/supabase\.js[^"]*"></script>', '<script src="fake.js"></script>', h)
h = re.sub(r"const SB_URL='[^']*',SB_KEY='[^']*'", "const SB_URL='.',SB_KEY=''", h).replace("'/storage/v1/object/public/gallery/site/borders-out.json?t='+Math.floor(Date.now()/60000)", "'/out.json'")
h = h.replace('../', '').replace('<title>GLO Digital', '<title>Test copy · GLO Digital').replace('</title>', '</title>\n<meta name="claude:search" content="Test copy of the phone order page of the GLO Digital store: the frame maker with a big frame, one row of borders and one row of sizes, and ordering by voice. Nothing is sent.">', 1)
h = h.replace('  <nav class="mtabs"', '  <div class="top" style="background:#EFE7D8;font-size:12px;font-weight:700;padding:3px 8px;display:block;text-align:center">Test copy. Nothing is ordered or sent.</div>\n  <nav class="mtabs"', 1)
h = re.sub(r'href="\?home[^"]*"', 'href="#frame"', h)
assert "'borders/'+c+'-s.jpg'" in h
h = h.replace("'borders/'+c+'-s.jpg'", 'BD[c]').replace('<script src="fake.js">', '<script src="borders.js"></script><script src="fake.js">')
assert 'url(borders/' not in h
assert 'supabase.co' not in h and 'sb_publishable' not in h
(O/'index.html').write_text(h, encoding='utf8'); (O/'out.json').write_text(json.dumps(DAYS))
shutil.copy(R/'m/talk.js', O); (O/'borders').mkdir(exist_ok=True); (O/'img').mkdir(exist_ok=True)
# the border photos go into one file, so the copy has few files to put up
(O/'borders.js').write_text('window.BD=' + json.dumps({x.name[:-6]: 'data:image/jpeg;base64,' + base64.b64encode(x.read_bytes()).decode() for x in sorted((R/'borders').glob('*-s.jpg'))}))
for x in ['border-days.js', 'borders/list.json', 'delivery.json', 'img/glo-mark.svg', 'img/store-tab-48.png', 'img/store-icon-192.png', 'img/store-icon-180.png']: shutil.copy(R/x, O/x)
shutil.copytree(R/'img/shop', O/'img/shop', dirs_exist_ok=True)
print(sum(1 for x in O.rglob('*') if x.is_file()), 'files')
