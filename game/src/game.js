'use strict';
const $ = s => document.querySelector(s);
const audioOK=()=>typeof AudioFX!=='undefined'&&!!AudioFX;
const SAVE_KEY='boresia2027.makefun.run.v1';
const LANG_KEY='boresia.lang';
let lang='id'; try{lang=localStorage.getItem(LANG_KEY)||'id'}catch{} if(!['id','en'].includes(lang))lang='id';
const t=(id,en)=>lang==='id'?id:en;
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const copy=o=>JSON.parse(JSON.stringify(o));
const C=id=>CARDS.find(c=>c.id===id);
const STAT_KEYS=['eco','trust','unity','sov','welfare','corr','debt','inst','par','lib'];
const GOOD_STATS=['eco','trust','unity','sov','welfare','inst'];
const BAD_STATS=['corr','debt'];
const CARD_LABEL={Economy:['Ekonomi','Economy'],Welfare:['Kesejahteraan','Welfare'],Politics:['Politik','Politics'],Military:['Militer','Military'],Diplomacy:['Diplomasi','Diplomacy']};
const LABEL_BI={eco:['Ekonomi','Economy'],trust:['Kepercayaan publik','Public trust'],unity:['Persatuan nasional','National unity'],sov:['Kedaulatan','Sovereignty'],welfare:['Kesejahteraan','Welfare'],corr:['Korupsi','Corruption'],debt:['Tekanan utang','Debt pressure'],inst:['Institusi','Institutions'],par:['Parlemen','Parliament'],lib:['Kebebasan sipil','Civil liberties']};
const labelStat=k=>t(...(LABEL_BI[k]||[k,k]));
const fxstr=fx=>Object.entries(fx||{}).map(([k,v])=>`${labelStat(k)} ${v>0?'+':''}${v}`).join(' · ');
const h=(id,en)=>t(id,en);
const btn=(text,act,cls='',disabled=false)=>`<button data-act="${act}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const roomIcon={crisis:'C',elite:'E',boss:'B',event:'?',rest:'R'};
const storyEvents=[
  {
    id:'rowivi_network',
    idName:'Jaringan Istana Tua', title:'The Old Palace Network',
    text:'Tahun 2132 Kalender Aster. Di kota pelabuhan Skyglass, mantan presiden Rowivi, seorang marsekal udara pensiunan yang kini memimpin Forum Dermaga Utara, meminta hak meninjau proyek warisan Sunline Causeway. Dewan pelabuhan terbelah antara loyalis lama dan kabinet baru.',
    enText:'Year 2132 of the Aster Calendar. In the port city of Skyglass, former president Rowivi, a retired air marshal now leading the North Docks Forum, demands review rights over the Sunline Causeway legacy project. The harbor council is split between old loyalists and the new cabinet.',
    art:'event_rowivi_network.gif',
    a:{idLabel:'Audit proyek dan arsip',label:'Audit the project and archives',cost:3,fx:{inst:4,par:3,corr:-2}},
    b:{idLabel:'Rangkul forum Rowivi',label:'Court Rowivi\'s forum',cost:1,fx:{trust:2,par:4,inst:-3}}
  },
  {
    id:'junior_archive',
    idName:'Perebutan Arsip Aurora', title:'The Aurora Archive Dispute',
    text:'Di Arsip Aurora, Rowivi Junior berseteru dengan para kurator mengenai hak pengelolaan berkas proyek Orbital Grain Line. Perselisihan berputar pada kontrak koleksi, dukungan parlemen, dan catatan ekspedisi yang hilang.',
    enText:'At the Aurora Archive, Rowivi Junior clashes with curators over stewardship of the Orbital Grain Line records. The dispute centers on collection contracts, parliamentary backing, and missing expedition ledgers.',
    art:'event_archive_raid.gif',
    a:{idLabel:'Bentuk komisi arsip',label:'Form an archive commission',cost:2,fx:{inst:5,trust:2,par:-1}},
    b:{idLabel:'Tawar koalisi parlemen',label:'Broker a parliamentary bargain',cost:4,fx:{par:5,eco:1,trust:-2}}
  },
  {
    id:'parliament_split',
    idName:'Dewan Kapal Terbelah', title:'The Chamber Splits',
    text:'Piagam Pelabuhan 88 memberi Dewan Kapal hak menunda anggaran darurat. Faksi Perunggu dan Faksi Batu saling menahan dukungan. Krisis bisa melambat bila kompromi dicapai.',
    enText:'Harbor Charter 88 allows the Chamber of Ships to delay emergency appropriations. The Bronze Bloc and the Stone Bloc are withholding support. A compromise could calm the crisis.',
    art:'event_parliament_split.gif',
    a:{idLabel:'Tukar dukungan kebijakan',label:'Trade policy concessions',cost:3,fx:{par:5,trust:1,unity:-1}},
    b:{idLabel:'Paksa voting malam',label:'Force a midnight vote',cost:1,fx:{inst:-2,trust:-1,sov:2}}
  },
  {
    id:'food_poisoning',
    idName:'Keracunan Makan Gratis', title:'Free Meals Poisoning',
    text:'Program Makan Gratis di Sekolah yang diawasi Dr. Tabe Bougendis kembali jadi sorotan setelah puluhan anak keracunan di tiga kota. Pemasok katering yang sama pernah dipertanyakan dalam Skandal Makan Sekolah, dan kini dapur-dapur sekolah menuntut jawaban. Tabe meminta audit terbuka, tapi pemasok itu punya kontrak yang masih berjalan.',
    enText:'The Free School Meals program overseen by Dr. Tabe Bougendis is back in the spotlight after dozens of children were poisoned in three cities. The same catering supplier was once questioned in the School Meals Scandal, and now school kitchens demand answers. Tabe asks for an open audit, but the supplier still holds a running contract.',
    art:'event_food_poisoning.gif',
    a:{idLabel:'Audit katering dan hentikan pemasok',label:'Audit catering and stop the supplier',cost:4,fx:{corr:-4,trust:2,welfare:1}},
    b:{idLabel:'Santuni keluarga dan perbaiki dapur diam diam',label:'Compensate families and fix kitchens quietly',cost:6,fx:{welfare:4,trust:1,debt:2}}
  },
  {
    id:'forest_fire',
    idName:'Kebakaran Hutan Kaldor', title:'Kaldor Forest Fire',
    text:'Asap dari Hutan Kaldor menutup langit Samora setelah api menjalar dari lahan pembukaan ilegal. Clara Beatrice mengingatkan bahwa ini lanjutan dari Krisis Hutan Kaldor yang dulu hanya ditunda, bukan diselesaikan. Para penjaga hutan meminta bantuan militer sebelum api mencapai desa desa di tepi hutan.',
    enText:'Smoke from the Kaldor Forest covers the sky over Samora after fire spreads from illegally cleared land. Clara Beatrice warns that this is a continuation of the Kaldor Forest Crisis, once only postponed, never resolved. Forest rangers ask for military help before the fire reaches villages at the forest edge.',
    art:'event_forest_fire.gif',
    a:{idLabel:'Kerahan tentara dan pemadam',label:'Deploy military and firefighters',cost:5,fx:{welfare:3,eco:1,unity:1}},
    b:{idLabel:'Evakuasi desa dan tanam kembali nanti',label:'Evacuate villages and replant later',cost:3,fx:{welfare:2,eco:-1,trust:-1}}
  },
  {
    id:'brain_drain',
    idName:'Kabur Aja Dulu', title:'Just Leave First',
    text:'Tagar Kabur Aja Dulu kembali ramai setelah gelombang baru dokter, insinyur, dan peneliti muda membeli tiket keluar Boresia. Ini lanjutan dari Arus Talenta Keluar, dan mereka yang pergi menyebut insentif lama tidak pernah sampai ke meja kerja mereka. Jamor Moet memperingatkan bahwa setiap orang yang pergi membawa pergi juga pajak dan masa depan.',
    enText:'The hashtag Just Leave First is trending again after a new wave of young doctors, engineers, and researchers bought tickets out of Boresia. This continues the Talent Outflow, and those leaving say the old incentives never reached their desks. Jamor Moet warns that every person who leaves also takes away taxes and the future.',
    art:'event_brain_drain.gif',
    a:{idLabel:'Naikkan gaji dan hibah riset',label:'Raise pay and research grants',cost:7,fx:{eco:3,trust:2,debt:2}},
    b:{idLabel:'Beasiswa ikatan dinas wajib pulang',label:'Scholarship bond requiring return service',cost:2,fx:{eco:1,trust:-1,inst:2}}
  },
  {
    id:'refugees_monmor',
    idName:'Pengungsi dari Monmor', title:'Refugees from Monmor',
    text:'Rombongan baru pengungsi dari Monmor tiba di perbatasan, korban genosida di negeri mereka yang melarikan diri untuk selamat. Kamp kamp Voheng yang lama sudah penuh sesak, dan Boresia kini terbelah. Di satu sisi, para pengunjuk rasa anti pengungsi turun ke jalan, takut pekerjaan direbut, keamanan terganggu, dan biaya membengkak. Di sisi lain, kelompok yang bersimpati berdemo menuntut Boresia menolong korban genosida, dan Parlemen pun terbelah sama seperti jalanan.',
    enText:'A new group of refugees from Monmor arrives at the border, victims of genocide in their own land fleeing to survive. The old Voheng camps are already overflowing, and Boresia is now split. On one side, anti-refugee protesters take to the streets, afraid jobs will be taken, security will suffer, and costs will swell. On the other side, sympathetic groups march demanding Boresia help genocide victims, and Parliament is split just like the streets.',
    art:'event_refugees_monmor.gif',
    a:{idLabel:'Buka kamp, bela yang bersimpati',label:'Open camps, side with the sympathetic',cost:6,fx:{welfare:3,trust:2,unity:-1}},
    b:{idLabel:'Tutup perbatasan, bela yang menolak',label:'Close the border, side with the anti-refugee side',cost:2,fx:{sov:2,trust:-2,welfare:-2}}
  },
  {
    id:'coup_military',
    idName:'Kudeta Militer', title:'Military Coup',
    text:'Faksi jenderal yang dipimpin Jenderal Xobox Xoned menggerakkan tank ke istana dan merebut stasiun radio. Xoned adalah orang kepercayaan presiden lama dan musuh Vardono di militer yang sudah lama memusuhinya. Sitando Sicis terbelah antara kesetiaan pada presiden dan para perencana kudeta, karena Xoned pernah jadi atasannya. Jalanan sunyi, dan semua orang menunggu siapa yang bicara duluan di radio.',
    enText:'A faction of generals led by General Xobox Xoned moves tanks to the palace and seizes the radio station. Xoned is a trusted man of the old president and Vardono enemy in the military who has long opposed him. Sitando Sicis is torn between loyalty to the president and the coup plotters, because Xoned was once his superior. The streets are silent, and everyone waits to hear who speaks first on the radio.',
    art:'event_coup.gif',
    a:{idLabel:'Negosiasi dengan para jenderal',label:'Negotiate with the generals',cost:5,fx:{unity:2,trust:-2,sov:-1}},
    b:{idLabel:'Lawan kudeta, kerahkan pasukan loyal',label:'Resist the coup, deploy loyal troops',cost:8,fx:{unity:-2,trust:3,eco:-2}}
  }
];
const regularEnemies=['debt_mountain','governors_revolt','student_revolution','oligarch_ultimatum','tairen','xin_sea'];
const eliteEnemies=['pandemic','pavora'];
const bossEnemy='dissolution';
let G=null, overlay=null, page='desk', mapZoom=false;

function rand(){G.rng=(Math.imul(G.rng,1664525)+1013904223)>>>0;return G.rng/4294967296;}
function pick(arr){return arr[Math.floor(rand()*arr.length)]}
function shuffle(arr){arr=[...arr]; for(let i=arr.length-1;i>0;i--){const j=Math.floor(rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr;}
function shuffleSeed(arr, holder){arr=[...arr]; for(let i=arr.length-1;i>0;i--){holder.rng=(Math.imul(holder.rng,1664525)+1013904223)>>>0; const j=Math.floor((holder.rng/4294967296)*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr;}
function save(){if(!G)return; try{localStorage.setItem(SAVE_KEY, JSON.stringify(G));}catch{}}
function load(){try{const x=JSON.parse(localStorage.getItem(SAVE_KEY)||'null'); if(x&&x.version===3) return x;}catch{} return null;}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch{}}
function log(id,en){G.log.unshift({q:G.turn,id,en}); if(G.log.length>80) G.log.pop();}
function setLang(v){lang=v; try{localStorage.setItem(LANG_KEY,lang)}catch{}; render();}
function titleUI(){
  return `<div class="title"><div class="title-box"><div class="hero"><img src="assets/event_naval_standoff.png?v=20261211-2326" alt=""></div><div class="title-copy"><div class="small">BEST ROGUELIKE DECKBUILDER JAM BUILD · BUILD 11 DES 23.26 WIB</div><h1>BORESIA<br>2027</h1><h2>${h('ROOMS OF THE REPUBLIC','ROOMS OF THE REPUBLIC')}</h2><p>${h('Bangun dek kebijakan, tangani krisis, jelajahi peta ruangan bercabang, dan akhiri satu run melawan bos republik yang rapuh.','Build a policy deck, resolve crises, navigate a branching room map, and finish a run against the Fragile Republic boss.')}</p><div class="title-actions">${btn(h('Mulai Quick Run','Start Quick Run'),'new')} ${btn(h('Lanjutkan','Continue'),'continue','',!load())} ${btn(h('Cara Main','How to Play'),'help')} ${btn(h('Lihat Peta','View Map'),'map')} ${btn(h('Tentang Kampanye','About Campaign'),'help')}</div><div class="title-actions"><button class="lang" aria-pressed="${lang==='id'}" data-act="lang:id">Indonesia</button><button class="lang" aria-pressed="${lang==='en'}" data-act="lang:en">English</button> ${btn(audioOK()&&AudioFX.enabled?h('Suara: ON','Sound: ON'):h('Suara: OFF','Sound: OFF'),'audio')}</div></div></div>${rotateGate()}`;
}
function helpModal(){return `<div class="overlay"><section class="modal"><h2>${h('Cara bermain','How to play')}</h2><p>${h('Setiap giliran kamu menarik 5 kartu dan mendapat 5 AP. Mainkan kartu kebijakan untuk menurunkan HP krisis, memengaruhi statistik, dan membayar atau menambah anggaran 240B BOR.','Each turn you draw 5 cards and gain 5 AP. Play policy cards to reduce crisis HP, change stats, and spend or gain from the 240B BOR budget.')}</p><p>${h('Peta ruangan berisi node crisis, event, rest, elite, dan boss seperti roguelike deckbuilder. Setelah node selesai, pilih jalur berikutnya sampai boss tamat.','The room map contains crisis, event, rest, elite, and boss nodes like a roguelike deckbuilder. After resolving a node, choose the next path until the boss is defeated.')}</p><p>${h('Mode kampanye panjang 2027–2045 tersedia terpisah dari build ini. Build utama untuk submit adalah Quick Run ini.','The long 2027–2045 campaign is available separately from this build. This Quick Run build is the main jam submission.')}</p><p>${h('Pintasan keyboard: tombol 1-5 memainkan kartu di tangan, E mengakhiri giliran.','Keyboard shortcuts: keys 1-5 play the cards in hand, E ends the turn.')}</p><div class="actions">${btn(h('Tutup','Close'),'close','primary')}</div></section></div>`}
function mapModal(){return `<div class="overlay"><section class="modal map-modal${mapZoom?' zoom':''}"><h2>${h('PETA BORESIA','MAP OF BORESIA')}</h2><img class="world-map" data-act="mapzoom" src="assets/map.png?v=20261211-2326" alt="${h('Peta Boresia','Map of Boresia')}" title="${h('Klik untuk memperbesar / memperkecil','Click to zoom in / out')}"><div class="actions">${btn(h('Tutup','Close'),'close','primary')}</div></section></div>`}
function rotateGate(){return `<div class="rotate-gate"><div class="panel"><svg viewBox="0 0 110 80" aria-hidden="true"><rect x="18" y="8" width="28" height="51" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="55" y="37" width="49" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M51 10Q80 4 83 29m-8-6 8 6 6-9" fill="none" stroke="currentColor" stroke-width="3"/></svg><div class="small">BORESIA 2027</div><h2>${h('Please play in landscape','Please play in landscape')}</h2><p>${h('Putar perangkat ke posisi horizontal agar UI statis dan seluruh meja taktis terlihat.','Rotate your device to horizontal so the static UI and full tactical desk remain visible.')}</p><div class="langs"><button data-act="lang:id">Indonesia</button><button data-act="lang:en">English</button></div></div></div>`}
function newState(seed=Date.now()>>>0){
  const map=buildMap(seed);
  const st={version:3,seed, rng:seed, turn:1, ap:5, budget:240, stats:{...STAT0, lib:72, par:61}, deck:[...STARTER], draw:[], hand:[], discard:[], exhaust:[], used:[], map, currentNodeId:map[0][0].id, nextChoices:[], enemy:null, encounter:null, reward:null, page:'desk', president:'General Vardono', saveStamp:Date.now(), log:[], ended:null, modal:null, storySeen:{}, campaignLink:'campaign/index.html'};
  const temp={rng:seed>>>0};
  st.draw=shuffleSeed(st.deck,temp); st.rng=temp.rng;
  return st;
}
function buildMap(seed){
  const floors=[['crisis'],['event','rest','crisis'],['crisis','elite','event'],['rest','crisis','elite'],['boss']];
  let id=1; const map=floors.map((types,floor)=>types.map((type,col)=>({id:id++,floor,col,type,resolved:false,visited:false,next:[], label:type.toUpperCase()})));
  map[0][0].next=map[1].map(n=>n.id);
  map[1][0].next=[map[2][0].id,map[2][1].id];
  map[1][1].next=[map[2][1].id,map[2][2].id];
  map[1][2].next=[map[2][1].id,map[2][2].id];
  map[2][0].next=[map[3][0].id,map[3][1].id];
  map[2][1].next=[map[3][0].id,map[3][1].id,map[3][2].id];
  map[2][2].next=[map[3][1].id,map[3][2].id];
  map[3][0].next=[map[4][0].id]; map[3][1].next=[map[4][0].id]; map[3][2].next=[map[4][0].id];
  return map;
}
function nodeById(id){for(const row of G.map){for(const n of row){if(n.id===id)return n;}}}
function currentNode(){return nodeById(G.currentNodeId)}
function deal(n=5){while(G.hand.length<n){if(!G.draw.length){if(!G.discard.length)break;G.draw=shuffle(G.discard);G.discard=[];} G.hand.push(G.draw.shift());}}
function setAP(){G.ap=5;}
function modifyStats(fx){for(const [k,v] of Object.entries(fx||{})){if(k in G.stats) G.stats[k]=clamp(G.stats[k]+v);}}
function budgetAfter(cost){return cost<0?G.budget+Math.abs(cost):G.budget-cost;}
function drawEncounter(type){
  let key;
  if(type==='boss') key=bossEnemy; else if(type==='elite') key=pick(eliteEnemies); else key=pick(regularEnemies);
  const base=ENEMIES[key];
  const enemy={key, name:base.name, idName:base.idName, art:base.art, desc:base.desc, enDesc:base.enDesc, aff:base.aff||[], preferred:base.preferred||[], intents:copy(base.intents), turn:0, elite:type==='elite', boss:type==='boss'};
  const bonus=type==='elite'?7:type==='boss'?14:0; enemy.max=base.hp+bonus; enemy.hp=enemy.max; return enemy;
}
function chooseEvent(){
  const specials=storyEvents.filter(e=>!G.storySeen[e.id]);
  let ev;
  if(specials.length && rand()<0.75){ev=copy(pick(specials)); G.storySeen[ev.id]=true;} else ev=copy(pick(EVENTS));
  return ev;
}
function startRun(seed){G=newState(seed); enterNode(currentNode()); log('Run dimulai di Boresia 2132 AR.','The run begins in Boresia 2132 AR.'); save(); render(); audioOK()&&AudioFX.play('start'); audioOK()&&AudioFX.setScene('presidential_desk');}
function resume(){const s=load(); if(s){G=s; render(); audioOK()&&AudioFX.setScene(G.enemy?'crisis':'presidential_desk');}}
function enterNode(node){
  node.visited=true; G.reward=null; G.modal=null; G.nextChoices=[]; G.hand=[]; G.ap=5;
  if(node.type==='crisis'||node.type==='elite'||node.type==='boss'){
    G.enemy=drawEncounter(node.type); G.encounter={type:node.type}; setAP(); deal(5); log(`Node ${node.type}: ${G.enemy.idName}.`,`Node ${node.type}: ${G.enemy.name}.`); audioOK()&&AudioFX.setScene('crisis');
  }else if(node.type==='event'){
    G.enemy=null; G.encounter={type:'event',event:chooseEvent()}; log('Agenda nasional baru dibuka.','A new national agenda is opened.'); audioOK()&&AudioFX.setScene('presidential_desk');
  }else if(node.type==='rest'){
    G.enemy=null; G.encounter={type:'rest'}; log('Ruang istirahat tersedia.','A rest chamber is available.'); audioOK()&&AudioFX.setScene('presidential_desk');
  }
}
function strength(card){
  let d=card.dmg || 4;
  if(G.enemy){ if((G.enemy.aff||[]).includes(card.cat)) d += 3; if((G.enemy.preferred||[]).includes(card.id)) d += 4; if(G.enemy.elite) d += 1; if(G.enemy.boss) d += 1; }
  return d;
}
function canPlay(card){ if(!G.enemy) return false; if(card.ap>G.ap) return false; if(card.cost>0 && card.cost>G.budget) return false; return true; }
function reason(card){ if(!G.enemy) return ''; if(card.ap>G.ap) return h('AP tidak cukup.','Not enough AP.'); if(card.cost>0 && card.cost>G.budget) return h('Anggaran tidak cukup.','Not enough budget.'); return ''; }
function playCard(i){ if(G.ended||G.reward||!G.enemy) return; const id=G.hand[i]; const c=C(id); if(!c||!canPlay(c)) return; G.ap-=c.ap; G.budget=budgetAfter(c.cost); modifyStats(c.fx); const dmg=strength(c); G.enemy.hp=Math.max(0,G.enemy.hp-dmg); G.used.push(id); const removed=G.hand.splice(i,1)[0]; G.discard.push(removed); log(`${c.idName} dipakai untuk ${dmg} tekanan.`,`Played ${c.name} for ${dmg} pressure.`); if(G.enemy.hp<=0){ winEncounter(); } else if(checkLoss()){ triggerLoss(); } else { save(); render(); audioOK()&&AudioFX.play('card'); } }
function winEncounter(){
  const node=currentNode(); node.resolved=true; G.enemy=null; G.encounter={type:'victory',source:node.type}; G.budget=Math.min(999,G.budget+18+(node.type==='elite'?6:0)); G.reward=rewardChoices(); G.hand=[]; G.ap=0; log('Krisis terselesaikan. Pilih hadiah kebijakan.','The crisis is resolved. Choose a policy reward.'); audioOK()&&AudioFX.play('end'); audioOK()&&AudioFX.setScene('presidential_desk'); if(node.type==='boss'){ G.ended='victory'; }
  save(); render();
}
function rewardChoices(){ const owned=new Set([...G.deck,...G.draw,...G.hand,...G.discard]); const pool=shuffle(CARDS.filter(c=>!owned.has(c.id)).map(c=>c.id)); return pool.slice(0,3); }
function takeReward(id){ if(!G.reward?.includes(id)) return; G.deck.push(id); G.discard.push(id); G.reward=null; log(`Kebijakan diperoleh: ${C(id).idName}.`,`Policy acquired: ${C(id).name}.`); if(G.ended==='victory'){ finishRun(); return; } prepareNextChoice(); save(); render(); }
function skipReward(){ G.reward=null; if(G.ended==='victory'){ finishRun(); return; } prepareNextChoice(); save(); render(); }
function finishRun(){ G.encounter=null; G.reward=null; G.modal='runWin'; clearSave(); render(); }
function prepareNextChoice(){ const node=currentNode(); G.encounter=null; G.nextChoices=node.next||[]; }
function endTurn(){ if(!G.enemy||G.reward||G.ended) return; const intent=G.enemy.intents[G.enemy.turn % G.enemy.intents.length]; modifyStats(intent.fx); log(`Intent musuh: ${t(intent.idLabel||intent.label,intent.label)} (${fxstr(intent.fx)}).`,`Enemy intent: ${intent.label} (${fxstr(intent.fx)}).`); G.enemy.turn++; if(checkLoss()){ triggerLoss(); return; } G.discard.push(...G.hand); G.hand=[]; setAP(); deal(5); G.turn++; if(G.turn%2===0) G.budget=Math.min(999,G.budget+4); save(); render(); audioOK()&&AudioFX.play('turn'); }
function checkLoss(){ return GOOD_STATS.some(k=>G.stats[k]<=0)||BAD_STATS.some(k=>G.stats[k]>=100)||G.budget<0; }
function lossCause(){ if(G.enemy?.boss||G.lossBoss) return 'boss'; if(G.stats.corr>=100) return 'corr'; if(G.stats.debt>=100) return 'debt'; return 'stat'; }
function triggerLoss(){ G.lossKey=G.enemy?G.enemy.key:null; G.lossBoss=!!G.enemy?.boss; G.lossCause=lossCause(); G.enemy=null; G.ended='loss'; G.modal='runLoss'; clearSave(); render(); }
function chooseEventOption(key){ const ev=G.encounter?.event; if(!ev) return; const opt=ev[key]; if(!opt) return; if(opt.cost>G.budget) return; G.budget-=opt.cost; modifyStats(opt.fx); if(checkLoss()){ triggerLoss(); return; } currentNode().resolved=true; log(`Event: ${ev.idName}.`,`Event: ${ev.title}.`); G.encounter=null; prepareNextChoice(); save(); render(); }
function skipEvent(){ if(G.encounter?.type!=='event') return; currentNode().resolved=true; log('Event dilewati tanpa keputusan.','Event skipped without a decision.'); G.encounter=null; prepareNextChoice(); save(); render(); }
function restAction(kind){ if(G.encounter?.type!=='rest') return; if(kind==='recover'){ modifyStats({trust:4,welfare:4,inst:2}); log('Istirahat memulihkan republik.','Rest restores the republic.'); }
  if(kind==='budget'){ G.budget=Math.min(999,G.budget+28); log('Perbendaharaan darurat ditarik.','An emergency treasury draw is secured.'); }
  if(kind==='purge'){ if(G.deck.length>8){ const removed=G.deck.shift(); log(`Satu kebijakan awal dihapus: ${C(removed).idName}.`,`Starter policy removed: ${C(removed).name}.`);} else log('Dek terlalu kecil untuk dipangkas lagi.','The deck is too small to thin further.'); }
  if(checkLoss()){ triggerLoss(); return; }
  currentNode().resolved=true; G.encounter=null; prepareNextChoice(); save(); render(); }
