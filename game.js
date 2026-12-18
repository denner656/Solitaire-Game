const $=s=>document.getElementById(s),board=$('board'),modal=$('modal')
const paths={
cards:'M9 4h11v16H9z M6 6L2 8l4 12 M14.5 9l2 3-2 3-2-3z',
cup:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7 M18 5h4q0 7-5 7 M12 15v5 M7 21h10',
bot:'M4 8h16q1 0 1 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 1-2 M12 8V4 M10 3h4 M8 12v2 M16 12v2 M10 17h4 M1 12v4 M23 12v4',
stats:'M4 20v-8h3v8z M11 20V4h3v16z M18 20V8h3v12z',
gear:'M10 2h4l.6 2.6 2.2 1.3 2.6-.7 2 3.5-1.9 2v2.6l1.9 2-2 3.5-2.6-.7-2.2 1.3L14 22h-4l-.6-2.6-2.2-1.3-2.6.7-2-3.5 1.9-2v-2.6l-1.9-2 2-3.5 2.6.7 2.2-1.3z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
plus:'M5 12h14 M12 5v14',down:'M6 9l6 6 6-6',undo:'M9 5l-6 6 6 6 M3 11h11q7 0 7 8',hint:'M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9z M10 21h4',restart:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 .5-1 2 M12 17v.1',close:'M6 6l12 12 M18 6L6 18',check:'M4 12l6 6L21 6'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const btn=(i,label,fn,desc='',cl='option')=>'<button class="'+cl+'" onclick="'+fn+'">'+icon(i)+'<span>'+label+(desc?'<small>'+desc+'</small>':'')+'</span></button>'
const modes=['Klondike','Klondike','FreeCell','Golf','TriPeaks','Pyramid'],sub=['Draw 1','Draw 3','4 cells','Classic','Three peaks','Pairs to 13']
const rules=['Build each suit from ace to king in the four top slots. Stack cards in descending order, alternating red and black. Only kings fill empty columns. Tap the deck to draw or recycle.','', 'Build each suit from ace to king. Stack down in alternating colors. Park one card in each open cell at the top left. Any card can fill a column. Moving a sequence requires enough free cells or empty columns to move it one card at a time.', 'Clear all seven columns. Tap an exposed card one rank above or below the waste. Aces and kings connect. Draw when stuck. You get one pass through the deck.', 'Clear the three peaks by tapping exposed cards one rank above or below the waste. Aces and kings connect. A card opens when both cards beneath it are gone. Draw when stuck.','Clear the pyramid. Tap two open cards totaling 13, or tap a king alone. Aces count as 1, jacks as 11 and queens as 12. Use the top waste card too. Draw from the deck and recycle twice.']
const bots=['Pip','Clover','Nova'],levels=['Easy · plays the first match every 6 seconds','Medium · looks one move ahead every 4 seconds','Hard · looks four moves ahead every 2 seconds']
const challenges=[['Daily deal','Clear today’s TriPeaks layout',4],['Royal rush','Move 10 cards to foundations in 3 minutes',0],['Perfect pairs','Clear 14 pyramid cards without hints',5],['Fairway sprint','Clear 20 Golf cards in 35 moves',3]]
const suits='♠♥♣♦',rank=c=>c%13+1,suit=c=>Math.floor(c/13),name=c=>['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][c%13]+suits[suit(c)],lastCard=a=>a.at(-1),keys=o=>Object.keys(o),copy=structuredClone
const today=()=>{let d=new Date;return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function deal(m,seed){
 let a=Array.from({length:52},(_,i)=>i),p={},hidden={}
 for(let i=51;i;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=Math.floor(seed/4294967296*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 if(m<3)for(let i=0;i<4;i++){p['f'+i]=[];if(m===2)p['c'+i]=[]}
 for(let i=0;i<(m===2?8:m>=4?28:7);i++){p['t'+i]=a.splice(0,m<2?i+1:m===2?i<4?7:6:m===3?5:1);hidden['t'+i]=m<2?i:0}
 p.w=m===3||m===4?[a.pop()]:[];p.s=a
 return {p,hidden,passes:0}
}
function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
let g=read('velvet1',null),stats=read('record',{}),theme=read('cloth',''),sel=null,hist=[],drag=null,timer,stamp=Date.now()
function save(){try{localStorage.setItem('velvet1',JSON.stringify(g));localStorage.setItem('record',JSON.stringify(stats));localStorage.setItem('cloth',JSON.stringify(theme))}catch{}}
function dailyDeal(day){
 const blockers=Array.from({length:28},(_,i)=>{
 let [x,y]=coords(4,i)
 return Array.from({length:28},(_,j)=>j).filter(j=>{let [a,b]=coords(4,j);return b===y+1&&Math.abs(a-x)===.5})
 })
 for(let attempt=0;;attempt++){
 let original=deal(4,day+attempt*7919),p=original.p,open=Array(28).fill(true),r=rank(p.w[0]),stock=p.s.length,n=28
 while(n){
 let i=open.findIndex((v,j)=>v&&blockers[j].every(l=>!open[l])&&[1,12].includes(Math.abs(rank(p['t'+j][0])-r)))
 if(i>=0){open[i]=false;r=rank(p['t'+i][0]);n--}
 else if(stock)r=rank(p.s[--stock])
 else break
 }
 if(!n)return original
 }
}
function start(m=0,ch=-1,bot=-1,seed=ch===0?today():Math.random()*4294967296>>>0){
 modal.close();g={m,ch,bot,seed,b:ch===0?dailyDeal(seed):deal(m,seed),opp:bot>=0?deal(3,seed):null,ms:0,moves:0,started:false,done:false};hist=[];sel=null;stamp=Date.now();$('toast').textContent='';render();save()
}
function popup(title,html){modal.innerHTML='<button class=gear aria-label="Close" onclick="modal.close()">'+icon('close')+'</button><h2>'+title+'</h2>'+html;if(!modal.open)modal.showModal()}
function ask(m,ch=-1,bot=-1,replay=false){
 if(!g.started||g.done)return start(m,ch,bot,replay?g.seed:undefined)
 popup(replay?'Restart deal?':'Start a new game?','<p>This replaces your current game.</p>'+btn('check',replay?'Restart':'Start '+modes[m],'start('+[m,ch,bot]+(replay?',g.seed':'')+')','','gold')+btn('close','Keep playing','modal.close()'))
}
function menu(){popup('Game modes',modes.map((v,i)=>btn('cards',v,'ask('+i+')',sub[i])).join(''))}
function daily(){popup('Challenges',challenges.map(([n,d,m],i)=>btn(stats['ch'+i]&&(i||stats.ch0===today())?'check':'cup',n,'ask('+m+','+i+')',d)).join(''))}
function race(){popup('Bot race','<p>Race on the same Golf deal. Clear the board first or remove more cards if both players get stuck. The clock starts with your first move. Undo and hints are off.</p>'+bots.map((n,i)=>btn('bot',n,'ask(3,-1,'+i+')',levels[i])).join(''))}
function records(){popup('Your stats',modes.map((v,i)=>'<p>'+v+(i<2?' · '+sub[i]:'')+' &nbsp; '+(stats[i]||0)+' wins'+(stats['t'+i]?' · Best '+clock(stats['t'+i]):'')+'</p>').join('')+'<hr><p>Challenges won &nbsp; '+(stats.challenges||0)+'</p><p>Bot races won &nbsp; '+(stats.races||0)+'</p>')}
function settings(){popup('Table color',['','plum','night'].map((v,i)=>btn(theme===v?'check':'cards',['Jade','Rose','Midnight'][i],"setTheme('"+v+"')")).join('')+'<p>Games and stats save on this device.</p>')}
function setTheme(t){theme=t;render();save();settings()}
function help(){popup(modes[g.m]+' · '+sub[g.m],'<p>'+rules[g.m===1?0:g.m]+'</p>'+(g.m<3?'<p>Tap a card to select it, then its destination. Tap the selected card again for an automatic move, or drag it into place.</p>':'')+(g.bot>=0?'<p>'+levels[g.bot]+'. Clear more cards than your opponent.</p>':'')+btn('check','Got it','modal.close()','','gold'))}
$('nav').innerHTML=[['cards','Game modes','menu()'],['cup','Challenges','daily()'],['bot','Bot race','race()'],['stats','Stats','records()']].map(x=>btn(...x,'','')).join('')
$('settings').innerHTML=icon('gear');$('settings').onclick=settings;$('title').onclick=menu;$('fresh').innerHTML=icon('plus')+'New game';$('fresh').onclick=()=>ask(g.m,g.ch,g.bot)
function note(t){clearTimeout(timer);$('toast').textContent=t;timer=setTimeout(()=>$('toast').textContent='',2500)}
function coords(m,i){
 let row=0;for(let n of m===4?[3,6,9,10]:[1,2,3,4,5,6,7]){if(i<n)return [m===4?row===3?i:Math.floor(i/(row+1))*3+i%(row+1)+(3-row)/2:i+(6-row)/2,row];i-=n;row++}
}
function openCard(k,b=g.b){
 if(g.m<4||k[0]!=='t')return true
 let [x,y]=coords(g.m,+k.slice(1))
 return !keys(b.p).some(l=>{if(!l.startsWith('t')||!b.p[l].length)return false;let [a,d]=coords(g.m,+l.slice(1));return d===y+1&&Math.abs(a-x)===.5})
}
function valid(k,i,l){
 let {p,hidden}=g.b,a=p[k],b=p[l],c=a[i],d=lastCard(b),n=a.length-i
 if(k===l||c==null||i<(hidden[k]||0)||k==='s'||l==='s'||l==='w'||(k[0]!=='t'&&n!==1))return false
 if(l[0]==='f')return n===1&&suit(c)===+l[1]&&rank(c)===b.length+1
 if(l[0]==='c')return !b.length&&n===1
 if(g.m===2){
 let free=keys(p).filter(x=>x[0]==='c'&&!p[x].length).length,empty=keys(p).filter(x=>x[0]==='t'&&!p[x].length&&x!==l).length
 if(n>(free+1)*2**empty)return false
 for(let j=i+1;j<a.length;j++)if(!stack(a[j],a[j-1]))return false
 }
 return d==null?g.m===2||rank(c)===13:stack(c,d)
}
function stack(c,d){return rank(c)+1===rank(d)&&suit(c)%2!==suit(d)%2}
function targets(k,i){return keys(g.b.p).filter(l=>valid(k,i,l)).sort((a,b)=>'ftc'.indexOf(a[0])-'ftc'.indexOf(b[0]))}
function match(b){return keys(b.p).filter(k=>k[0]==='t'&&b.p[k].length&&openCard(k,b)&&[1,12].includes(Math.abs(rank(lastCard(b.p[k]))-rank(lastCard(b.p.w)))))}
function left(b){return keys(b.p).reduce((n,k)=>n+(k[0]==='t'?b.p[k].length:0),0)}
function progress(){return g.m<3?[0,1,2,3].reduce((s,i)=>s+g.b.p['f'+i].length,0):(g.m===3?35:28)-left(g.b)}
function canDraw(){let {p,passes}=g.b;return p.s.length||p.w.length&&(g.m<2||g.m===5&&passes<2)}
function pairs(){let p=g.b.p,a=keys(p).filter(k=>k!=='s'&&p[k].length&&openCard(k));for(let k of a){if(rank(lastCard(p[k]))===13)return [k];for(let l of a)if(l!==k&&rank(lastCard(p[k]))+rank(lastCard(p[l]))===13)return [k,l]}return []}
function act(fn){
 if(g.bot<0){hist.push(copy(g.b));if(hist.length>150)hist.shift()}
 if(!g.started)stamp=Date.now()
 g.started=true;fn();g.moves++;sel=null;render();check();save()
}
function play(k,i,drop=false){
 if(g.done)return result()
 let {p,hidden}=g.b,a=p[k],c=lastCard(a)
 if(k==='s'&&!drop){if(!canDraw())return note('No draws left');return act(()=>{if(!a.length){p.s=p.w.reverse();p.w=[];g.b.passes++}else for(let j=0;j<(g.m===1?3:1)&&a.length;j++)p.w.push(a.pop())})}
 if(g.m===3||g.m===4){if(match(g.b).includes(k))act(()=>p.w.push(a.pop()));else note('Play one rank higher or lower');return}
 if(g.m===5){
 if(sel&&!openCard(sel.k)){sel=null;return}if(!openCard(k)||c==null||k==='s')return
 if(rank(c)===13)return act(()=>a.pop())
 if(sel&&sel.k!==k&&rank(lastCard(p[sel.k]))+rank(c)===13)return act(()=>{a.pop();p[sel.k].pop()})
 sel=sel?.k===k?null:{k,i};render();return
 }
 if(sel){
 let {k:x,i:j}=sel,l=k
 if(x===k&&j===i&&!drop)l=targets(x,j)[0]
 if(l&&valid(x,j,l))return act(()=>{p[l].push(...p[x].splice(j));if(hidden[x]&&p[x].length===hidden[x])hidden[x]--})
 if(x===k&&i===j||drop){sel=null;render();return}
 }
 sel=(k[0]==='t'||i===a.length-1)&&a[i]!=null&&i>=(hidden[k]||0)?{k,i}:null;render()
}
function undo(){if(hist.length&&!g.done){g.b=hist.pop();sel=null;g.moves++;render();check();save()}}
function hint(){
 sel=null;render();let p=g.b.p,list=[]
 if(g.m===5)list=pairs()
 else if(g.m>=3)list=match(g.b).slice(0,1)
 else{
 let best=-1
 for(let k of keys(p))if(k!=='s'&&k[0]!=='f')for(let i=g.b.hidden[k]||0;i<p[k].length;i++)for(let l of targets(k,i)){
 let score=l[0]==='f'?6:l[0]==='c'?0:i===0&&!p[l].length&&k[0]==='t'? -1:k==='w'||i&&i===g.b.hidden[k]?5:i===0?3:1
 if(score>best){best=score;list=[k,l];sel={k,i}}
 }
 if(best<=1&&canDraw()){sel=null;list=[]}
 }
 if(!list.length&&canDraw())list=['s']
 if(!list.length)return note('No move found. Try undo or restart.')
 for(let k of list){let el=board.querySelector('[data-k="'+k+'"]');(sel?.k===k?el.querySelector('[data-i="'+sel.i+'"]'):el.lastElementChild).classList.add('hint')}
 if(sel)note('Move '+name(p[sel.k][sel.i])+' to the highlighted pile')
}
function stuck(b){return !b.p.s.length&&!match(b).length}
function outlook(b,k,d){
 let a=copy(b);a.p.w.push(a.p[k].pop())
 return d?1+Math.max(0,...match(a).map(l=>outlook(a,l,d-1))):1
}
function botPlay(){
 let b=g.opp,p=b.p,choices=match(b),depth=[0,1,4][g.bot]
 if(choices.length){let best=choices.sort((a,c)=>outlook(b,c,depth)-outlook(b,a,depth))[0];p.w.push(p[best].pop())}
 else if(p.s.length)p.w.push(p.s.pop())
}
function check(){
 if(g.done)return
 let n=progress()
 if(g.bot>=0){
 let a=left(g.b),b=left(g.opp)
 if(!a||!b||stuck(g.b)&&stuck(g.opp)||stuck(g.b)&&a>b||stuck(g.opp)&&b>a)finish(a===b?'Draw':a<b?'Race won':'Race lost')
 return
 }
 if(g.ch===1&&g.ms>=180000)return finish('Time’s up')
 if(g.ch===1&&n>=10||g.ch===2&&n>=14||g.ch===3&&n>=20||g.ch===0&&n===28)return finish('Challenge won')
 if(g.ch===3&&g.moves>=35)return finish('Move limit reached')
 if(n===(g.m<3?52:g.m===3?35:28))return finish('You won!')
 if(g.m>=3&&!canDraw()&&!(g.m===5?pairs():match(g.b)).length)note('No moves left. Undo or restart to try again.')
}
function finish(msg){
 g.done=msg
 if(msg==='You won!'){stats[g.m]=(stats[g.m]||0)+1;let k='t'+g.m;stats[k]=Math.min(stats[k]||Infinity,g.ms)}
 if(msg==='Challenge won'){stats.challenges=(stats.challenges||0)+1;stats['ch'+g.ch]=g.seed}
 if(msg==='Race won')stats.races=(stats.races||0)+1
 save();render();result()
}
function result(){popup(g.done,'<p>'+modes[g.m]+' · '+clock(g.ms)+' · '+g.moves+' moves</p>'+(g.bot>=0?'<p>You cleared '+progress()+' cards. '+bots[g.bot]+' cleared '+(35-left(g.opp))+'.</p>':'')+btn('restart',g.ch===0?'Replay daily deal':'Play again','ask(g.m,g.ch,g.bot)','','gold')+btn('cards','Game modes','menu()'))}
function clock(ms){let t=Math.floor(ms/1000);return [Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':')}
function meters(){
 $('time').textContent=clock(g.ms);$('moves').textContent=g.moves
 $('status').textContent=g.done|| (g.bot>=0?'You  '+progress()+'/35   ·   '+bots[g.bot]+'  '+(35-left(g.opp))+'/35'+(stuck(g.b)?' · Out of moves':stuck(g.opp)?' · Bot stuck':''):g.ch>=0?challenges[g.ch][0]+' · '+progress()+'/'+[28,10,14,20][g.ch]+['',' · '+clock(180000-g.ms)+' left',' · No hints',' · '+(35-g.moves)+' moves left'][g.ch]:g.m===5?'Recycles left · '+(2-g.b.passes):'')
}
setInterval(()=>{
 let now=Date.now(),dt=now-stamp;stamp=now
 if(!g.started||g.done||modal.open||document.hidden)return
 let speed=[6000,4000,2000][g.bot],old=g.ms;g.ms+=Math.min(1000,dt)
 if(g.bot>=0&&Math.floor(old/speed)!==Math.floor(g.ms/speed))botPlay()
 if(g.ch===1||g.bot>=0)check()
 if(Math.floor(old/1000)!==Math.floor(g.ms/1000)){meters();save()}
},250)
function face(c){
 let s=suits[suit(c)],label='<b>'+name(c).slice(0,-1)+'<i>'+s+'</i></b>'
 return label+(rank(c)>10?'<img draggable=false src="court'+rank(c)+'.svg">':'<strong>'+s+'</strong>')+label
}
function render(){
 document.body.className=theme+(g.m===2?' free':'')
 $('title').innerHTML=modes[g.m]+icon('down')+'<small>'+sub[g.m]+'</small>'
 meters()
 $('actions').innerHTML=(g.bot<0?'<button onclick="undo()" '+(!hist.length||g.done?'disabled':'')+'>'+icon('undo')+'Undo</button>'+(g.ch!==2&&!g.done?btn('hint','Hint','hint()','',''):''):'')+btn('restart','Restart','ask(g.m,g.ch,g.bot,true)','','')+btn('help','Rules','help()','','')
 let {m,b:{p,hidden}}=g,html='',mobile=innerWidth<=800
 function pile(k,style=''){
 let a=p[k],isT=k[0]==='t',fan=isT&&m<4,offset=0
 let content='<div class=slot>'+(k[0]==='f'?suits[k[1]]:k==='s'&&canDraw()?icon('restart'):k[0]==='c'?'A'.replace('A','◇'):'')+'</div>'
 let spread=k==='w'&&m===1?3:1;let gap=mobile?.43:.325
 for(let j=fan?0:Math.max(0,a.length-spread);j<a.length;j++){
 let c=a[j],back=k==='s'||j<hidden[k]||m===4&&!openCard(k)
 content+='<div class="card '+(back?'back':suit(c)%2?'red':'')+(sel?.k===k&&sel.i===j?' selected':'')+'" data-i="'+j+'" style="left:calc(var(--w)*'+(spread===3?(j-Math.max(0,a.length-3))*.38:0)+');top:calc(var(--w)*'+offset+')" aria-label="'+(back?'Face down':name(c))+'">'+(back?'':face(c))+(k==='s'?'<span class=count>'+a.length+'</span>':'')+'</div>'
 if(fan&&j<a.length-1)offset+=back?(mobile?.275:.205):gap
 }
 html+='<div class=pile data-k="'+k+'" style="'+style+';height:calc(var(--h) + var(--w)*'+offset+')">'+content+'</div>'
 }
 if(m===2)for(let i=0;i<4;i++)pile('c'+i)
 else {pile('s');pile('w')}
 if(m<3)for(let i=0;i<4;i++)pile('f'+i,i===0?'grid-column:'+(m===2?5:4):'')
 board.style.height=''
 if(m<4)for(let i=0;i<(m===2?8:7);i++)pile('t'+i,i===0?'grid-column:1':'')
 else{
 let scale=m===4?.705:1,step=mobile?1.077:1.18
 html+='<div style="grid-column:1/-1;position:relative;height:calc(var(--w)*'+(m===4?2.65:4.95)+')">'
 for(let i=0;i<28;i++)if(p['t'+i].length){
 let [x,y]=coords(m,i)
 pile('t'+i,'position:absolute;--w:calc('+(scale*100/(7+6*(step-1)))+'%);width:'+(scale*100/(7+6*(step-1)))+'%;height:auto;left:'+x*(100-scale*100/(7+6*(step-1)))/(m===4?9:6)+'%;top:'+y*(m===4?20:11.7)+'%')
 }
 html+='</div>'
 }
 board.innerHTML=html
 if(m>=4){
 let w=board.firstChild.offsetWidth*(m===4?.705:1)
 board.querySelectorAll('[data-k^=t]').forEach(el=>{el.style.setProperty('--w',w+'px');el.style.setProperty('--h',w*1.41+'px')})
 }
}
function locate(e){let a=e?.closest('.pile');return a&&{k:a.dataset.k,i:+(e.closest('.card')?.dataset.i??-1)}}
board.onpointerdown=e=>{
 if(e.button)return
 let a=locate(e.target);if(!a)return
 let el=e.target.closest('.card')
 if(a.k==='w'&&a.i>=0&&a.i<g.b.p.w.length-1)return;drag={...a,x:e.clientX,y:e.clientY,el:el&&!el.classList.contains('back')&&g.m!==3&&g.m!==4?el:null}
}
window.onpointermove=e=>{
 let d=drag;if(!d?.el||Math.hypot(e.clientX-d.x,e.clientY-d.y)<7&&!d.ghost)return
 if(!d.ghost){
 let r=d.el.getBoundingClientRect(),ghost=d.ghost=document.createElement('div');ghost.className='ghost';document.body.append(ghost);ghost.style.left=r.left+'px';ghost.style.top=r.top+'px';ghost.style.width=r.width+'px'
 for(let el=d.el;el;el=el.nextElementSibling){let c=el.cloneNode(true);c.style.top=el.getBoundingClientRect().top-r.top+'px';ghost.append(c)}
 }
 d.ghost.style.transform='translate('+(e.clientX-d.x)+'px,'+(e.clientY-d.y)+'px)'
}
window.onpointercancel=()=>{drag?.ghost?.remove();drag=null}
window.onpointerup=e=>{
 let d=drag;if(!d)return
 let a=locate(document.elementFromPoint(e.clientX,e.clientY));window.onpointercancel()
 if(!a)return
 if(d.ghost&&a.k!==d.k){sel={k:d.k,i:d.i};play(a.k,a.i,true)}
 else if(a.k===d.k)play(d.k,d.i)
}
window.onresize=()=>{if(g.m>=4)render()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
if(g)render();else start()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
