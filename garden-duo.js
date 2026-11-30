/* Original resource defense and cooperative platform adventures. */
(()=>{'use strict';
const prior={open:window.openMini,start:window.startArcade,finish:window.finishArcade,pause:window.arcadePause,close:window.closeModal,help:window.guideHelp,text:window.arcadeText};
const meta={instalments:{title:'預算守護花園',genre:'植物防守・三波帳單',lead:'阿媽攤開五筆月供。將下個月變成一座花園：資源有限，你會先種生產、守護，定係緩衝？',goal:'揀植物，再撳草地種低。守住三波帳單。',bridge:'植物代表預留同安排，唔會幫阿俊免除欠款。下一步，將五筆月供同到期日放埋一齊睇。'},pause:{title:'冰火同行',genre:'雙角色合作・三座森林機關',lead:'阿凱話，阿俊成日一個念頭就撳付款。呢次，行動同規劃要一齊到終點，先開到下一道門。',goal:'收齊各自嘅精靈，壓板接力、拉桿配電、升降台探索，推箱墊腳、滾石壓掣，兩個角色一齊到門口。',bridge:'行動同規劃需要合作：想要一樣嘢，可以先睇需要、預算同時間。返到阿俊付款前嗰一刻，再作選擇。'}};
const difficulties={
 relaxed:{label:'輕鬆',speed:.85,lives:8,energy:200,enemy:1,duo:[240,270,300],garden:[100,110,125]},
 standard:{label:'標準',speed:1,lives:4,energy:175,enemy:1.16,duo:[150,180,210],garden:[75,85,95]},
 hard:{label:'挑戰',speed:1,lives:3,energy:150,enemy:1.4,duo:[110,140,160],garden:[65,75,85]}
};
const icon=name=>`<svg class="game-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="../assets/game-icons.svg#${name}"></use></svg>`;
let g=null,raf=0,events=null,stamp=0,acc=0,canvasObserver;
const $=id=>document.getElementById(id),isNew=k=>!!meta[k],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
let removeOrientationGate;
function stop(){if(g?.key==='pause'&&arcadeForest())window.PFAPAudio?.stopEffects();canvasObserver?.disconnect();canvasObserver=null;removeOrientationGate?.();removeOrientationGate=null;document.body.classList.remove('forest-active','forest-help');window.moneyJourneyMusic?.(null);cancelAnimationFrame(raf);events?.abort();events=null;g=null;stamp=0;acc=0;}
function say(message){if(!g)return;g.message=message;g.messageLife=4;const node=$('journey-feedback');if(node)node.textContent=message;}
function on(target,type,fn,options={}){target.addEventListener(type,fn,{...options,signal:events.signal});}
const forestCue=(cue,legacy)=>g?.key==='pause'&&arcadeForest()?window.PFAPAudio?.play(cue):window.moneyJourneySound?.(legacy);
function overlay(title,body,button,action){window.moneyJourneyMusic?.(g.key,true);if(g.phase==='between')forestCue('stage_clear','success');$('journey-overlay').hidden=false;$('journey-overlay').innerHTML=`<div><span class="journey-eyebrow">${g.key==='instalments'?'預留・應對・再安排':'行動・規劃・一齊到終點'}</span><h3>${title}</h3><p>${body}</p><button class="btn" id="journey-next">${button}</button></div>`;$('journey-next').onclick=action;$('journey-next').focus({preventScroll:true});}
function savedNames(){try{return ForestRules.playerNames(JSON.parse(localStorage.getItem('forest-player-names-v1')||'[]'))}catch{return ForestRules.playerNames([])}}
const safeName=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function avatar(type){return '<svg class="duo-avatar" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="duo-shade-'+type+'" x2="0" y2="1"><stop stop-color="'+(type?'#bdf9f4':'#ffe7a0')+'"/><stop offset="1" stop-color="'+(type?'#4fa9c7':'#ea8c46')+'"/></linearGradient></defs><ellipse cx="32" cy="57" rx="19" ry="4" fill="'+(type?'#3d859a44':'#9e693e44')+'"/><path d="'+(type?'M32 5C25 18 13 27 13 39a19 19 0 0038 0C51 27 39 18 32 5':'M34 4C33 21 15 23 13 39a19 19 0 0038 0c0-10-7-19-11-22l-3 12z')+'" fill="url(#duo-shade-'+type+')" stroke="'+(type?'#397a8e':'#a36b3e')+'" stroke-width="2.5"/><ellipse cx="24" cy="37" rx="3" ry="4" fill="#294a44"/><ellipse cx="40" cy="37" rx="3" ry="4" fill="#294a44"/><circle cx="25" cy="36" r="1" fill="white"/><circle cx="41" cy="36" r="1" fill="white"/><path d="M27 46q5 5 10 0" fill="none" stroke="#496d57" stroke-width="2" stroke-linecap="round"/><path d="M20 24q0-7 6-10" stroke="#fff9da" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="21" cy="44" r="3" fill="'+(type?'#8ee0df':'#f6b38c')+'"/><circle cx="43" cy="44" r="3" fill="'+(type?'#8ee0df':'#f6b38c')+'"/></svg>'}
function removeOverlay(){window.moneyJourneyMusic?.(g.key,false);const o=$('journey-overlay');if(o)o.hidden=true;g.canvas.focus({preventScroll:true});}
window.openMini=function(key){stop();prior.open(key);if(!isNew(key))return;const v=meta[key];modal(v.title,`<div class="kicker">${new URLSearchParams(location.search).has('arcade')?v.genre:'帳單疑點 ／ '+v.genre}</div><h2>${v.title}</h2>${new URLSearchParams(location.search).has('arcade')?'':'<p>'+v.lead+'</p>'}<div class="operation"><strong>先記住一件事</strong>${v.goal}</div><p>${key==='instalments'?'第一波先學種植，之後先加入更密嘅帳單。':'火靈用 A／D／W，水靈用方向鍵；E 操作附近同色機關。亦可揀一人切換。'}每關設倒數同重試。互相留意路線，再決定用唔用儲備。</p><div class="journey-options">${key==='pause'&&arcadeForest()?'<label>神殿 <select id="forest-stage">'+ForestRules.temples.map(([id],i)=>'<option value="'+(i+1)+'" '+(i>=forestUnlocked()?'disabled':'')+'>'+['重量','運動','光線'][Math.floor(i/3)]+' '+(i%3+1)+'</option>').join('')+'</select></label>':''}${key==="pause"?"":"<label>難度 <select id=\"journey-difficulty\"><option value=\"relaxed\">輕鬆・多啲時間</option><option value=\"standard\" selected>標準・限時挑戰</option><option value=\"hard\">挑戰・更密更快</option></select></label>"}${key==='pause'?'<label>玩法 <select id="journey-mode"><option value="coop">同機雙人</option><option value="solo">一人切換</option></select></label>':''}</div>${key==='pause'?'<fieldset class="duo-name-setup"><legend>同你嘅拍檔改個名</legend>'+[0,1].map(i=>'<label>'+avatar(i)+'<span>'+(i?'冰仔・規劃':'火仔・行動')+'<input id="duo-name-'+i+'" maxlength="32" autocomplete="off" value="'+safeName(savedNames()[i])+'" aria-label="'+(i?'冰角色名稱':'火角色名稱')+'"></span></label>').join('')+'<small>最多 16 個字，只儲存喺呢部機。</small></fieldset>':''}<div class="actions"><button class="btn" onclick="window.startArcade('${key}')">進入${key==='instalments'?'花園':'森林'}</button>${key==='pause'&&arcadeForest()&&window.PFAPAudio?'<span data-pfap-audio-slot></span>':''}<button class="btn secondary" onclick="window.arcadeText('${key}')">用文字版調查</button></div>`);window.PFAPAudio?.mountControls();};
window.startArcade=function(key){if(!isNew(key)){stop();return prior.start(key)}const chosenStage=Number($('forest-stage')?.value)||1;const difficulty=$('journey-difficulty')?.value||'standard',cfg=difficulties[difficulty]||difficulties.standard,speed=cfg.speed,mode=$('journey-mode')?.value||'coop',chosenNames=ForestRules.playerNames([$('duo-name-0')?.value??savedNames()[0],$('duo-name-1')?.value??savedNames()[1]]);if(key==='pause')try{localStorage.setItem('forest-player-names-v1',JSON.stringify(chosenNames))}catch{}stop();prior.open(key);const v=meta[key];
modal(v.title,`<div class="journey-top"><div><div class="kicker">${v.genre}</div><h2>${v.title}</h2></div><div class="journey-actions"><button class="btn secondary" id="journey-pause" onclick="window.arcadePause()">暫停</button><button class="btn secondary" id="journey-sound">聲音</button><button class="btn secondary" id="journey-full">全螢幕 ↗</button><button class="textbtn" id="journey-exit" onclick="window.finishArcade()">結束</button></div></div><div class="journey-hud"><strong id="journey-state"></strong><span id="journey-resources"></span><span id="journey-time"></span></div><p id="journey-feedback" role="status">${v.goal}</p>${key==='instalments'?'<div class="plant-palette" role="group" aria-label="揀一種植物"><button data-plant="sun" class="selected"><span><svg class="game-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="../assets/game-icons.svg#sun"></use></svg> 儲備花</span><small>50 點・每 5 秒生產 25</small></button><button data-plant="pea"><span><svg class="game-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="../assets/game-icons.svg#pea"></use></svg> 記帳苗</span><small>75 點・對付同一路帳單</small></button><button data-plant="wall"><span><svg class="game-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="../assets/game-icons.svg#shield"></use></svg> 緩衝牆</span><small>50 點・畀你多啲安排時間</small></button><button data-plant="frost"><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#frost"></use></svg> 冷靜苗</span><small>100 點・減慢同路敵人</small></button><button data-plant="twin"><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#twin"></use></svg> 雙發苗</span><small>150 點・快速連射</small></button><button data-plant="bloom"><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#bloom"></use></svg> 應急花</span><small>125 點・延時炸附近三路</small></button><button data-plant="shovel"><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#shovel"></use></svg> 移走植物</span><small>唔退點數・重新部署</small></button></div>':'<div class="duo-palette"><button id="duo-fire" class="selected" onclick="window.journeySwitch(0)">火仔・行動 <small>Q 換角色</small></button><button id="duo-ice" onclick="window.journeySwitch(1)">冰仔・規劃 <small>一齊先過關</small></button></div>'}<div class="journey-stage"><canvas id="journey-canvas" tabindex="0" aria-label="${key==='instalments'?'方向鍵揀草地，Enter種植；數字1至6揀植物':'方向鍵移動，空白鍵跳，Q換角色；雙人用WAD及方向鍵'}"></canvas><div id="journey-overlay" hidden></div></div>${key==='pause'?'<div class="duo-controls" aria-label="觸控操作"><button data-hold="left" aria-label="向左行">◀</button><button data-hold="right" aria-label="向右行">▶</button><button id="duo-drop" onclick="window.journeyDrop()">落台 ↓</button><button id="duo-interact">拉桿 E</button><button data-hold="jump" aria-label="跳起">跳起 ↑</button></div>':'<div class="enemy-guide" aria-label="敵人種類"><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#enemy-basic"></use></svg>帳單怪</span><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#enemy-fast"></use></svg>快腳怪</span><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#enemy-armour"></use></svg>鐵帽怪</span><span><svg class="game-icon" viewBox="0 0 64 64"><use href="../assets/game-icons.svg#enemy-tank"></use></svg>大隻怪</span></div><p class="journey-key-hint">1–6 揀植物・方向鍵揀草地・Enter 種植</p>'}<details class="journey-help"><summary>玩法同操作</summary><p>${key==='instalments'?'儲備花生產資源；記帳苗只會攻擊同一路；緩衝牆頂住帳單。每 6 秒亦有基本資源。冷靜苗減速、雙發苗連射、應急花1秒後清走附近三路敵人。快腳怪跑得快、鐵帽怪同大隻怪更耐打。撳空格種植，已種嘅格唔會扣第二次。第 2 波起要兼顧五條路。':'火仔可以行橙池，冰仔可以行藍池；深紫池兩個都唔得。精靈有顏色同形狀：火形／水滴。收齊兩人嘅精靈，再壓住機關開閘。貼住木箱行就會推郁，可以跳上箱做墊腳位。石球有慣性；推入有圓紋嘅凹槽後會卡實，固定壓住機關。普通壓板只會喺同色角色或物件壓住時開門。先一個過門踩另一邊，再接同伴。壓板需踩住；行近同色拉桿就會開啟，E 可以切換。第2關兩個拉桿共同開門，第3關火拉桿啟動升降台、水拉桿開門。單人：方向鍵或AD移動、空白或W跳、Q切換。雙人：火仔WAD，冰仔方向鍵。落台：↓ 或 S；手機用「落台」。手機可同時按方向同跳。標準／挑戰關卡有間歇電閘：等熄燈再過，或者跳過。'}</p></details><div class="journey-bottom"><button class="textbtn" onclick="window.journeyRetry()">重試呢一關</button><button class="textbtn" onclick="window.arcadeText('${key}')">轉文字版</button><button class="btn secondary" onclick="window.finishArcade()">結束並回顧</button></div>`);
g={key,v,speed,mode,names:chosenNames,difficulty,cfg,stageHits:0,remaining:0,limit:0,playSeconds:0,level:key==='pause'&&window.arcadeTest?Number(window.arcadeTest.target.split('-')[1]):chosenStage,phase:'ready',paused:false,time:0,waveTime:0,active:0,keys:new Set(),touchKeys:new Map(),leverApproaches:[null,null],selected:'sun',cursor:{row:2,col:1},particles:[],message:'',messageLife:0,score:0,hits:0,retries:0,cleared:0,canvas:$('journey-canvas'),hudAt:0};events=new AbortController();g.ctx=g.canvas.getContext('2d');resize();if(window.ResizeObserver){canvasObserver=new ResizeObserver(resize);canvasObserver.observe(g.canvas)}
if(key==='instalments')setupGarden();else{document.body.classList.add('forest-active');setupDuo();document.querySelectorAll('.duo-palette button').forEach((b,i)=>{b.innerHTML=avatar(i)+'<span class="duo-player-copy"><strong></strong><small>'+(i?'規劃 · 水靈':'行動 · 火靈')+'</small></span>';b.querySelector('strong').textContent=g.names[i];b.setAttribute('aria-label','選擇'+g.names[i]+(i?'，冰角色':'，火角色'))})}bindInput();updateHUD();draw();if(key==='pause')removeOrientationGate=installLandscapeGate({playing:()=>g?.phase==='playing'&&!g.paused,pause:()=>window.arcadePause(),resume:()=>{if(g?.paused)window.arcadePause()},leave:()=>window.closeModal()});
overlay(key==='instalments'?'第一波：先種一棵。':g.map?.id?'神殿 · 第 '+g.level+' 關':'第一關：行動，等埋規劃。',key==='instalments'?'先用 50 點種儲備花，再用 75 點種記帳苗。帳單會由右邊出現。':g.map?.hint||'各自搵齊兩隻精靈。貼住木箱行就可以推，跳上箱再去高台。踩同形狀壓板接同伴過閘；將石球滾入有圓紋嘅凹槽，就可以固定壓住機關。橙池只限火，藍池只限水，紫色信用卡池兩個都要避開。','準備好，開始',()=>{if(!g)return;startForestRecord();g.phase='playing';removeOverlay();say(key==='instalments'?'揀儲備花，再撳一格草地。':g.mode==='coop'?'火靈 A／D 移動、W 跳；水靈 ←／→ 移動、↑ 跳。':'方向鍵行、空白跳；Q 換角色。')});raf=requestAnimationFrame(loop);};
function resize(){
 if(!g)return;
 const box=g.canvas.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const d=clamp(devicePixelRatio||1,1,1.5);
 const width=Math.round(Math.min(1440,Math.max(1,box.width*d)));
 const height=Math.round(Math.min(840,Math.max(1,box.height*d)));
 if(g.canvas.width===width&&g.canvas.height===height&&g.canvasSized)return;
 g.canvas.width=width;
 g.canvas.height=height;
 g.ctx.setTransform(width/960,0,0,height/560,0,0);
 g.canvasSized=true;
 if(g.map||g.plants)draw();
}
function clearInput(){
 g.keys.clear();
 g.touchKeys.clear();
 for(const button of document.querySelectorAll('[data-hold].holding'))button.classList.remove('holding');
}
function held(code){
 if(g.keys.has(code))return true;
 for(const pointer of g.touchKeys.values())if(pointer.code===code)return true;
 return false;
}
function closestControl(){
 let nearest;
 const actors=g.mode==='solo'?[g.players[g.active]]:[g.players[g.active],g.players[1-g.active]];
 for(const player of actors){
  const action=ForestRules.nearbyControl(g.map,player);
  if(action&&(!nearest||action.distance<nearest.action.distance))nearest={player,action};
 }
 return nearest;
}
function interactWithControl(){
 if(g.phase!=='playing'||g.paused)return;
 const nearest=closestControl();
 if(!nearest)return;
 const {player,action}=nearest;
 if(ForestRules.lever(g.map,player,action)){
  forestCue('lever_click','select');
  say(action.kind==='mirror'?'鏡面轉咗方向。':action.object.on?'拉桿已開啟。':'拉桿已關閉。');
 }
}
function enterLevers(){
 for(const player of g.players){
  if(g.mode==='solo'&&player.type!==g.active)continue;
  const action=ForestRules.nearbyLever(g.map,player,true);
  const lever=action?.object;
  const previous=g.leverApproaches[player.type];
  g.leverApproaches[player.type]=lever;
  if(lever&&!lever.on&&lever!==previous&&ForestRules.lever(g.map,player,action)){
   forestCue('lever_click','select');
   say(player.name+'撥開咗拉桿。');
  }
 }
}
function setupGarden(){g.limit=g.cfg.garden[g.level-1]+30;g.remaining=g.limit;g.stageHits=0;g.energy=g.cfg.energy;g.plants=[];g.enemies=[];g.bullets=[];g.pending=[];g.breaches=0;g.waveTime=0;g.drip=0;g.spawned=0;g.charges=Array(5).fill(true);const rows=g.difficulty==='relaxed'?(g.level===1?[2,1,3]:g.level===2?[0,4,2,1,3,4]:[2,0,4,1,3,2,0,4,2]):g.level===1?(g.difficulty==='hard'?[2,1,3,2,0,4]:[2,1,3,2]):Array.from({length:g.level===2?(g.difficulty==='hard'?10:8):(g.difficulty==='hard'?15:12)},(_,i)=>[2,0,4,1,3][i%5]);g.pending=rows.map((row,i)=>({row,at:7+i*(g.difficulty==='relaxed'?(g.level===1?6:4.2):g.difficulty==='hard'?2.9:3.6),type:g.level===1?'basic':['basic','fast','armour','tank'][i%4],heavy:g.level===3&&i%3===0}));}
function burst(x,y,color,count=8){for(let i=0;i<count;i++)g.particles.push({x,y,vx:(Math.random()-.5)*85,vy:-25-Math.random()*70,life:.7,color});}
function plantAt(row,col){if(!g||g.phase!=='playing'||g.paused)return;g.cursor={row,col};if(g.selected==='shovel'){const i=g.plants.findIndex(p=>p.row===row&&p.col===col);if(i>=0){g.plants.splice(i,1);say('已移走，可以重新部署。')}return}const cost={sun:50,pea:75,wall:50,frost:100,twin:150,bloom:125}[g.selected];if(g.plants.some(p=>p.row===row&&p.col===col)){say('呢格已經種咗，揀隔籬一格。');return}if(g.energy<cost){say('資源未夠。等花生產，或者揀 50 點嘅植物。');return}window.moneyJourneySound?.('select');g.energy-=cost;g.plants.push({row,col,kind:g.selected,x:140+col*110+55,y:110+row*76+38,hp:g.selected==='wall'?500:100,max:g.selected==='wall'?500:100,timer:0});burst(195+col*110,148+row*76,'#e6b85a');say({sun:'儲備花每 5 秒生產資源。',pea:'記帳苗守住同一路。',wall:'緩衝牆頂住敵人；配合攻擊植物。',frost:'冷靜苗命中後減速 3 秒。',twin:'雙發苗每 0.8 秒發射。',bloom:'應急花 1 秒後爆破附近三路。'}[g.selected]);updateHUD();}
function gardenStep(dt){g.waveTime+=dt;g.drip+=dt;if(g.drip>=6){g.drip-=6;g.energy+=25;burst(50,100,'#edbf5b',4)}

while(g.pending[0]&&g.waveTime>=g.pending[0].at){const e=g.pending.shift(),type=e.type||'basic',hp={basic:70,fast:50,armour:150,tank:230}[type];g.enemies.push({type,slow:0,row:e.row,x:946,y:148+e.row*76,hp:hp*g.cfg.enemy,max:hp*g.cfg.enemy,speed:({basic:23,fast:39,armour:18,tank:13}[type])*g.cfg.enemy,heavy:e.heavy,hit:0});g.spawned++;say(g.spawned===1?'帳單到。睇清係邊一路，再安排防線。':g.pending.length===0?'呢波最後一批，守住最後一段。':'另一條路亦有到期帳單。')}
for(const p of g.plants){p.timer+=dt;if(p.kind==='sun'&&p.timer>=5){p.timer-=5;g.energy+=25;burst(p.x,p.y-28,'#f4cf61',5)}if(['pea','frost','twin'].includes(p.kind)&&p.timer>=(p.kind==='twin'?.8:1.25)&&g.enemies.some(e=>e.row===p.row&&e.x>p.x-10)){p.timer=0;g.bullets.push({x:p.x+25,y:p.y-9,row:p.row,kind:p.kind})}if(p.kind==='bloom'&&p.timer>=1.1){for(const e of g.enemies)if(Math.abs(e.row-p.row)<=1&&Math.abs(e.x-p.x)<180){e.hp-=180;e.hit=.3}p.hp=0;burst(p.x,p.y,'#f5a66a',28);say('應急花清走附近壓力。留返資源，準備下一批。')}}
for(const b of g.bullets){b.x+=310*dt;const e=g.enemies.find(e=>e.row===b.row&&e.x>b.x-23&&e.x<b.x+23&&e.hp>0);if(e){e.hp-=(b.kind==='frost'?18:28);if(b.kind==='frost')e.slow=3;e.hit=.15;b.dead=true;burst(e.x,e.y,b.kind==='frost'?'#80d4ed':'#b7d19c',3)}}g.bullets=g.bullets.filter(b=>!b.dead&&b.x<980);
for(const e of g.enemies){if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);const p=g.plants.filter(p=>p.row===e.row&&p.x<e.x+25&&e.x-p.x<47&&p.hp>0).sort((a,b)=>b.x-a.x)[0];if(p){p.hp-=(e.heavy?28:18)*dt}else e.x-=e.speed*(e.slow>0?.5:1)*dt;if(e.x<118){e.hp=0;g.hits++;g.breaches++;if(g.charges[e.row]){g.charges[e.row]=false;g.enemies.forEach(o=>{if(o.row===e.row)o.hp=0});say('備用緩衝接住咗呢一路。趁而家補返防線。')}else{g.phase='retry';overlay('呢一路需要重新安排。','帳單唔會因為守唔住而消失。重試呢波，可以先補生產，再安排同一路嘅守護。','重試呢波',window.journeyRetry);return}}}
for(const e of g.enemies)if(e.hp<=0&&!e.counted){e.counted=true;g.score++;burst(e.x,e.y,'#f2c983',6)}g.plants=g.plants.filter(p=>p.hp>0);g.enemies=g.enemies.filter(e=>e.hp>0);
if(!g.pending.length&&!g.enemies.length){g.cleared=g.level;g.phase='between';const notes=['一棵生產、一棵守護，安排好先有空間應對下一波。','幾筆細月供同時嚟，唔止要睇單筆，仲要睇同一段時間嘅總承諾。','預留緩衝幫你頂住意外；返到真實帳單，仍要核對總額同到期日。'];overlay(`第 ${g.level} 波守住咗。`,notes[g.level-1],g.level<3?'下一波・重新部署':'帶住安排，返到故事',()=>{if(g.level<3){g.level++;setupGarden();g.phase='playing';removeOverlay();say('新一波前有幾秒，先種好下一個安排。')}else{g.phase='won';window.finishArcade()}})}}
function startForestRecord(){
 if(!arcadeForest()||g.key!=='pause')return;
 g.recordStart=g.playSeconds;
 window.arcadeRun?.start('forest','relay-'+(g.difficulty==='relaxed'||g.difficulty==='hard'?g.difficulty:'standard')+'-stage-'+g.level,g.difficulty);
}
function arcadeForest(){return new URLSearchParams(location.search).get('arcade')==='pause'}
function forestCount(){return arcadeForest()?9:3}
function forestUnlocked(){try{return Math.max(1,Math.min(9,Number(localStorage.getItem('forest-temples-v2'))||1))}catch{return 1}}
function setupDuo(){g.stageDeathStart=g.hits;g.score=(g.level-1)*4;g.map=arcadeForest()?ForestRules.temple(g.level):ForestRules.level(g.level);g.limit=g.map.id?(g.difficulty==='relaxed'?Infinity:g.map.seconds*(g.difficulty==='hard'?.8:1)):g.cfg.duo[(g.level-1)%3];g.remaining=g.limit;g.stageHits=0;g.players=[0,1].map(i=>({type:i,name:g.names[i],x:g.map.spawns?.[i].x??70+i*55,y:(g.map.spawns?.[i].y??499)-34,w:28,h:34,vx:0,vy:0,grounded:false,coyote:0,buffer:0,immunity:0,gems:0,checkpoint:70+i*55}));if(g.difficulty==='relaxed')g.map.hazards=[];g.active=0;g.gateTime=0;g.gateOpen=false;g.plateLatch=false;g.map.gems.forEach(gem=>gem.got=false);g.savePoint=ForestRules.savePoint(g.map,g.players,g.score);g.financeStart=g.playSeconds;g.waveTime=0;g.leverApproaches=[null,null];g.gateFlashes=new WeakMap();g.openGates=new WeakSet();clearInput();updateSelection();}
function respawn(p){if(g.phase!=='playing')return;const account=g.map.finance;const buffered=ForestRules.budgetStatus(g.map,g.players,g.playSeconds-g.financeStart)?.reserve;const spent=account?.spent,used=account?.usedReserve,savedReserve=account?.savedReserve;if(!buffered)g.stageHits++;g.hits++;if(g.stageHits>=g.cfg.lives){failStage('今關嘅嘗試次數用完喇。','保留你已經諗通嘅路線，重新試呢一關。');return}const saved=structuredClone(g.savePoint);g.map=saved.map;if(g.map.finance){g.map.finance.spent=spent;g.map.finance.savedReserve=savedReserve;g.map.finance.usedReserve=used||buffered}g.players=saved.players;g.score=saved.score;for(const actor of g.players){actor.vx=actor.vy=actor.buffer=0;actor.immunity=1}g.leverApproaches=[null,null];g.gateFlashes=new WeakMap();g.openGates=new WeakSet();clearInput();say(buffered?'應急儲備頂住一次失誤。':'踩錯池，返安全位再試。精靈同伴會幫你記住。');burst(p.x,p.y,p.type?'#9cdce8':'#efaa69');}
function duoStep(dt){g.waveTime=(g.map.clock??g.waveTime)+dt;const m=g.map;ForestRules.stepBodies(m,g.players,dt);ForestRules.update(m,g.players);ForestRules.stepPlatforms(m,g.players,dt);
for(const gem of m.gems)if(gem.follow)gem.x=m.platforms.find(p=>p.moving).x+gem.follow;
for(const p of g.players){const solo=g.mode==='solo',active=solo&&p.type===g.active,left=active?(held('ArrowLeft')||held('KeyA')):!solo&&held(p.type?'ArrowLeft':'KeyA'),right=active?(held('ArrowRight')||held('KeyD')):!solo&&held(p.type?'ArrowRight':'KeyD');p.vx+=(((right?1:0)-(left?1:0))*235-p.vx)*Math.min(1,dt*16);p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.grounded?.12:Math.max(0,p.coyote-dt);p.immunity=Math.max(0,p.immunity-dt);if(p.buffer>0&&p.coyote>0){forestCue(p.type?'ice_jump':'fire_jump','click');p.vy=-480;p.buffer=0;p.coyote=0;p.grounded=false;burst(p.x+14,p.y+34,p.type?'#b0e4e8':'#e9b980',3)}
const oldX=p.x,oldY=p.y;p.vy=Math.min(700,p.vy+1280*dt);p.x=clamp(p.x+p.vx*dt,12,920);ForestRules.pushPlayer(m,p,oldX,g.players,dt);ForestRules.doorCollision(p,m.doors,oldX);p.y+=p.vy*dt;p.grounded=false;p.support=null;
for(const platform of m.platforms){if(platform.h<30&&p.drop>0&&Math.abs(platform.y-p.dropFrom)<2)continue;if(p.vy>=0&&oldY+p.h<=platform.y+4&&p.y+p.h>=platform.y&&p.x+p.w>platform.x+2&&p.x<platform.x+platform.w-2){p.y=platform.y-p.h;p.vy=0;p.grounded=true;p.x+=platform.dx||0;break}}ForestRules.landOnBodies(m,p,oldY);p.drop=Math.max(0,(p.drop||0)-dt);
for(const pool of m.pools){if(p.y+p.h>494&&p.x+p.w>pool.x+6&&p.x<pool.x+pool.w-6&&pool.type!==p.type&&p.immunity<=0){respawn(p);return}}
for(const hazard of m.hazards){if(m.finance?.spent&&hazard.borrowedRoute){hazard.on=false;continue}hazard.on=((g.waveTime+hazard.x*.01)%4.5)<2.1;if(hazard.on&&p.immunity<=0&&hit(p,hazard)){respawn(p);return}}if(p.y>600){respawn(p);return}for(const gem of m.gems){if(!gem.got&&gem.type===p.type&&Math.hypot(p.x+14-gem.x,p.y+17-gem.y)<30){forestCue('sun_collect','success');gem.got=true;p.gems++;g.score++;burst(gem.x,gem.y,p.type?'#98e2ed':'#efac67');say(p.name+'搵到一隻精靈。兩邊都齊先到門口。')}}}
enterLevers();for(const b of m.bodies)if(b.locked&&!b.announced){b.announced=true;forestCue('lever_click','success');burst(b.x+b.w/2,b.y+b.h,'#d5edaa',14);say('石球卡實凹槽喇！佢會繼續壓住機關，可以一齊前進。')}ForestRules.update(m,g.players);
 for(const door of m.doors){
  if(door.open&&!g.openGates.has(door)){g.openGates.add(door);g.gateFlashes.set(door,g.time);forestCue('gate_rumble','select')}
  if(!door.open)g.openGates.delete(door);
 }
 for(const p of g.players)ForestRules.doorCollision(p,m.doors,p.x);const ready=m.doors.filter(d=>d.roomReady).length;ForestRules.checkpoint(m,g.players);if(ready<m.doors.filter(d=>d.roomReady).length)g.savePoint=ForestRules.savePoint(m,g.players,g.score);g.gateOpen=m.doors.every(d=>d.open);
if(m.gems.every(gem=>gem.got)&&(m.goals||[]).every(id=>m.signals[id])&&g.players.every((p,i)=>m.exits?p.grounded&&Math.abs(p.x+14-m.exits[i].x)<23&&Math.abs(p.y+p.h-m.exits[i].y)<4:Math.abs(p.x+14-(894+i*44))<23&&p.y>440)){g.cleared=g.level;g.phase='between';if(arcadeForest()){
 const run=window.arcadeRun,elapsed=g.playSeconds-g.recordStart;
 if(g.level===1)run?.trophies('coop_stage1');
 if(elapsed<45)run?.trophies('coop_speed45');
 if(g.hits===g.stageDeathStart)run?.trophies('coop_perfect');
 run?.cleared(g.level);
 run?.finish(m.gems.filter(gem=>gem.got).length,elapsed);if(g.level===forestCount())window.arcadeRun?.complete('forest')}if(arcadeForest())try{localStorage.setItem("forest-temples-v2",String(Math.max(forestUnlocked(),Math.min(9,g.level+1))))}catch{}const messages=['先保必要開支，再決定用資源開捷徑定留底。','等收入真係到帳，先用嚟付款。','保留應急儲備，可以頂住一次意外。'];overlay(`第 ${g.level} 關・兩個都到咗。`,messages[Math.floor((g.level-1)/3)],g.level<forestCount()?'去下一座機關':'返到付款前嗰一刻',()=>{if(g.level<forestCount()){g.level++;setupDuo();startForestRecord();g.phase='playing';removeOverlay();say(g.map?.hint||(g.level===2?'三道壓力閘；要兩邊交接，先可以一齊前進。':'留意激光週期同信用卡毒池，先安排兩邊路線。'))}else{g.phase='won';window.finishArcade()}})}}
function updateSelection(){if(!g)return;document.querySelectorAll('[data-plant]').forEach(b=>{const selected=b.dataset.plant===g.selected;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))});for(let i=0;i<2;i++){const b=$(i?'duo-ice':'duo-fire');if(b){b.classList.toggle('selected',g.active===i);b.setAttribute('aria-pressed',String(g.active===i))}}}
window.journeySwitch=function(index){if(!g||g.key!=='pause'||g.paused)return;g.active=Number.isInteger(index)?index:1-g.active;if(g.mode==='solo')clearInput();updateSelection();say(g.names[g.active]+(g.active?'・規劃':'・行動')+(g.mode==='solo'?'，輪到你。':'，已選為觸控角色。'));};
window.journeyRetry=function(){if(!g)return;g.retries++;if(g.key==='instalments')setupGarden();else{setupDuo();startForestRecord()}g.phase='playing';g.paused=false;$('journey-pause').textContent='暫停';removeOverlay();say('返到呢一關，再試另一個安排。');updateHUD();};
function jump(type){if(!g||g.phase!=='playing'||g.paused)return;g.players[type].buffer=.15;}
window.journeyDrop=function(type){if(!g||g.key!=='pause'||g.phase!=='playing'||g.paused)return;const p=g.players[Number.isInteger(type)?type:g.active];if(p.support){say('呢個係實心物件；跳落或者行落邊緣。');return}if(p.grounded&&p.y<450){p.dropFrom=p.y+p.h;p.drop=.3;p.y+=6;p.vy=70;p.grounded=false;p.coyote=0;say('落返一層，等埋同伴。')}};
function bindInput(){const c=g.canvas;on(window,'resize',resize);on(c,'pointerdown',e=>{if(g.key!=='instalments'||g.phase!=='playing')return;e.preventDefault();c.focus({preventScroll:true});const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*560/r.height,row=Math.floor((y-110)/76),col=Math.floor((x-140)/110);if(row>=0&&row<5&&col>=0&&col<7)plantAt(row,col)});
document.querySelectorAll('[data-plant]').forEach(b=>on(b,'click',()=>{g.selected=b.dataset.plant;updateSelection();say('揀好'+b.querySelector('span').textContent+'，撳一格空草地。')}));
on(window,'keydown',e=>{if(!g||e.target.matches?.('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;const supported=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','KeyS','KeyQ','KeyE','KeyP','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Enter'];if(!supported.includes(e.code))return;if(e.code==='Enter'&&e.target!==c)return;if((g.paused||g.phase!=='playing')&&e.code!=='KeyP')return;e.preventDefault();if(e.code==='KeyP'){if(!e.repeat)window.arcadePause();return}if(g.paused||g.phase!=='playing')return;if(g.key==='instalments'){if(e.code.startsWith('Digit')){g.selected=['sun','pea','wall','frost','twin','bloom'][Number(e.code.slice(-1))-1];updateSelection()}if(e.code==='ArrowLeft')g.cursor.col=clamp(g.cursor.col-1,0,6);if(e.code==='ArrowRight')g.cursor.col=clamp(g.cursor.col+1,0,6);if(e.code==='ArrowUp')g.cursor.row=clamp(g.cursor.row-1,0,4);if(e.code==='ArrowDown')g.cursor.row=clamp(g.cursor.row+1,0,4);if(e.code==='Enter'||e.code==='Space'){if(!e.repeat)plantAt(g.cursor.row,g.cursor.col)}return}
if(e.code==='KeyE'){if(!e.repeat)interactWithControl();return}if(e.code==='KeyQ'){if(!e.repeat)window.journeySwitch();return}if(['ArrowDown','KeyS'].includes(e.code)&&!e.repeat){window.journeyDrop(g.mode==='solo'?g.active:e.code==='KeyS'?0:1);return}g.keys.add(e.code);if(!e.repeat){if(g.mode==='solo'&&['ArrowUp','Space','KeyW'].includes(e.code))jump(g.active);if(g.mode==='coop'&&e.code==='KeyW')jump(0);if(g.mode==='coop'&&e.code==='ArrowUp')jump(1)}});
on(window,'keyup',e=>g?.keys.delete(e.code));on(window,'blur',()=>{if(g?.phase==='playing'&&!g.paused)window.arcadePause()});on(document,'visibilitychange',()=>{if(document.hidden&&g?.phase==='playing'&&!g.paused)window.arcadePause()});
document.querySelectorAll('[data-hold]').forEach(button=>{
 on(button,'pointerdown',event=>{
  event.preventDefault();
  if(g.paused||g.phase!=='playing')return;
  button.setPointerCapture(event.pointerId);
  const action=button.dataset.hold;
  let code;
  if(action==='jump')jump(g.active);
  else if(g.mode==='coop'&&g.active===0)code=action==='left'?'KeyA':'KeyD';
  else code=action==='left'?'ArrowLeft':'ArrowRight';
  g.touchKeys.set(event.pointerId,{code,button});
  button.classList.add('holding');
 });
 const release=event=>{
  if(!g)return;
  g.touchKeys.delete(event.pointerId);
  if(![...g.touchKeys.values()].some(pointer=>pointer.button===button))button.classList.remove('holding');
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(button,type,release);
});
const interact=$('duo-interact');
if(interact)on(interact,'click',interactWithControl);
const sound=$('journey-sound');const soundLabel=()=>{sound.textContent=window.moneyJourneyAudioMuted?.()?'聲音：關':'聲音：開';sound.setAttribute('aria-pressed',String(!window.moneyJourneyAudioMuted?.()))};soundLabel();sound.onclick=()=>{window.setGameAudio('muted',!window.moneyJourneyAudioMuted?.());soundLabel()};
if(arcadeForest()&&window.PFAPAudio)sound.replaceWith(window.PFAPAudio.controls());
$('journey-full').onclick=async()=>{try{if(!document.fullscreenElement)await $('dialog').requestFullscreen();else await document.exitFullscreen()}catch{say('呢個瀏覽器未能開全螢幕，可以照常玩。')}};}
window.arcadePause=function(){if(!g)return prior.pause();if(g.phase!=='playing')return;g.paused=!g.paused;clearInput();stamp=0;acc=0;$('journey-pause').textContent=g.paused?'繼續':'暫停';if(!g.paused)document.body.classList.remove('forest-help');if(g.paused){if(arcadeForest())window.PFAPAudio?.stopEffects();overlay('抖一抖，故事會等你。',g.map?.hint||'進度停喺呢度，唔會偷偷扣時間。','繼續',()=>window.arcadePause());if(arcadeForest()&&window.PFAPAudio)$('journey-next').after(window.PFAPAudio.controls());if(g.map?.id){const reset=document.createElement('button');reset.className='btn secondary';reset.textContent='重置本關同物件';reset.onclick=()=>window.journeyRetry();$('journey-next').after(reset)}}else removeOverlay();updateHUD();};
window.guideHelp=function(){if(!g)return prior.help();if(!g.paused&&g.phase==='playing')window.arcadePause();const d=document.querySelector('.journey-help');if(d){if(g.key==='pause')document.body.classList.add('forest-help');d.open=true;d.scrollIntoView({block:'nearest'})}};
window.arcadeText=function(k){stop();return prior.text(k)};window.closeModal=function(...args){stop();return prior.close(...args)};
window.finishArcade=function(){if(!g)return prior.finish();const run=g,key=run.key,v=run.v,stats={version:2,kind:key==='instalments'?'defense':'duo',score:run.score,hits:run.hits,seconds:Math.round(run.playSeconds),difficulty:run.difficulty,remaining:Number.isFinite(run.remaining)?Math.ceil(run.remaining):null,levels:run.cleared,completed:run.cleared===(key==='pause'?forestCount():3),retries:run.retries,demo};stop();s.arcade=s.arcade||{};const first=!s.arcade[key];s.arcade[key]=stats;if(first)spend(5);save();modal('重演之後',`<div class="kicker">${v.title} ／ 接返阿俊嘅故事</div><h2>${stats.completed?'你哋搵到一個安排。':'帶住今次嘅發現，繼續查。'}</h2><div class="response">${v.bridge}</div><p>完成 ${stats.levels}／3 ${key==='instalments'?'波':'關'}・嘗試 ${stats.seconds} 秒${stats.retries?'・重試 '+stats.retries+' 次':''}。</p><p class="subtle">${first?'主線調查時間推進 5 分鐘。':'重玩唔會再增加主線調查時間。'} 遊戲資源同阿俊嘅真實戶口分開；可以直接繼續調查。</p><div class="actions"><button class="btn" onclick="window.arcadeContinue('${key}')">返到帳單，作一個決定</button><button class="btn secondary" onclick="window.startArcade('${key}')">再試一次</button></div>`);};
function formatClock(n){const seconds=Math.ceil(Math.max(0,n));return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}
function failStage(title,body){g.phase='retry';clearInput();overlay(title,body,'重試呢一關',window.journeyRetry);updateHUD()}
function updateControlHint(){
 const button=$('duo-interact');
 if(!button)return;
 const nearest=g.phase==='playing'&&!g.paused?closestControl():null;
 const label=nearest?(nearest.action.kind==='mirror'?'轉鏡 E':'撥拉桿 E'):'機關 E';
 if(button.textContent!==label)button.textContent=label;
 if(button.disabled===!!nearest)button.disabled=!nearest;
}
function financeHUD(){
 const account=g.map?.finance,resources=$('journey-resources');
 let panel=$('forest-finance');
 if(!account){panel?.remove();return}
 if(!panel){
   panel=document.createElement('span');panel.id='forest-finance';
   panel.innerHTML='<span></span><button type="button">預留應急額</button><button type="button"></button>';
   resources.after(panel);
   panel.children[1].onclick=()=>{
     if(g.paused||g.phase!=='playing'||!ForestRules.saveBudget(g.map,g.players,g.playSeconds-g.financeStart))return;
     say('應急額已留起。沿原路會合同過關。');
     updateHUD();
   };
   panel.lastElementChild.onclick=()=>{
     if(g.paused||g.phase!=='playing'||!ForestRules.spendBudget(g.map,g.players,g.playSeconds-g.financeStart))return;
     const shortcut=g.map.hazards.some(hazard=>hazard.borrowedRoute);
     if(Number.isFinite(g.remaining)&&(!shortcut||g.map.finance.temple===1))g.remaining+=8;
     say(shortcut?'兩邊必要開支已安排，已處理附加光閘。':'兩邊必要開支已安排，路線多一點時間。');
     updateHUD();
   };
 }
 const budget=ForestRules.budgetStatus(g.map,g.players,g.playSeconds-g.financeStart);
 const copy=account.spent?'捷徑已開':budget.pending?'入帳未到':budget.reserve?'應急儲備可用':'必要開支 '+budget.essentials+' / 2';
 const button=panel.lastElementChild;
 const reserve=panel.children[1];
 reserve.hidden=account.temple===0;
 reserve.disabled=!budget.canSave||g.paused||g.phase!=='playing';
 if(window.siteLocale){window.siteLocale.write(panel.firstElementChild,copy);window.siteLocale.write(button,'用資源開捷徑')}
 else{panel.firstElementChild.textContent=copy;button.textContent='用資源開捷徑'}
 button.disabled=!budget.canSpend||g.paused||g.phase!=='playing';
}
function updateHUD(){if(!g)return;const d=g.key==='instalments';$('journey-state').textContent=(g.paused?'已暫停・':'')+(d?'第 '+g.level+'／3 波':'第 '+g.level+'／'+forestCount()+' 關')+'・'+g.cfg.label;$('journey-resources').textContent=d?`${g.energy} 計劃點・已守住 ${g.score}`:`${g.names[0]} ${g.players[0].gems}／2・${g.names[1]} ${g.players[1].gems}／2・${'♥'.repeat(Math.max(0,g.cfg.lives-g.stageHits))}`;const clock=$('journey-time');clock.textContent=Number.isFinite(g.remaining)?formatClock(g.remaining):'練習 · 無倒數';clock.className='countdown'+(g.remaining<=15?' urgent':'');clock.setAttribute('aria-label',Number.isFinite(g.remaining)?'餘下 '+Math.ceil(g.remaining)+' 秒':'練習 · 無倒數');updateControlHint();financeHUD();window.moneyJourneyMusic?.(g.key,g.paused||g.phase!=='playing',g.remaining<=15);}
function loop(t){if(!g||!g.canvas.isConnected){stop();return}let delta=stamp?Math.min(.05,Math.max(0,(t-stamp)/1000)):0;stamp=t;if(!g.paused&&g.phase==='playing'){g.playSeconds+=delta;g.remaining=Math.max(0,g.remaining-delta);if(g.remaining<=0)failStage('倒數到喇。','今次未過關。留低你諗通嘅一步，重新安排再試。');acc+=delta*g.speed;let n=0;while(acc>=1/120&&n++<12&&g?.phase==='playing'){g.time+=1/120;if(g.key==='instalments')gardenStep(1/120);else duoStep(1/120);acc-=1/120;}if(g){g.messageLife=Math.max(0,g.messageLife-delta);g.particles.forEach(p=>{p.life-=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=140*delta});g.particles=g.particles.filter(p=>p.life>0);}}if(!g)return;g.hudAt+=delta;if(g.hudAt>.25){g.hudAt=0;updateHUD()}if((!g.paused&&g.phase==='playing'&&t-(g.lastDrawAt??0)>=15)||g.lastDrawPhase!==g.phase){draw();g.lastDrawPhase=g.phase;g.lastDrawAt=t}raf=requestAnimationFrame(loop);}
function draw(){if(g&&window.drawMoneyJourney)window.drawMoneyJourney(g);if(g?.map?.light){const c=g.ctx,l=g.map.light;c.save();c.strokeStyle=l.lit?'#adffab':'#f2bd5c';c.lineWidth=3;for(const [x,y,x2,y2] of l.segments){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}for(const m of l.mirrors){c.fillStyle=m.type?'#83daff':'#ffa875';c.fillText(m.turned?'╱':'╲',m.x-5,m.y+5)}c.fillRect(l.receiver[0]-4,l.receiver[1]-4,8,8);c.restore()}}
document.getElementById('dialog').addEventListener('close',()=>{if(!document.getElementById('dialog').open)stop()});window.addEventListener('pagehide',stop);
/* Read-only live state for QA and accessibility inspection; does not advance the game. */
window.moneyJourneySnapshot=()=>g?{key:g.key,phase:g.phase,paused:g.paused,difficulty:g.difficulty,remaining:g.remaining,limit:g.limit,lives:g.cfg.lives-g.stageHits,hazards:g.map?.hazards,level:g.level,cleared:g.cleared,time:g.time,energy:g.energy,active:g.active,plants:g.plants?.map(p=>({kind:p.kind,row:p.row,col:p.col,hp:p.hp})),enemies:g.enemies?.map(e=>({row:e.row,x:e.x,hp:e.hp,type:e.type,slow:e.slow})),players:g.players?.map(p=>({...p})),lights:g.map?.lights,exits:g.map?.exits,signals:g.map?.signals,gems:g.map?.gems.map(p=>({...p})),platforms:g.map?.platforms.map(p=>({...p})),bodies:g.map?.bodies?.map(b=>({...b})),docks:g.map?.docks?.map(d=>({...d})),gateOpen:g.gateOpen,levers:g.map?.levers,doors:g.map?.doors?.map(d=>({...d})),score:g.score,hits:g.hits}:null;
})();




