const http=require('node:http'),fs=require('node:fs'),{randomInt,randomUUID}=require('node:crypto')
const rooms=new Map()
const questions=fs.readFileSync(__dirname+'/soalan.txt','utf8').trim().split('\n')
const clean=s=>typeof s==='string'?s.trim().replace(/\s+/g,' ').slice(0,22):''
function check(ok,msg='Permintaan tak sah'){if(!ok)throw Error(msg)}
function begin(b){
 b.stage='vote';b.round++;b.votes=new Map()
}
function reveal(b){
 b.stage='result';b.counts=b.names.map(()=>0)
 for(const i of b.votes.values()){b.counts[i]++;b.total[i]++}
}
function action({op,code,token,names,nick,limit,round,index,stage}){
 if(op==='create'){
  check(rooms.size<500,'Pelayan penuh')
  check(Array.isArray(names)&&names.length>=3&&names.length<=24&&[5,10,15].includes(limit))
  names=names.map(clean)
  check(names.every(Boolean)&&new Set(names.map(n=>n.toLowerCase())).size===names.length,'Nama calon mesti unik')
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
  token=randomUUID()
  let deck=questions.slice()
  for(let i=deck.length-1;i;i--){let j=randomInt(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
  rooms.set(code,{names,host:token,round:0,limit,stage:'wait',deck,players:new Map(),votes:new Map(),total:names.map(()=>0)})
 }
 const b=rooms.get(code)
 check(b,'Bilik tak dijumpai. Semak kod bilik.')
 if(op==='join'){
  nick=clean(nick)
  check(b.stage==='wait','Permainan dah bermula')
  check(nick&&b.players.size<60,'Nama diperlukan atau bilik penuh')
  check(![...b.players.values()].some(n=>n.toLowerCase()===nick.toLowerCase()),'Nama pemain dah digunakan')
  token=randomUUID();b.players.set(token,nick)
 }
 const host=b.host===token
 check(host||b.players.has(token),'Sesi tamat')
 if(host)b.last=Date.now()
 if(op==='vote'){
  check(!host&&round===b.round&&b.stage==='vote'&&!b.votes.has(token)&&Number.isInteger(index)&&b.names[index],'Undian ditutup atau sudah diterima')
  b.votes.set(token,index)
  if(b.votes.size===b.players.size)reveal(b)
 }
 if(op==='advance'){
  check(host&&round===b.round&&stage===b.stage,'Skrin sudah berubah')
  if(stage==='wait'){check(b.players.size,'Tunggu pemain masuk dulu');begin(b)}
  else if(stage==='vote'){check(b.votes.size,'Belum ada undi');reveal(b)}
  else if(stage==='result'){if(round===b.limit)b.stage='end';else begin(b)}
  else if(stage==='end'){b.round=0;b.total.fill(0);b.stage='wait';b.votes.clear();b.deck=b.deck.slice(b.limit).concat(b.deck.slice(0,b.limit))}
 }
 if(op==='close'&&host){rooms.delete(code);return {}}
 return {code,token,host,names:b.names,players:host?[...b.players.values()]:undefined,nick:b.players.get(token),size:b.players.size,stage:b.stage,round:b.round,limit:b.limit,question:b.deck[b.round-1],received:b.votes.size,voted:b.votes.has(token),scores:b.stage==='result'?b.counts:b.stage==='end'?b.total:undefined}
}
setInterval(()=>{for(const [c,b] of rooms)if(Date.now()-b.last>7200000)rooms.delete(c)},60000).unref()
const mime={'index.html':'text/html; charset=utf-8','game.js':'text/javascript','sw.js':'text/javascript','manifest.webmanifest':'application/manifest+json','icon.svg':'image/svg+xml','512.png':'image/png','192.png':'image/png'}
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 const path=req.url.split('?')[0].slice(1)||'index.html'
 if(Object.hasOwn(mime,path)){res.setHeader('Content-Type',mime[path]);return res.end(fs.readFileSync(__dirname+'/'+path))}
 if(path!=='api'||req.method!=='POST'||req.headers['content-type']!=='application/json'){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','application/json')
 try{
  let body='';req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;check(body.length<8192)}
  const out=action(JSON.parse(body))
  if(out.host)out.url=process.env.PUBLIC_URL||('http://'+(Object.values(require('os').networkInterfaces()).flat().find(i=>!i.internal&&i.family==='IPv4')?.address||'localhost')+':'+port)
  res.end(JSON.stringify(out))
 }catch(e){res.end(JSON.stringify({error:e.message}))}
}).listen(Number(process.env.PORT)||19329,'0.0.0.0')
const port=Number(process.env.PORT)||19329