function choosePath(id){ const node=nodeById(+id); if(!G.nextChoices.includes(node.id)) return; G.currentNodeId=node.id; enterNode(node); save(); render(); }
function roomName(type){ return {crisis:h('Krisis','Crisis'),elite:h('Elite','Elite'),boss:h('Bos','Boss'),event:h('Event','Event'),rest:h('Istirahat','Rest')}[type]||type; }
function hpBar(v,max){ return `<div class="bar"><i style="width:${Math.max(0,Math.min(100,(v/max)*100))}%"></i></div>`; }
function statBlock(k){ const danger=BAD_STATS.includes(k); const value=G.stats[k]; const width=danger?value:(value); return `<div class="stat"><span>${labelStat(k)}</span><b>${value}</b><div class="bar ${danger?'danger':''}"><i style="width:${width}%"></i></div></div>`; }
function header(){ return `<section class="frame header"><div class="brand"><img src="assets/flag.png?v=20261211-2326" alt=""><div><h1>BORESIA 2027</h1><div class="small">${h('Quick Run: Rooms of the Republic','Quick Run: Rooms of the Republic')}</div></div></div><div class="topstats">${metric(h('AP','AP'),G.ap)}${metric(h('ANGGARAN','BUDGET'),G.budget+'B')}${metric(h('DEK','DECK'),G.deck.length)}${metric(h('DRAW','DRAW'),G.draw.length)}${metric(h('DISCARD','DISCARD'),G.discard.length)}</div><div class="controls"><button class="lang" aria-pressed="${lang==='id'}" data-act="lang:id">ID</button><button class="lang" aria-pressed="${lang==='en'}" data-act="lang:en">EN</button>${btn(audioOK()&&AudioFX.enabled?'♪':'♪✕','audio')}${btn(h('Peta','Map'),'map')}${btn(h('Simpan','Save'),'save')}${btn(h('Menu','Menu'),'menu')}</div></section>`; }
function metric(label,val){ return `<div class="pill"><b>${esc(val)}</b><span>${label}</span></div>`; }
function nav(){ return `<section class="frame nav"><button data-act="page:desk" ${page==='desk'?'aria-current="page"':''}>${h('Meja Taktis','Tactical Desk')}</button><button data-act="page:deck" ${page==='deck'?'aria-current="page"':''}>${h('Dek','Deck')}</button><button data-act="page:archive" ${page==='archive'?'aria-current="page"':''}>${h('Arsip','Archive')}</button>${btn(h('Tentang Kampanye','About Campaign'),'help')}</section>`; }
function roomMapSVG(){
  const coords={}; const W=250,H=270; const ys=[28,85,142,199,248]; let parts=[];
  for(const row of G.map){ const ri=row[0].floor; row.forEach((node,ci)=>{ const spacing=row.length===1?0:170/(row.length-1); coords[node.id]={x:40+ci*spacing,y:ys[ri]}; }); }
  for(const row of G.map){for(const node of row){for(const nxt of node.next||[]){const a=coords[node.id], b=coords[nxt]; parts.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#767065" stroke-width="1.5"/>`)}}}
  for(const row of G.map){for(const node of row){const c=coords[node.id]; const isCurrent=node.id===G.currentNodeId; const isChoice=G.nextChoices.includes(node.id); const fill=node.resolved?'#f1f0e8':isChoice?'#ffffff':'#0a0a0a'; const stroke=isCurrent?'#f1f0e8':'#8d8878'; const txt=node.resolved?'#111':'#f1f0e8'; parts.push(`<g><circle cx="${c.x}" cy="${c.y}" r="${isCurrent?17:14}" fill="${fill}" stroke="${stroke}" stroke-width="2"></circle><text x="${c.x}" y="${c.y+4}" text-anchor="middle" fill="${txt}" font-size="12" font-family="Courier New" font-weight="bold">${roomIcon[node.type]}</text></g>`);} }
  return `<svg id="roomMap" viewBox="0 0 250 270" role="img" aria-label="Room map">${parts.join('')}</svg>`;
}
function leftPanel(){ const node=currentNode(); return `<aside class="stack"><section class="frame mapbox"><div class="section-title"><h2>${h('Peta Ruangan','Room Map')}</h2><span class="tiny">${h('Node aktif','Active node')}: ${roomName(node.type)}</span></div>${roomMapSVG()}<div class="runmeta"><div class="mini"><b>${h('Lantai','Floor')}</b><div>${node.floor+1}/5</div></div><div class="mini"><b>${h('Node','Node')}</b><div>${node.id}</div></div><div class="mini"><b>${h('Presiden','President')}</b><div>${esc(G.president)}</div></div><div class="mini"><b>${h('Giliran','Turn')}</b><div>${G.turn}</div></div></div>${G.nextChoices.length?`<div class="small">${h('Pilih jalur berikutnya dari tombol di tengah.','Choose the next path using the buttons in the center.')}</div>`:''}</section><section class="frame"><div class="section-title"><h2>${h('Stat Republik','Republic Stats')}</h2></div><div class="stats">${STAT_KEYS.map(statBlock).join('')}</div></section></aside>`; }
function enemyPanel(){ if(!G.enemy) return ''; const enemy=G.enemy; const intent=enemy.intents[enemy.turn % enemy.intents.length]; return `<section class="frame enemybox"><div class="enemy-art"><img src="assets/${enemy.art}?v=20261211-2326" alt=""></div><div class="enemy-info"><div><div class="small">${enemy.boss?h('BOS','BOSS'):enemy.elite?h('ELITE','ELITE'):h('KRISIS','CRISIS')}</div><h2>${esc(t(enemy.idName,enemy.name))}</h2><p>${esc(t(enemy.desc,enemy.enDesc))}</p></div><div>${h('Tekanan','Pressure')}: ${enemy.hp}/${enemy.max}${hpBar(enemy.hp,enemy.max)}</div><div class="intent"><b>${h('Intent berikutnya','Next intent')}: ${esc(t(intent.idLabel||intent.label,intent.label))}</b><span>${esc(fxstr(intent.fx))}</span></div><div class="battle-numbers"><div><b>${h('Afinitas','Affinity')}</b><br>${esc((enemy.aff||[]).join(', '))||'-'}</div><div><b>${h('AP','AP')}</b><br>${G.ap}/5</div><div><b>${h('Anggaran','Budget')}</b><br>${G.budget}B BOR</div><div><b>${h('Dek aktif','Active deck')}</b><br>${G.deck.length}</div></div></div></section>`; }
function eventPanel(){ const ev=G.encounter?.event; if(!ev) return ''; return `<section class="frame eventbox"><img src="assets/${ev.art||'event_naval_standoff.png'}?v=20261211-2326" alt=""><div><div class="small">${h('EVENT KHUSUS','SPECIAL EVENT')}</div><h2 style="margin:0 0 6px 0;font-family:Georgia,serif">${esc(t(ev.idName,ev.title))}</h2><p>${esc(t(ev.text,ev.enText))}</p>${ev.id==='refugees_monmor'?'<img class="event-second" src="assets/event_refugees_debate.gif?v=20261211-2326" alt="Protes anti pengungsi dan aksi solidaritas">':''}${ev.id==='food_poisoning'?'<img class="event-second" src="assets/tabe_press.gif?v=20261211-2326" alt="Dr. Tabe Bougendis konferensi pers">':''}${ev.id==='forest_fire'?'<img class="event-second" src="assets/forest_report.gif?v=20261211-2326" alt="Clara Beatrice melapor dari Hutan Kaldor">':''}<div class="story-choices">${btn(`${t(ev.a.idLabel,ev.a.label)} · ${ev.a.cost}B · ${fxstr(ev.a.fx)}`,'event:a','',ev.a.cost>G.budget)}${btn(`${t(ev.b.idLabel,ev.b.label)} · ${ev.b.cost}B · ${fxstr(ev.b.fx)}`,'event:b','',ev.b.cost>G.budget)}${btn(h('Lewati event','Skip event'),'eventSkip')}</div></div></section>`; }
function restPanel(){ return `<section class="frame restbox"><img src="assets/public_square.gif?v=20261211-2326" alt=""><div><div class="small">${h('ISTIRAHAT','REST')}</div><h2 style="margin:0 0 6px 0;font-family:Georgia,serif">${h('Ruang Sunyi Republik','The Quiet Chamber')}</h2><p>${h('Ambil satu tindakan istirahat. Ruangan ini tidak mengakhiri run dan tidak ada musuh aktif.','Take one recovery action. This room does not end the run and no enemy is active.')}</p><div class="story-choices">${btn(h('Pulihkan moral','Recover morale')+' · '+fxstr({trust:4,welfare:4,inst:2}),'rest:recover')}${btn(h('Tarik dana darurat','Draw emergency funds')+' · +28B','rest:budget')}${btn(h('Pangkas satu kartu awal','Purge one starter'),'rest:purge','',G.deck.length<=8)}</div></div></section>`; }
function victoryPanel(){ const source=G.encounter?.source || 'crisis'; return `<section class="frame victorybox"><img src="assets/cabinet_idle.gif?v=20261211-2326" alt=""><div><div class="small">${h('KEMENANGAN NODE','NODE CLEARED')}</div><h2 style="margin:0 0 6px 0;font-family:Georgia,serif">${source==='boss'?h('Bos dikalahkan','Boss defeated'):h('Pilih hadiah kebijakan','Choose a policy reward')}</h2><p>${source==='boss'?h('Fragile Republic jatuh. Run selesai setelah kamu mengambil atau melewati hadiah terakhir.','The Fragile Republic falls. The run ends after you take or skip the last reward.'):h('Tambahkan satu kartu baru ke dekmu sebelum memilih ruangan berikutnya.','Add one new card to your deck before choosing the next room.')}</p></div></section>`; }
function handPanel(){ if(!G.enemy) return ''; return `<section class="frame handbox"><div class="hand-head"><div><h2 style="margin:0;font-family:Georgia,serif">${h('Tangan Kebijakan','Policy Hand')}</h2><div class="tiny">${h('Tarik 5 kartu · 5 AP per giliran.','Draw 5 cards · 5 AP per turn.')}</div></div><div class="legend"><span>${h('AP','AP')}: ${G.ap}</span><span>${h('Budget','Budget')}: ${G.budget}B</span><span>${h('Musuh','Enemy')}: ${G.enemy?G.enemy.hp:0} HP</span></div></div><div class="hand">${G.hand.map((id,i)=>cardHTML(C(id),i)).join('')}</div></section>`; }
function cardHTML(c,i){ const why=reason(c); return `<button class="card" data-act="card:${i}" ${why?'disabled':''}><div class="art"><img src="assets/${c.art}?v=20261211-2326" alt=""><span class="badge">${c.ap} AP</span></div><h3>${esc(t(c.idName,c.name))}</h3><div class="cost">${c.cost<0?'+':'-'}${Math.abs(c.cost)}B BOR · ${h('Tekanan','Pressure')} ${strength(c)}</div><div class="desc">${esc(t(c.text,c.enText))}</div><div class="fx">${esc(fxstr(c.fx))}</div>${why?`<div class="why">${esc(why)}</div>`:''}</button>`; }
function rewardOverlay(){ if(!G.reward) return ''; return `<div class="overlay"><section class="modal"><h2>${h('Pilih kebijakan baru','Choose a new policy')}</h2><div class="reward-grid">${G.reward.map(id=>rewardCard(id)).join('')}</div><div class="actions">${btn(h('Lewati','Skip'),'skip')}</div></section></div>`; }
function rewardCard(id){ const c=C(id); return `<button class="card" data-act="reward:${id}"><div class="art"><img src="assets/${c.art}?v=20261211-2326" alt=""><span class="badge">${c.ap} AP</span></div><h3>${esc(t(c.idName,c.name))}</h3><div class="cost">${c.cost<0?'+':'-'}${Math.abs(c.cost)}B BOR · ${h('Tekanan','Pressure')} ${strength(c)}</div><div class="desc">${esc(t(c.text,c.enText))}</div><div class="fx">${esc(fxstr(c.fx))}</div></button>`; }
function nextPathBox(){ if(!G.nextChoices.length) return ''; return `<section class="frame"><div class="section-title"><h2>${h('Pilih Ruangan Berikutnya','Choose the Next Room')}</h2></div><div class="story-choices">${G.nextChoices.map(id=>{const n=nodeById(id); return btn(`${roomName(n.type)} · ${h('Lantai','Floor')} ${n.floor+1}`,'path:'+id);}).join('')}</div></section>`; }
function centerPanel(){ let sections=''; if(G.enemy) sections += enemyPanel() + handPanel(); else if(G.encounter?.type==='event') sections += eventPanel(); else if(G.encounter?.type==='rest') sections += restPanel(); else if(G.reward||G.encounter?.type==='victory') sections += victoryPanel(); else if(G.ended) sections += endPanel(); sections += nextPathBox(); return `<section class="centercol">${sections}<section class="frame bottom-controls"><div class="left">${G.enemy?btn(h('Akhiri Giliran','End Turn'),'end','primary'):''}${!G.enemy&&!G.nextChoices&&!G.reward&&G.encounter==null&&G.ended?btn(h('Ke Menu','Back to menu'),'menu','primary'):''}</div><div class="right"><span class="tiny">${h('BOSS','BOSS')}: ${h('The Fragile Republic','The Fragile Republic')}</span></div></section></section>`; }
function lossGif(){
  const key=G.lossKey||G.enemy?.key||null;
  const boss=G.lossBoss||G.enemy?.boss;
  if(boss||key==='dissolution') return 'ending_disintegration.gif';
  if(key==='governors_revolt'||key==='student_revolution'||key==='oligarch_ultimatum') return 'ending_prison.gif';
  if(G.lossCause==='corr'||G.lossCause==='debt'||(!G.lossCause&&(G.stats.corr>=80||G.stats.debt>=100))) return 'ending_execution.gif';
  return 'ending_exile.gif';
}
function lossEnding(){
  const key=G.lossKey||G.enemy?.key||null;
  const boss=G.lossBoss||G.enemy?.boss;
  if(boss||key==='dissolution') return ['Disintegrasi Berhasil','Disintegration Succeeds','Pembubaran Boresia berhasil. Republik pecah menjadi daerah daerah yang saling menuding, dan istana jatuh tanpa perlawanan terakhir. General Vardono ditangkap di ruang kerjanya dan dipenjara di sel istana, menunggu pengadilan yang tidak pernah ia ketahui kapan datangnya.','The Dissolution of Boresia succeeds. The republic breaks into regions that blame each other, and the palace falls without a final stand. General Vardono is arrested in his office and imprisoned in a palace cell, awaiting a trial he never learns when will come.'];
  if(key==='governors_revolt'||key==='student_revolution'||key==='oligarch_ultimatum') return ['Pemberontak Menang','The Rebels Win','Pemberontakan menang. Massa dan pasukan pemberontak masuk ke istana, dan General Vardono diseret keluar dari ruang kerjanya di depan para stafnya. Ia dipenjara di sel bawah tanah, sementara para pemenang berebut kursi yang baru saja kosong.','The rebellion wins. Crowds and rebel troops enter the palace, and General Vardono is dragged out of his office in front of his staff. He is imprisoned in a cell below ground, while the victors fight over the chair that has just been emptied.'];
  if(G.lossCause==='corr'||G.lossCause==='debt'||(!G.lossCause&&(G.stats.corr>=80||G.stats.debt>=100))) return ['Diadili dan Dihukum Mati','Tried and Sentenced to Death','Rezim baru mengadili General Vardono di hadapan pengadilan yang sudah memutuskan sebelum sidang dimulai. Ia dijatuhi hukuman mati atas runtuhnya republik. Hukuman dijalankan saat fajar, dan sejarah mencatat namanya sebagai peringatan bagi siapa pun yang memegang kekuasaan terlalu lama.','The new regime tries General Vardono before a court that decided before the hearing began. He is sentenced to death for the fall of the republic. The sentence is carried out at dawn, and history records his name as a warning to anyone who holds power too long.'];
  return ['Jatuh dan Dibuang','Fallen and Cast Out','Republik runtuh karena statnya tidak lagi bisa ditahan. General Vardono melarikan diri dari istana pada malam yang sama, lalu ditangkap di perbatasan dan diasingkan ke negeri yang jauh, tanpa pernah boleh kembali. Boresia yang ia coba pertahankan kini hanya tinggal nama di arsip.','The republic collapses because its stats can no longer be held. General Vardono flees the palace that same night, is caught at the border, and exiled to a distant land, never allowed to return. The Boresia he tried to hold on to is now only a name in the archive.'];
}
function endPanel(){ const win=G.ended==='victory'; const le=win?null:lossEnding(); return `<section class="frame endbox"><img src="assets/${win?'event_naval_war.gif':lossGif()}?v=20261211-2326" alt=""><div><div class="small">${win?h('RUN SELESAI','RUN COMPLETE'):h('RUN RUNTUH','RUN COLLAPSED')}</div><h2 style="margin:0 0 6px 0;font-family:Georgia,serif">${win?h('Republik Bertahan','The Republic Endures'):h(le[0],le[1])}</h2><p>${win?h('General Vardono mempertahankan Boresia melalui jalur ruangan, pertarungan kebijakan, dan peta bercabang. Kamu bisa mulai run baru kapan saja.','General Vardono steered Boresia through branching rooms, policy battles, and a branching map. You can start a new run at any time.'):h(le[2],le[3])}</p>${win?`<div class="tiny">${h('Giliran','Turns')}: ${G.turn} · ${h('Anggaran','Budget')}: ${G.budget}B · ${h('Kartu di dek','Cards in deck')}: ${G.deck.length} · ${h('Kartu terpakai','Cards used')}: ${G.used.length}</div>`:''}<div class="story-choices">${btn(h('Run Baru','New Run'),'new','primary')}${btn(h('Kembali ke menu','Return to menu'),'menu')}</div></div></section>`; }
function cardCategoryQuote(c){
  if(!c) return null;
  const byCat={
    Economy:['Uang bergerak cepat. Keputusan yang lambat selalu kalah.','Money moves fast. A slow decision always loses.'],
    Welfare:['Rakyat tidak makan janji. Mereka makan hasil.','The people do not eat promises. They eat results.'],
    Politics:['Politik itu seni menahan semua pihak tetap di meja yang sama.','Politics is the art of keeping every side at the same table.'],
    Military:['Senjata menenangkan musuh, tapi tidak pernah menenangkan rakyat.','Weapons calm enemies, but they never calm the people.'],
    Diplomacy:['Diplomasi yang baik membuat musuh kemarin jadi teman besok.','Good diplomacy turns yesterday enemy into tomorrow friend.']
  };
  if(byCat[c.cat]) return byCat[c.cat];
  return [`${t(c.idName,c.name)} sudah dimainkan. Sekarang lihat apa yang berubah.`,`${t(c.idName,c.name)} is played. Now watch what changes.`];
}
function vardonoQuote(){
  const lastCard=G.used?.length?C(G.used[G.used.length-1]):null;
  const intent=G.enemy?G.enemy.intents[G.enemy.turn%G.enemy.intents.length]:null;
  if(G.ended==='victory') return ['Republik bertahan. Bukan karena aku hebat, tapi karena kau tidak lari.','The republic endures. Not because I am great, but because you did not run.'];
  if(G.ended==='loss') return ['Republik runtuh bukan dalam sehari. Ia runtuh dari keputusan kecil yang ditunda.','The republic did not fall in a day. It fell from small decisions that were postponed.'];
  if(G.enemy?.boss) return ['Ini bukan lagi krisis biasa. Ini soal apakah republik masih ada besok pagi.','This is no longer an ordinary crisis. This is whether the republic still exists tomorrow morning.'];
  if(G.encounter?.type==='event'){
    const ev=G.encounter.event;
    if(ev.id==='rowivi_network') return ['Rowivi masih punya telinga di pelabuhan. Dengarkan dulu, baru putuskan.','Rowivi still has ears in the harbor. Listen first, then decide.'];
    if(ev.id==='junior_archive') return ['Arsip itu bukan kertas lama. Itu bukti siapa yang dulu berjanji apa.','Those archives are not old paper. They are proof of who once promised what.'];
    if(ev.id==='parliament_split') return ['Dewan terbelah, tapi anggaran tidak bisa menunggu mereka akur.','The chamber is split, but the budget cannot wait for them to agree.'];
    if(ev.id==='food_poisoning') return ['Anak anak keracunan, dan pemasok yang sama sudah pernah dipertanyakan. Kali ini jangan ada yang melindungi dia.','Children were poisoned, and the same supplier was questioned before. This time no one protects him.'];
    if(ev.id==='forest_fire') return ['Api Kaldor tidak menunggu rapat selesai. Kirim bantuan sekarang, atau desa desa itu jadi abu.','The Kaldor fire does not wait for meetings to end. Send help now, or those villages turn to ash.'];
    if(ev.id==='brain_drain') return ['Mereka pergi bukan karena tidak cinta Boresia. Mereka pergi karena Boresia tidak pernah menahan mereka.','They leave not because they do not love Boresia. They leave because Boresia never held on to them.'];
    if(ev.id==='refugees_monmor') return ['Boresia terbelah soal pengungsi Monmor. Satu sisi takut, satu sisi iba, dan keduanya turun ke jalan.','Boresia is split over the Monmor refugees. One side is afraid, one side feels pity, and both take to the streets.'];
    if(ev.id==='coup_military') return ['Tank sudah di depan istana dan radio sudah dikuasai. Xoned akhirnya bergerak, dan Sitando terbelah karena Xoned pernah jadi atasannya.','Tanks are already at the palace gates and the radio is seized. Xoned has finally moved, and Sitando is torn because Xoned was once his superior.'];
    return [`${t(ev.idName,ev.title)} menuntut jawaban hari ini, bukan minggu depan.`,`${t(ev.idName,ev.title)} demands an answer today, not next week.`];
  }
  if(G.encounter?.type==='rest') return ['Tarik napas. Republik yang lelah membuat keputusan yang buruk.','Take a breath. A tired republic makes bad decisions.'];
  if(G.reward) return ['Satu kartu baru, satu arah baru. Pilih yang paling kau butuhkan, bukan yang paling kau suka.','One new card, one new direction. Pick what you need most, not what you like most.'];
  if(G.enemy){
    const byKey={
      debt_mountain:['Utang tidak berteriak, tapi ia mencekik pelan pelan.','Debt does not shout, but it strangles slowly.'],
      governors_revolt:['Gubernur memberontak saat pusat terlihat lemah. Jangan beri mereka alasan.','Governors revolt when the center looks weak. Give them no reason.'],
      student_revolution:['Mahasiswa turun ke jalan bukan karena benci, tapi karena mereka masih peduli.','Students take to the streets not from hate, but because they still care.'],
      oligarch_ultimatum:['Oligark tidak meminta izin. Ia menagih.','The oligarch does not ask permission. He collects.'],
      xin_sea:['Laut utara bukan soal peta, tapi soal siapa yang berani bertahan.','The northern sea is not about maps, but about who dares to hold on.'],
      pandemic:['Wabah tidak peduli jabatan. Yang peduli hanya seberapa cepat kita bergerak.','A plague does not care about rank. It only cares how fast we move.'],
      pavora:['Pavora ingin pergi. Tugas kita membuatnya tetap ingin tinggal.','Pavora wants to leave. Our job is to make it want to stay.'],
      tairen:['Selat Tairen sempit, tapi gengsi di sana luas sekali.','The Tairen strait is narrow, but the pride there is very wide.']
    };
    // Alternate enemy quote and last-card quote so the line changes after
    // every card played and after every end turn (used + enemy.turn flips).
    const flip=(G.used.length+G.enemy.turn)%2;
    const cardQ=cardCategoryQuote(lastCard);
    if(flip===1&&cardQ) return cardQ;
    if(byKey[G.enemy.key]) return byKey[G.enemy.key];
    if(intent) return [`Musuh berikutnya: ${intent.label}. Siapkan jawaban sebelum ia menyerang.`,`Next enemy move: ${intent.label}. Prepare an answer before it strikes.`];
  }
  if(G.stats.trust<=20) return ['Kepercayaan publik menipis. Satu janji yang ditepati lebih berharga dari sepuluh pidato.','Public trust is thinning. One promise kept is worth more than ten speeches.'];
  if(G.stats.unity<=20) return ['Republik ini retak dari dalam. Perbaiki persatuan dulu sebelum melawan musuh luar.','This republic is cracking from within. Repair unity first before fighting outside enemies.'];
  if(G.stats.eco<=20) return ['Ekonomi lesu, dan rakyat merasakannya sebelum angka di laporan.','The economy is weak, and the people feel it before the numbers in the report.'];
  if(G.stats.debt>=80) return ['Utang sudah di leher. Setiap belanja sekarang harus punya alasan yang kuat.','Debt is already at our neck. Every expense now needs a strong reason.'];
  if(G.stats.corr>=80) return ['Korupsi merayap ke semua meja. Bersihkan dari atas, atau ia membersihkan kita.','Corruption creeps onto every desk. Clean it from the top, or it will clean us out.'];
  if(G.budget<30) return ['Kas negara menipis. Jangan belanja seperti republik ini kaya.','The state coffers are thinning. Do not spend as if this republic were rich.'];
  if(lastCard){
    const q=cardCategoryQuote(lastCard);
    if(q) return q;
  }
  const defaults=[
    ['Satu keputusan dapat menyelamatkan republik, satu keputusan lain dapat merontokkannya.','One decision may save the republic; another may bring it down.'],
    ['Meja ini tidak pernah sepi. Setiap pagi ada krisis baru yang mengetuk.','This desk is never quiet. Every morning a new crisis knocks.'],
    ['Aku tidak butuh pujian. Aku butuh keputusan yang bisa dipertanggungjawabkan.','I do not need praise. I need decisions that can be accounted for.'],
    ['Catat baik baik. Sejarah tidak menilai niat, hanya hasil.','Note this well. History does not judge intentions, only results.']
  ];
  return defaults[G.turn%defaults.length];
}
function vardonoNote(){
  const lastCard=G.used?.length?C(G.used[G.used.length-1]):null;
  const flip=(G.used.length+(G.enemy?G.enemy.turn:0))%2;
  if(G.enemy?.key==='student_revolution'&&flip===0) return ['Dr. Tabe Bougendis meminta dialog dengan mahasiswa, bukan penangkapan.','Dr. Tabe Bougendis asks for dialogue with the students, not arrests.'];
  if(lastCard&&[9,10,11].includes(lastCard.id)&&flip===1) return ['Dr. Tabe Bougendis melaporkan dari Kementerian Pendidikan: program sekolah berjalan, tapi butuh anggaran lanjutan.','Dr. Tabe Bougendis reports from the Education Ministry: the school program is running, but it needs further budget.'];
  if(G.encounter?.event?.id==='junior_archive') return ['Arsip Aurora masih disengketakan. Rowivi Junior menunggu jawaban resmi.','The Aurora Archive is still disputed. Rowivi Junior awaits an official answer.'];
  if(G.enemy?.boss) return ['Seluruh kabinet siaga. Tidak ada yang pulang sebelum keputusan keluar.','The whole cabinet is on standby. No one goes home before a decision is made.'];
  if(G.budget<30) return ['Bendahara mengingatkan: kas negara menipis, pilih pengeluaran dengan hati hati.','The treasurer warns: state funds are thinning, choose spending carefully.'];
  const notes=[
    ['Kabinet menunggu di ruang sebelah.','The cabinet waits in the next room.'],
    ['Staf istana menyiapkan berkas untuk giliran berikutnya.','Palace staff prepare the files for the next turn.'],
    ['Arsip mencatat setiap keputusanmu hari ini.','The archive records every decision you make today.'],
    ['Laporan dari daerah masuk tiap pagi, tidak semuanya kabar baik.','Reports from the regions arrive every morning, and not all of them are good news.']
  ];
  return notes[(G.turn+1+G.used.length)%notes.length];
}
function ministerLine(){
  const lastCard=G.used?.length?C(G.used[G.used.length-1]):null;
  const evId=G.encounter?.event?.id||null;
  const lines={
    sitando:[
      ['Clara boleh bicara soal hutan, tapi kalau api sampai ke desa, tentaralah yang diminta maju duluan.','Clara may speak about forests, but when fire reaches the villages, soldiers are asked to move first.'],
      ['Hana benar soal Monmor, tapi perbatasan yang terbuka tetap butuh penjagaan, bukan hanya belas kasihan.','Hana is right about Monmor, but an open border still needs guards, not only compassion.'],
      ['Aku tidak membenci pengungsi, tapi perbatasan tanpa penjagaan dan tanpa pendataan adalah undangan masalah.','I do not hate refugees, but a border without guards and without registration is an invitation to trouble.'],
      ['Aku terbelah antara kesetiaan dan para perencana kudeta. Xoned pernah jadi atasanku, dan ia sudah lama memusuhi Vardono di militer.','I am torn between loyalty and the coup plotters. Xoned was once my superior, and he has long opposed Vardono in the military.']
    ],
    jamor:[
      ['Boersa boleh menuntut audit, tapi audit tanpa anggaran hanya jadi kertas. Tanyakan pada bendahara.','Boersa may demand an audit, but an audit without budget is only paper. Ask the treasurer.'],
      ['Talenta yang kabur itu bukan pergi karena gaji saja. Mereka pergi karena janji soal sekolah dan riset tidak pernah ditepati.','The talent leaving is not leaving only for pay. They leave because promises about schools and research were never kept.']
    ],
    boersa:[
      ['Sitando minta tentara, aku minta bukti. Pemasok katering yang meracuni anak itu harus diadili, bukan dilindungi kontrak.','Sitando asks for soldiers, I ask for evidence. The catering supplier that poisoned children must face trial, not hide behind a contract.'],
      ['Hana sudah lama memperingatkan soal Monmor. Kalau kali ini kita tutup mata lagi, jangan salahkan dia saat ia berteriak.','Hana warned about Monmor long ago. If we close our eyes again, do not blame her when she shouts.'],
      ['Hukum dan HAM kita terbelah di sini. Satu sisi menuntut perlindungan korban genosida, satu sisi menuntut keamanan warga sendiri.','Our law and human rights are split here. One side demands protection for genocide victims, the other demands security for our own citizens.']
    ],
    clara:[
      ['Kebakaran Kaldor ini bukan musibah tiba tiba. Ini tagihan dari Krisis Hutan Kaldor yang dulu kita tunda.','This Kaldor fire is not a sudden disaster. It is the bill from the Kaldor Forest Crisis we once postponed.'],
      ['Jamor Moet bilang ekonomi dulu, hutan belakangan. Lihat sekarang, asapnya menutup pelabuhan dan ekonomi ikut berhenti.','Jamor Moet says economy first, forests later. Look now, the smoke covers the harbor and the economy stops too.']
    ],
    hana:[
      ['Boersa bicara soal hukum, aku bicara soal nyawa. Pengungsi Monmor itu manusia, bukan angka di laporan Sitando.','Boersa speaks of law, I speak of lives. The Monmor refugees are people, not numbers in Sitando report.'],
      ['Clara menyelamatkan hutan, aku menyelamatkan orang. Tapi api Kaldor dan perang Monmor sama sama lahir dari negara yang menunda.','Clara saves forests, I save people. But the Kaldor fire and the Monmor war were both born from a state that postponed.'],
      ['Mereka korban genosida, bukan penyusup. Menolak mereka sama saja membiarkan pembantaian selesai di depan pintu kita.','They are genocide victims, not intruders. Turning them away is the same as letting the slaughter finish at our door.']
    ]
  };
  const names={sitando:'Sitando Sicis, Menteri Pertahanan',jamor:'Jamor Moet, Menteri Perdagangan',boersa:'Boersa Boeg, Menteri Hukum dan HAM',clara:'Clara Beatrice, Aktivis Lingkungan',hana:'Hana Moeg, Aktivis HAM'};
  const namesEn={sitando:'Sitando Sicis, Defense Minister',jamor:'Jamor Moet, Trade Minister',boersa:'Boersa Boeg, Law and Human Rights Minister',clara:'Clara Beatrice, Environmental Activist',hana:'Hana Moeg, Human Rights Activist'};
  if(evId==='refugees_monmor'){
    const k=['hana','sitando','boersa'][(G.turn+G.used.length)%3];
    const pair=lines[k][2];
    return [names[k],namesEn[k],pair[0],pair[1],k];
  }
  if(evId==='coup_military'){
    const pair=lines.sitando[3];
    return [names.sitando,namesEn.sitando,pair[0],pair[1],'sitando'];
  }
  let key;
  if(evId==='forest_fire') key='clara';
  else if(evId==='refugees_monmor'||G.enemy?.key==='student_revolution'||evId==='junior_archive') key='hana';
  else if(G.stats.corr>=70||evId==='parliament_split'||evId==='rowivi_network'||evId==='food_poisoning') key='boersa';
  else if(G.enemy?.boss||G.enemy?.elite||lastCard?.cat==='Military') key='sitando';
  else if(lastCard?.cat==='Economy'||lastCard?.cat==='Diplomacy'||G.budget<40||evId==='brain_drain') key='jamor';
  else if(lastCard?.cat==='Welfare') key='clara';
  else key=['sitando','jamor','boersa','clara','hana'][(G.turn+G.used.length)%5];
  const pair=lines[key][(G.turn+G.used.length)%2];
  return [names[key],namesEn[key],pair[0],pair[1],key];
}
function headline(){
  const evId=G.encounter?.event?.id||null;
  if(G.ended==='victory') return ['REPUBLIK BERTAHAN, VARDONO TETAP DI ISTANA','THE REPUBLIC ENDURES, VARDONO STAYS IN THE PALACE'];
  if(G.ended==='loss'){ const le=lossEnding(); return [le[0].toUpperCase(),le[1].toUpperCase()]; }
  if(G.enemy?.boss) return ['BOS TERAKHIR: NASIB REPUBLIK DITENTUKAN MALAM INI','FINAL BOSS: THE FATE OF THE REPUBLIC IS DECIDED TONIGHT'];
  if(evId==='coup_military') return ['KUDETA MILITER, TANK MENGEPUNG ISTANA','MILITARY COUP, TANKS SURROUND THE PALACE'];
  if(evId==='food_poisoning') return ['KERACUNAN MAKAN GRATIS, PEMASOK LAMA KEMBALI DIPERTANYAKAN','FREE MEALS POISONING, OLD SUPPLIER QUESTIONED AGAIN'];
  if(evId==='forest_fire') return ['KEBAKARAN HUTAN KALDOR, ASAP MENUTUP SAMORA','KALDOR FOREST FIRE, SMOKE COVERS SAMORA'];
  if(evId==='brain_drain') return ['KABUR AJA DULU, TALENTA MUDA TINGGALKAN BORESIA','JUST LEAVE FIRST, YOUNG TALENT LEAVES BORESIA'];
  if(evId==='refugees_monmor') return ['PENGUNGSI MONMOR: PROTES ANTI PENGUNGSI VS AKSI SOLIDARITAS','MONMOR REFUGEES: ANTI-REFUGEE PROTEST VS SOLIDARITY MARCH'];
  if(evId==='rowivi_network') return ['ROWIVI MINTA TINJAU PROYEK WARISAN DI SKYGLASS','ROWIVI DEMANDS REVIEW OF LEGACY PROJECT IN SKYGLASS'];
  if(evId==='junior_archive') return ['ROWIVI JUNIOR BEREBUT ARSIP AURORA','ROWIVI JUNIOR FIGHTS OVER THE AURORA ARCHIVE'];
  if(evId==='parliament_split') return ['DEWAN KAPAL TERBELAH, ANGGARAN DARURAT TERTAHAN','CHAMBER OF SHIPS SPLITS, EMERGENCY BUDGET STALLED'];
  if(G.enemy) return [`KRISIS: ${t(G.enemy.idName,G.enemy.name).toUpperCase()} MENYERANG, AP TERSISA ${G.ap}`,`CRISIS: ${t(G.enemy.idName,G.enemy.name).toUpperCase()} ATTACKS, ${G.ap} AP LEFT`];
  if(G.encounter?.type==='rest') return ['RUANG SUNYI, KABINET MENARIK NAPAS SEJENAK','QUIET CHAMBER, THE CABINET CATCHES ITS BREATH'];
  if(G.reward) return ['KRISIS SELESAI, KEBIJAKAN BARU MENANTI DIPILIH','CRISIS RESOLVED, A NEW POLICY AWAITS YOUR CHOICE'];
  if(G.stats.trust<=20) return ['KEPERCAYAAN PUBLIK ANJLOK, ISTANA DIMINTA BICARA','PUBLIC TRUST PLUNGES, THE PALACE IS ASKED TO SPEAK'];
  if(G.stats.eco<=20) return ['EKONOMI LESU, PASAR MENUNGGU KEPUTUSAN PRESIDEN','ECONOMY WEAK, MARKETS AWAIT THE PRESIDENT DECISION'];
  if(G.stats.unity<=20) return ['PERSATUAN RETAK, DAERAH MENUNTUT DIDENGAR','UNITY CRACKS, REGIONS DEMAND TO BE HEARD'];
  if(G.stats.debt>=80) return ['UTANG MENUMPUK, BENDAHARA PERINGATKAN KAS MENIPIS','DEBT PILES UP, TREASURER WARNS FUNDS ARE THINNING'];
  if(G.stats.corr>=80) return ['KORUPSI MERAYAP, BOERSA BOEG TUNTUT AUDIT TERBUKA','CORRUPTION CREEPS, BOERSA BOEG DEMANDS AN OPEN AUDIT'];
  if(G.budget<30) return ['KAS NEGARA MENIPIS, BELANJA DIPANGKAS','STATE FUNDS THINNING, SPENDING CUT'];
  const defaults=[
    ['VARDONO PIMPIN SIDANG PAGI, KABINET SIAGA','VARDONO LEADS THE MORNING SESSION, CABINET ON STANDBY'],
    ['PETA RUANGAN BERUBAH, JALUR BARU TERBUKA','ROOM MAP SHIFTS, NEW PATHS OPEN'],
    ['BORESIA MENANTI KEPUTUSAN BERIKUTNYA','BORESIA AWAITS THE NEXT DECISION']
  ];
  return defaults[G.turn%defaults.length];
}
function officeImg(){ if(G.ended==='loss') return 'vardono_sad.gif'; const _nt=vardonoNote(); if(_nt&&_nt[0]&&_nt[0].includes('Tabe')) return 'tabe_press.gif'; if(G.encounter?.event?.id==='coup_military'||G.enemy?.boss||G.stats.trust<=20||G.stats.eco<=20||G.stats.unity<=20) return 'vardono_angry.gif'; return G.enemy?'vardono_idle.png':'vardono_talking.gif'; }
function rightPanel(){ const q=vardonoQuote(), n=vardonoNote(), m=ministerLine(); const _mg=m[4]==='boersa'?'meet_boersa.gif':m[4]==='sitando'?'sitando_speech.gif':'cabinet_ministers.gif'; return `<aside class="stack fill"><section class="frame office"><div class="small">${h('KANTOR PRESIDEN','PRESIDENT\'S OFFICE')}</div><img src="assets/${officeImg()}?v=20261211-2326" alt="General Vardono"><b>${esc(G.president)}</b><div class="minister"><div class="small">${h('KABINET BERKATA','THE CABINET SAYS')}</div><img class="cabinet-gif${m[4]==='sitando'?' tall':''}" src="assets/${_mg}?v=20261211-2326" alt="Kabinet Boresia"><b>${esc(t(m[0],m[1]))}</b><div class="tiny">${esc(t(m[2],m[3]))}</div></div><div class="quote">${h('"'+q[0]+'"','"'+q[1]+'"')}</div><div class="tiny">${h(n[0],n[1])}</div></section>${page==='deck'?deckPanel():archivePanel()}</aside>`; }
function deckPanel(){ const ids=[...G.deck].sort((a,b)=>a-b); return `<section class="frame"><div class="section-title"><h2>${h('Isi Dek','Deck Contents')}</h2><span class="tiny">${ids.length} ${h('kartu','cards')}</span></div><div class="decklist">${ids.map(id=>`<div class="deckitem"><b>${esc(t(C(id).idName,C(id).name))}</b><br>${esc(t(...(CARD_LABEL[C(id).cat]||[C(id).cat,C(id).cat])))} · ${C(id).ap} AP</div>`).join('')}</div></section>`; }
function archivePanel(){ return `<section class="frame"><div class="section-title"><h2>${h('Arsip / Log','Archive / Log')}</h2></div><div class="log">${G.log.slice(0,8).map(x=>`<div class="logitem"><b>${h('Turn','Turn')} ${x.q}</b><span>${esc(t(x.id,x.en))}</span></div>`).join('')}</div></section>`; }
function pageBody(){ const hd=headline(); return `<main class="app">${header()}${nav()}<section class="main">${leftPanel()}${centerPanel()}${rightPanel()}</section><section class="frame footer-ticker"><img class="press-gif" src="assets/sunday_news.gif?v=20261211-2326" alt="">${h('KORAN BORESIA: ','BORESIA DAILY: ')}${esc(t(hd[0],hd[1]))} &nbsp;|&nbsp; ${esc(G.log[0]?t(G.log[0].id,G.log[0].en):h('Republik menunggu keputusanmu.','The republic awaits your decision.'))}</section></main>${overlayUI()}${rewardOverlay()}${rotateGate()}`; }
function overlayUI(){ if(overlay==='map') return mapModal(); if(overlay==='help') return helpModal(); if(overlay==='menu') return `<div class="overlay"><section class="modal"><h2>${h('Kembali ke menu?','Return to the menu?')}</h2><p>${h('Quick Run akan tetap tersimpan selama browser mengizinkan local storage.','The Quick Run will remain saved as long as the browser allows local storage.')}</p><div class="actions">${btn(h('Kembali ke menu','Return to menu'),'confirmMenu','primary')} ${btn(h('Batal','Cancel'),'close')}</div></section></div>`; if(G?.modal==='runWin') return `<div class="overlay disclaimer"><section class="modal disclaimer-modal"><p class="disclaimer-id">Kesamaan tokoh dan segala hal di dalamnya tidak terkait dengan kejadian di dunia nyata.</p><p class="disclaimer-en">Any resemblance of characters and everything within to real-world events is purely coincidental.</p><div class="actions">${btn(h('Run Baru','New Run'),'new','primary')} ${btn(h('Menu','Menu'),'menu')}</div></section></div>`; if(G?.modal==='runLoss'){ const le=lossEnding(); return `<div class="overlay"><section class="modal"><img src="assets/${lossGif()}?v=20261211-2326" alt="General Vardono" style="max-width:220px"><h2>${h(le[0],le[1])}</h2><p>${h(le[2],le[3])}</p><div class="actions">${btn(h('Coba lagi','Try again'),'new','primary')} ${btn(h('Menu','Menu'),'menu')}</div></section></div>`; } return ''; }
function render(){ document.documentElement.lang=lang; const app=$('#app'); audioOK()&&AudioFX.setScene(!G?'one_republic':G.enemy?'crisis':'presidential_desk'); if(!G){ app.innerHTML=titleUI()+overlayUI(); } else { app.innerHTML=pageBody(); } }
function act(a){ const [k,v]=a.split(':'); if(k==='lang'){ setLang(v); return; } if(k==='audio'){ audioOK()&&AudioFX.toggle(); render(); return; } if(k==='noop') return; if(k==='help'){ overlay='help'; render(); return; } if(k==='map'){ overlay='map'; render(); return; } if(k==='close'){ overlay=null; mapZoom=false; G && (G.modal=null); render(); return; } if(k==='menu'){ overlay='menu'; render(); return; } if(k==='confirmMenu'){ overlay=null; G && save(); G=null; render(); return; } if(k==='new'){ overlay=null; clearSave(); startRun(Date.now()>>>0); return; } if(k==='continue'){ overlay=null; resume(); return; } if(k==='save'){ save(); log('Game disimpan.','Game saved.'); render(); return; }
 if(k==='mapzoom'){ mapZoom=!mapZoom; render(); return; }
  if(!G) return; if(k==='page'){ page=v; render(); return; } if(k==='card'){ playCard(+v); return; } if(k==='end'){ endTurn(); return; } if(k==='reward'){ takeReward(+v); return; } if(k==='skip'){ skipReward(); return; } if(k==='event'){ chooseEventOption(v); return; } if(k==='eventSkip'){ skipEvent(); return; } if(k==='rest'){ restAction(v); return; } if(k==='path'){ choosePath(+v); return; }
}
document.addEventListener('click',e=>{ const t=e.target.closest('[data-act]'); if(t){ audioOK()&&AudioFX.unlock(); act(t.dataset.act);} });
document.addEventListener('keydown',e=>{ if(!G||!G.enemy) return; if(e.key>='1'&&e.key<='5') playCard(Number(e.key)-1); if(e.key.toLowerCase()==='e') endTurn(); });
window.BORESIA={get state(){return G}, startRun, resume, render, setLang, events:storyEvents, ministerLine, headline, debugPreview(){ if(!G) startRun(1337); if(G.nextChoices.length) choosePath(G.nextChoices[0]); if(G.nextChoices.length) choosePath(G.nextChoices[0]); }, choosePath, playCard, endTurn};
render();
