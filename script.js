const API_BASE = 'https://noles-api.messages-to-noles.workers.dev';
let sessionToken = null, unlocked = false;
const $ = id => document.getElementById(id);
const gate = $('gate'), compose = $('compose'), password = $('password'), sender = $('sender'), message = $('message'), status = $('status');


// LED board simulator: native 64x32 pixel canvas, scaled by CSS.
const ctx = $('board').getContext('2d');
const tinyChars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/: *-';
const tinyFont = [[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,2,2,2],[7,5,7,5,7],[7,5,7,1,7],
[2,5,7,5,5],[6,5,6,5,6],[7,4,4,4,7],[6,5,5,5,6],[7,4,6,4,7],[7,4,6,4,4],[7,4,5,5,7],[5,5,7,5,5],[7,2,2,2,7],[1,1,1,5,7],[5,5,6,5,5],[4,4,4,4,7],[17,27,21,17,17],[9,13,11,9,9],[7,5,5,5,7],[7,5,7,4,4],[7,5,5,7,1],[6,5,6,5,5],[7,4,7,1,7],[7,2,2,2,2],[5,5,5,5,7],[5,5,5,5,2],[5,5,7,7,5],[5,5,2,5,5],[5,5,2,2,2],[7,1,2,4,7],[1,1,2,4,4],[0,1,0,1,0],[0,0,0,0,0],[2,5,2,0,0],[0,0,7,0,0]];
const bigFont = {
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 a:[0,0,14,1,15,17,15],b:[16,16,22,25,17,17,30],c:[0,0,14,16,16,17,14],d:[1,1,13,19,17,17,15],e:[0,0,14,17,31,16,14],f:[6,9,8,28,8,8,8],g:[0,15,17,17,15,1,14],h:[16,16,22,25,17,17,17],i:[4,0,12,4,4,4,14],j:[2,0,6,2,2,18,12],k:[16,16,18,20,24,20,18],l:[12,4,4,4,4,4,14],m:[0,0,26,21,21,21,21],n:[0,0,22,25,17,17,17],o:[0,0,14,17,17,17,14],p:[0,0,30,17,30,16,16],q:[0,0,15,17,15,1,1],r:[0,0,22,25,16,16,16],s:[0,0,15,16,14,1,30],t:[8,8,28,8,8,9,6],u:[0,0,17,17,17,19,13],v:[0,0,17,17,17,10,4],w:[0,0,17,17,21,21,10],x:[0,0,17,10,4,10,17],y:[0,0,17,17,15,1,14],z:[0,0,31,2,4,8,31],
 '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],'6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,1,14],
 ' ':[0,0,0,0,0,0,0],'!':[4,4,4,4,4,0,4],'¡':[4,0,4,4,4,4,4],'?':[14,17,1,2,4,0,4],'¿':[4,0,4,8,16,17,14],'(':[2,4,8,8,8,4,2],')':[8,4,2,2,2,4,8],'.':[0,0,0,0,0,12,12],',':[0,0,0,0,0,4,8],':':[0,4,4,0,4,4,0],';':[0,4,4,0,4,4,8],'-':[0,0,0,31,0,0,0],'/':[1,2,2,4,8,8,16],"'":[4,4,8,0,0,0,0],'"':[10,10,0,0,0,0,0],'&':[12,18,20,8,21,18,13]
};
const color = {black:'#080908',yellow:'#e9d036',white:'#e5e5e5',green:'#39d54f',blue:'#315be0',cyan:'#39cedb'};
const zone = 'America/Mexico_City';
const clockFormat = new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const dateFormat = new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'numeric',day:'numeric'});
const demo = {sender:'Gib',message:'Arsenal game at 3pm today',translation:'Hoy juega el Arsenal a las 3 de la tarde',date:'12/16'};
let current = {...demo}, start = performance.now(), lastOffset = null, lastClock = '', reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tinyAdvance(c){return c===' '?2:c===':'?2:c==='M'?6:c==='N'?5:4;}
function tinyWidth(text){return Math.max(0,[...text.toUpperCase()].reduce((n,c)=>n+tinyAdvance(c),0)-1);}
function drawTiny(text,x,y,fill){ctx.fillStyle=fill;for(const c of text.toUpperCase()){const i=tinyChars.indexOf(c);const w=c==='M'?5:c==='N'?4:c===':'?1:3;if(i>=0&&c!==' '){for(let r=0;r<5;r++)for(let k=0;k<w;k++)if(tinyFont[i][r]&(1<<(w-1-k)))ctx.fillRect(x+k,y+r,1,1);}x+=tinyAdvance(c);}}
function drawBig(text,x,fill){ctx.fillStyle=fill;for(const c of text){if(x>=64)break;if(x+5>=0){let shape=bigFont[c];if(!shape){const base=c.normalize('NFD')[0];shape=bigFont[base]||bigFont['?'];if(base!==c&&bigFont[base]){shape=[...shape];if(/[ñÑ]/.test(c))shape=[10,21,...shape.slice(2)];else if(/[üÜ]/.test(c))shape=[10,0,...shape.slice(2)];else shape=[2,4,...shape.slice(2)];}}for(let r=0;r<7;r++)for(let k=0;k<5;k++)if(shape[r]&(1<<(4-k)))ctx.fillRect(x+k,9+r*2,1,2);}x+=6;}return x;}
function frame(now,force=false){const time=clockFormat.format(new Date());const combined=current.message+(current.translation?' ('+current.translation+')':'');const width=[...combined].length*6;const cycle=7000+(width+1)*50;const pos=(now-start)%cycle;const x=reduced?1:pos<7000?1:1-Math.floor((pos-7000)/50);if(!force&&x===lastOffset&&time===lastClock)return;lastOffset=x;lastClock=time;ctx.fillStyle=color.black;ctx.fillRect(0,0,64,32);let name=current.sender.toUpperCase().normalize('NFD').replace(/\p{M}/gu,'');while(name&&tinyWidth(name+' ON '+current.date)>64)name=name.slice(0,-1);drawTiny(name+' ON '+current.date,0,1,color.yellow);let end=drawBig(current.message,x,color.white); // derive translation position from complete original, not visible glyphs
if(current.translation)drawBig(' ('+current.translation+')',x+[...current.message].length*6,color.green);ctx.fillStyle=color.blue;ctx.fillRect(0,24,64,1);drawTiny('21*C',1,26,color.cyan);drawTiny(time,64-tinyWidth(time),26,color.white);}
function animate(now){frame(now);requestAnimationFrame(animate);}
function showBoard(data,submitted=false){current={...data};start=performance.now();lastOffset=null;$('board-badge').textContent=submitted?'YOUR MESSAGE':'EXAMPLE';$('board-caption').textContent=submitted?(current.translation?'Submitted message preview · Mexico City time · sample temperature':'Your message preview · translation not connected · sample temperature'):'Example message · Mexico City time · sample temperature';const description=`${current.sender} on ${current.date}: ${current.message}${current.translation?' ('+current.translation+')':''}.`; $('board').setAttribute('aria-label',description);$('board-transcript').textContent=description;frame(start,true);}
showBoard(demo);requestAnimationFrame(animate);
$('replay').addEventListener('click',()=>{start=performance.now();frame(start,true);});
// Shared password and form. Local mode never transmits user messages.
function announce(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
function showCompose(){unlocked=true;gate.hidden=true;compose.hidden=false;password.value='';announce('');sender.focus();}
function lockPage(){unlocked=false;sessionToken=null;compose.hidden=true;gate.hidden=false;$('message-form').reset();$('count').textContent='0/140';password.value='';announce('');showBoard(demo);password.focus();}
async function api(path,body,token){const headers={'Content-Type':'application/json'};if(token)headers.Authorization=`Bearer ${token}`;const response=await fetch(API_BASE.replace(/\/$/,'')+path,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store'});const data=await response.json().catch(()=>({}));if(!response.ok){const err=new Error(data.error||'Something went wrong. Please try again.');err.status=response.status;throw err;}return data;}
$('password-form').addEventListener('submit',async event=>{event.preventDefault();announce('');$('unlock').disabled=true;try{const data=await api('/auth',{password:password.value});if(typeof data.token!=='string'||!data.token)throw new Error('Unable to unlock the page.');sessionToken=data.token;showCompose();}catch(error){announce(error.message||'Could not connect. Please try again.',true);}finally{$('unlock').disabled=false;}});
message.addEventListener('input',()=>{$('count').textContent=`${message.value.length}/140`;});
$('message-form').addEventListener('submit',async event=>{event.preventDefault();if(!unlocked)return;const body={sender:sender.value.trim(),message:message.value.trim().replace(/\s+/g,' ')};if(!body.sender||!body.message||body.sender.length>12||body.message.length>140){announce('Enter your name and a message of up to 140 characters.',true);return;}$('send').disabled=true;$('lock').disabled=true;announce('');try{const data=await api('/messages',body,sessionToken);const saved=data.message;
if(!data.ok || !saved?.translation || !saved.message || !saved.sender || !saved.date)throw new Error('Could not confirm the saved message.');
showBoard(saved,true);
$('board-caption').textContent='Saved for Noles · Mexico City time · sample temperature';
announce('Message saved for Noles.');
message.value='';$('count').textContent='0/140';$('board-title').focus({preventScroll:true});$('board-title').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});}catch(error){
if(error.status===401){unlocked=false;sessionToken=null;compose.hidden=true;gate.hidden=false;showBoard(demo);password.focus();}
announce(error.message||'Could not send the message.',true);}finally{$('send').disabled=false;$('lock').disabled=false;}});
$('lock').addEventListener('click',lockPage);
if(location.protocol==='file:'){$('unlock').disabled=true;announce('Open http://127.0.0.1:8080 in your browser to use the connected site.',true);}
