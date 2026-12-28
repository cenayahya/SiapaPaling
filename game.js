const $=s=>document.querySelector(s),view=$('#screen'),logo=$('#logo').innerHTML
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(t,fn,c='cta')=>'<button type="button" class="'+c+'" onclick="'+fn+'">'+t+'</button>'
const card=s=>'<article>'+s+'</article>'
let names=[],limit=5,session=JSON.parse(sessionStorage.getItem('party')||'null'),state,last='',busy=false
const message=t=>$('#msg').textContent=t
function home(){
 message('');$('#label').textContent='✦ UNDI RAHSIA'
 view.innerHTML=logo+'Siapa paling kuat buat hal dalam geng?'+card('<h2>Masuk bilik</h2><form id="join"><input placeholder="Kod 6 digit" aria-label="Kod bilik" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required id="code"><input id="nick" placeholder="Nama korang" aria-label="Nama pemain" maxlength="22" required><button class="cta">Masuk & undi →</button></form>')+btn('＋ Buka bilik sebagai admin','setup()','vote')+'<p>Seorang satu telefon · Wi-Fi yang sama</p>'
 $('#code').value=new URLSearchParams(location.search).get('kod')||''
 $('#join').onsubmit=e=>{e.preventDefault();send('join',{code:$('#code').value.trim(),nick:$('#nick').value})}
}
function setup(){
 message('')
 view.innerHTML=card('<h2>Siapa boleh diundi?</h2><p>Masukkan 3–24 nama calon. Pisahkan dengan koma untuk tambah sekali gus.</p><form class="row"><input id="candidate" placeholder="Ain, Zul, Mimi" aria-label="Nama calon"><button class="add">+</button></form><div class="chips">'+names.map((n,i)=>btn(esc(n)+' ×','names.splice('+i+',1);setup()','')).join('')+'</div><div class="left">Pusingan</div><div class="row rounds">'+[5,10,15].map(n=>btn(n,'selectLimit('+n+')',limit===n?'active':'')).join('')+'</div>'+btn('Jana kod bilik →','createRoom()'))+btn('Kembali','home()','plain')
 $('form').onsubmit=e=>{e.preventDefault();add()}
}
function selectLimit(n){limit=n;document.querySelectorAll('.rounds button').forEach(b=>b.classList.toggle('active',+b.textContent===n))}
function add(){
 const a=$('#candidate').value.split(',').map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean)
 if(!a.length||a.some(n=>n.length>22)||names.length+a.length>24)return message('Maksimum 24 calon, 22 aksara setiap nama.')
 const all=names.concat(a)
 if(new Set(all.map(n=>n.toLowerCase())).size!==all.length)return message('Nama calon tak boleh sama.')
 names=all;setup();$('#candidate').focus();return true
}
function createRoom(){
 if($('#candidate').value.trim()&&!add())return
 if(names.length<3)return message('Tambah sekurang-kurangnya 3 calon.')
 send('create',{names,limit})
}
function clearRoom(){session=null;state=null;last='';sessionStorage.removeItem('party');home()}
function exitRoom(){
 if(confirm(state?.host?'Tutup bilik untuk semua pemain?':'Keluar bilik? Anda tak boleh masuk semula selepas permainan bermula.')){
 if(state?.host)send('close');else clearRoom()
 }
}
async function send(op,extra={}){
 if(busy){if(op!=='state')setTimeout(()=>send(op,extra),150);return}
 busy=true
 const prev=session
 try{
 const res=await fetch('./api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...session,op,...extra}),signal:AbortSignal.timeout(6000)})
 const s=await res.json()
 if(prev!==session)return
 if(s.error){if(op==='state')clearRoom();return message(s.error)}
 if(op==='close')return clearRoom()
 if(!session){session={code:s.code,token:s.token};sessionStorage.setItem('party',JSON.stringify(session))}
 message('')
 const key=JSON.stringify(s)
 if(key!==last){state=s;last=key;render(s)}
 }catch{message('Sambungan gagal. Semak Wi-Fi dan pelayan bilik.');if(session&&!state)view.innerHTML=btn('Kembali','clearRoom()')}
 finally{busy=false}
}
function render(s){
 const {host,stage,round,code,limit,size,received,voted}=s
 const advance=t=>btn(t,"send('advance',{round:"+round+",stage:'"+stage+"'})")
 $('#label').textContent=(host?'★ ADMIN':s.nick)+' · '+code
 let html=''
 if(stage==='wait'){
 html=host?'<h2>Kod bilik</h2><div class="code">'+code+'</div><p>Buka pada telefon masing-masing</p><div class="url">'+esc(s.url)+'</div><p>'+size+' pemain masuk · '+limit+' pusingan</p><div class="chips">'+s.players.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div>'+ (size?advance('Mula main →'):'Menunggu pemain…'):'<h2>Dah masuk, '+esc(s.nick)+'!</h2><p>Tunggu admin mulakan permainan.</p><b>'+size+' pemain dalam bilik</b>'
 html+='<p>Calon · '+s.names.map(esc).join(' · ')+'</p>'
 }else{
 html='<div class="pill">Pusingan '+round+' / '+limit+'</div><h2>'+(stage==='end'?'Juara keseluruhan':'Siapa paling '+esc(s.question))+'</h2>'
 if(stage==='vote'){
 html+='<p>'+received+' / '+size+' dah undi</p>'
 if(host)html+='<div class="chips">'+s.names.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div>'+(received?advance('Tutup undian sekarang'):'Tunggu undian…')
 else html+=voted?'✓ Undi diterima! Tunggu keputusan.':s.names.map((n,i)=>btn(esc(n),"send('vote',{round:"+round+",index:"+i+"})",'vote')).join('')
 }else{
 const max=Math.max(...s.scores),top=s.names.filter((_,i)=>s.scores[i]===max)
 html+='<p class="big">'+(top.length>1?'Seri! ':'🏆 ')+top.map(esc).join(' & ')+'</p>'+s.names.map((n,i)=>i).sort((i,j)=>s.scores[j]-s.scores[i]).map(i=>'<div class="row score" style="--w:'+100*s.scores[i]/max+'%"><span>'+esc(s.names[i])+'</span><b>'+s.scores[i]+'</b></div>').join('')
 if(host)html+=advance(stage==='end'?'Main lagi':round===limit?'Lihat juara':'Pusingan seterusnya →')
 else html+='<p>Tunggu admin…</p>'
 }
 }
 view.innerHTML=card(html)+btn(host?'Tutup bilik':'Keluar','exitRoom()','plain')
}
if(session)send('state');else home()
setInterval(()=>{if(session)send('state')},1200)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
