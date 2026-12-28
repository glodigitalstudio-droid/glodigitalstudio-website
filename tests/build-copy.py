#!/usr/bin/env python3
"""Makes the test copy of the store's order page: python3 -I tests/build-copy.py OUT
The same page as m/, with a made-up server: nothing is sent, no real order or booking is made."""
import base64, json, pathlib, re, shutil, sys
R = pathlib.Path(__file__).resolve().parent.parent; O = pathlib.Path(sys.argv[1]); O.mkdir(parents=True, exist_ok=True)
FAKE = r'''/* test copy: made-up server, nothing leaves this browser */
(()=>{let n=900;const info=__INFO__;
window.supabase={createClient:()=>({rpc:async(f,a)=>{await new Promise(r=>setTimeout(r,150));
 if(f==='glo_public_info')return{data:JSON.parse(JSON.stringify(info))};
 if(f==='glo_public_order'){window.LAST=a.p;const T={frame:x=>(x.kind==='Duro'?info.duro:info.glass)[x.size]||0,print:x=>(info.prints[x.size]||0)*x.files.reduce((s,y)=>s+(y.qty||1),0)};let fr=0,ot=0,q=0,c=0;for(const x of a.p.items){if(x.type==='frame'){fr+=T.frame(x);c++}else if(x.type==='print')ot+=T.print(x);else q++}const d=Math.round(fr*(c>=5?10:c>=3?5:0)/100);return{data:{ok:true,no:'TEST-'+(++n),total:fr+ot-d,disc:d,quotes:q,day:a.p.day}}}
 if(f==='glo_public_book'){window.LAST=a.p;return{data:{ok:true,no:'TEST-'+(++n),at:a.p.day+'T'+a.p.time,label:new Date(a.p.day+'T00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+', '+a.p.time}}}
 return{error:new Error(f)}},storage:{from:()=>({upload:async()=>({})})}})}})();'''
G = {'4×6':1500,'5×7':1800,'6×8':2000,'6×10':2500,'8×10':2800,'8×12':2800,'10×12':3250,'10×15':3750,'12×15':4000,'12×16':4300,'12×18':5000,'16×20':6500,'16×24':7000,'18×24':7000,'20×24':7000,'20×30':8500,'24×30':9000,'24×36':9500}
info = {'glass':G,'duro':{k:round(v*.75/100)*100 for k,v in G.items()},'prints':{'4×6':200,'5×7':400,'6×8':400,'8×10':500,'8×12':500,'10×12':700,'10×15':800,'12×18':1000,'16×20':4000,'20×30':6500},'taken':[],'bulk46':100,'double':3200,'holidays':{}}
(O/'fake.js').write_text(FAKE.replace('__INFO__', json.dumps(info, ensure_ascii=False)), encoding='utf8')
h = (R/'m/index.html').read_text(encoding='utf8')
h = re.sub(r'<link rel="preload"[^>]*supabase[^>]*>|<link rel="canonical"[^>]*>|<meta property="og:[^>]*>', '', h)
h = re.sub(r'<script src="\.\./vendor/supabase\.js[^"]*"></script>', '<script src="fake.js"></script>', h)
h = re.sub(r"const SB_URL='[^']*',SB_KEY='[^']*'", "const SB_URL='.',SB_KEY=''", h).replace("'/storage/v1/object/public/gallery/site/borders-out.json?t='+Math.floor(Date.now()/60000)", "'/out.json'")
h = h.replace('../', '').replace('<title>GLO Digital', '<title>Test copy · GLO Digital').replace('</title>', '</title>\n<meta name="claude:search" content="Test copy of the GLO Digital online store: order frames and prints, see passport, NIC and visa photo details, book a time, questions and answers. Same layout as the shop iPad, white, sand and green. Nothing is sent.">', 1)
h = h.replace('<div class="phone" id="builder">', '<div style="background:#EFE7D8;color:#1E3A34;font-size:13px;font-weight:700;text-align:center;padding:5px 8px">Test copy. Nothing is ordered or sent.</div>\n<div class="phone" id="builder">', 1)
h = h.replace('url(borders/${BORDERS[S.b][0]}-s.jpg)', 'url(${BD[BORDERS[S.b][0]]})').replace('url(borders/${c}-s.jpg)', 'url(${BD[c]})').replace('<script src="fake.js">', '<script src="borders.js"></script><script src="fake.js">')
assert 'url(borders/' not in h
assert 'supabase.co' not in h and 'sb_publishable' not in h
(O/'index.html').write_text(h, encoding='utf8'); (O/'out.json').write_text('{"out":[]}')
f = (R/'m/front.js').read_text(encoding='utf8').replace('../', '').replace('href="track/"', 'href="#help"'); (O/'front.js').write_text(f, encoding='utf8')
for x in ['m/front.css', 'm/rules.js']: shutil.copy(R/x, O)
for a, b in [('m/flags', 'flags'), ('img/i', 'img/i')]: shutil.copytree(R/a, O/b, dirs_exist_ok=True)
(O/'borders').mkdir(exist_ok=True)
# the border photos go into one file, so the copy has few files to put up
(O/'borders.js').write_text('window.BD=' + json.dumps({x.name[:-6]: 'data:image/jpeg;base64,' + base64.b64encode(x.read_bytes()).decode() for x in sorted((R/'borders').glob('*-s.jpg'))}))
for x in ['borders/list.json', 'delivery.json', 'img/glo-mark.svg', 'img/store-tab-48.png', 'img/store-icon-192.png', 'img/store-icon-180.png']: shutil.copy(R/x, O/x)
print(sum(1 for x in O.rglob('*') if x.is_file()), 'files')
