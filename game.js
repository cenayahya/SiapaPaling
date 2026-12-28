const prompts=[
'mungkin cakap “on the way” padahal baru bangun','cepat habiskan bateri telefon','mungkin tersalah masuk kereta orang','kuat gelak sampai satu kedai dengar','mungkin jadi viral sebab benda pelik','selalu pesan air je tapi makan kentang orang','mungkin tidur masa tengok cerita seram','pandai pujuk semua orang pergi bercuti','mungkin sesat walaupun guna GPS','lama pilih makanan tapi akhirnya pesan benda sama','mungkin menang pertandingan karaoke','selalu hantar 15 mesej untuk satu cerita','mungkin jadi detektif kalau ada gosip','cepat berkawan dengan orang asing','mungkin simpan 300 gambar kucing','selalu lupa letak kunci','pandai reka alasan spontan','mungkin jadi kaya sebab jual sambal','susah nak berhenti tengok video pendek','mungkin bawa satu beg makanan untuk perjalanan sejam','selalu ingat hari jadi kawan','mungkin menari bila dengar lagu di pasar raya','cepat panik bila telefon tinggal 5%','mungkin pergi kenduri sebab nak makan nasi minyak','pandai tiru suara cikgu','mungkin buka kedai kopi dengan kawan','selalu jadi jurugambar rasmi geng','mungkin beli tiket kapal terbang secara spontan','susah bangun walaupun pasang lima penggera','mungkin menang kalau geng masuk rancangan kuiz']
const view=document.querySelector('#screen'),tag=document.querySelector('#label')
let names=[],rounds=5,deck,r,voter,votes,points
const btn=(title,fn,cls='cta')=>'<button class="'+cls+'" onclick="'+fn+'">'+title+'</button>'
const face='<img class="face" src="icon.svg" alt="">'
function lobby(){
 tag.textContent='✦  3–12 PEMAIN'
 view.innerHTML=`<header><svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#ff91be" stroke="#211533" stroke-width="4" d="M8 44C8 0 91 0 91 44V88L71 78 52 90 31 78 8 88Z"/><path stroke="#211533" stroke-width="7" stroke-linecap="round" fill="none" d="M31 36v8m35-8v8M35 57q14 19 29 0"/></svg><img src="icon.svg" alt=""><h1>SIAPA<br><span>PALING?</span></h1></header>
Satu telefon. Undi rahsia. Kantoi semua!
<article><div class="row left"><h2>Geng korang</h2><small>${names.length} / 12</small></div>
<form class="row"><input aria-label="Nama pemain" placeholder="Nama pemain" maxlength="18" autocomplete="off"><button class="add" aria-label="Tambah pemain">+</button></form>
<div class="chips">${names.map((n,i)=>btn(n+' ×','removeName('+i+')','')).join('')}</div>
<div class="left">Pusingan</div><div class="rounds row">${[5,10,15].map(n=>btn(n,'choose('+n+')',rounds===n?'active':'')).join('')}</div>
<p class="error" role="alert"></p>${btn('Mula main →','start()')}</article><small>Tambah sekurang-kurangnya 3 pemain</small>`
 view.querySelector('form').onsubmit=e=>{e.preventDefault();addName()}
}
function error(msg){view.querySelector('.error').textContent=msg}
function addName(){
 const n=view.querySelector('input').value.trim().replace(/\s+/g,' ')
 if(!n||/[<>&]/.test(n))return error('Masukkan nama tanpa simbol < > &.')
 if(names.length>=12)return error('Maksimum 12 pemain.')
 if(names.some(x=>x.toLowerCase()===n.toLowerCase()))return error('Nama dah ada. Cuba nama lain.')
 names.push(n);lobby();view.querySelector('input').focus();return true
}
function removeName(i){names.splice(i,1);lobby()}
function choose(n){rounds=n;view.querySelectorAll('.rounds button').forEach(b=>b.classList.toggle('active',+b.textContent===n))}
function start(){
 if(view.querySelector('input')?.value.trim()&&!addName())return
 if(names.length<3)return error('Perlu sekurang-kurangnya 3 pemain.')
 deck=prompts.slice()
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 r=0;points=names.map(()=>0);next()
}
function page(html){
 tag.textContent='✦  PUSINGAN '+r+' / '+rounds
 view.innerHTML='<article>'+html+'</article>'+btn('Keluar','leave()','')
 window.scrollTo(0,0)
}
function leave(){if(confirm('Tamatkan permainan dan padam mata?'))lobby()}
function next(){r++;voter=0;votes=names.map(()=>0);pass()}
function pass(){
 page(face+'<p>Serahkan telefon kepada</p><h2 class="big">'+names[voter]+'</h2><p>Pastikan kawan lain tak nampak skrin.</p>'+btn('Saya dah sedia →','ballot()'))
}
function ballot(){
 page('<div class="pill">Undi '+(voter+1)+' / '+names.length+'</div><h2>Siapa paling '+deck[r-1]+'?</h2>'+names.map((n,i)=>i===voter?'':btn(n,'cast('+i+')','vote')).join(''))
}
function cast(i){
 votes[i]++;points[i]++;voter++
 if(voter<names.length)pass()
 else page(face+'<h2>Semua dah undi!</h2><p>Tunjukkan skrin kepada semua.</p>'+btn('Buka keputusan','result(false)'))
}
function result(final){
 const scores=final?points:votes,max=Math.max(...scores),winners=names.filter((_,i)=>scores[i]===max)
 const rows=names.map((n,i)=>i).sort((a,b)=>scores[b]-scores[a]).map(i=>'<div class="row score" style="--w:'+100*scores[i]/max+'%"><span>'+names[i]+'</span><b>'+scores[i]+'</b></div>').join('')
 page('<div class="pill">'+(final?'Juara keseluruhan':'Keputusan undian')+'</div><h2 class="big">'+(winners.length>1?'Seri!<br>':'')+winners.join(' & ')+' 🎉</h2><p>'+(final?'Jumlah mata':'Siapa paling '+deck[r-1]+'?')+'</p>'+rows+(final?btn('Main lagi ↻','start()')+btn('Ubah pemain','lobby()','vote'):r===rounds?btn('Lihat juara →','result(true)'):btn('Pusingan seterusnya →','next()')))
}
lobby()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
