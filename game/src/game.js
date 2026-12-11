'use strict';
/* BORESIA 2027: Rooms of the Republic — game logic + UI
   Revisi 11 Des 2026: perbaikan bug, lore, dan tata letak gaya roguelike deckbuilder. */
const $ = s => document.querySelector(s);
const audioOK=()=>{ try{ return typeof AudioFX!=='undefined'&&!!AudioFX; }catch(e){ return false; } };
// Panggil AudioFX dengan aman: kalau audio/engine.js tidak ada atau error, game tetap jalan.
function sfx(method,...args){ if(!audioOK()) return; try{ const f=AudioFX[method]; if(typeof f==='function') f.apply(AudioFX,args); }catch(e){} }
const audioOn=()=>{ try{ return audioOK()&&!!AudioFX.enabled; }catch(e){ return false; } };
const SAVE_KEY='boresia2027.makefun.run.v1';
const LANG_KEY='boresia.lang';
const ASSET_V='20261211-fix';
let lang='id'; try{lang=localStorage.getItem(LANG_KEY)||'id'}catch(e){} if(!['id','en'].includes(lang))lang='id';
const t=(id,en)=>lang==='id'?id:en;
const h=(id,en)=>t(id,en);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const copy=o=>JSON.parse(JSON.stringify(o));
const C=id=>CARDS.find(c=>c.id===id);
const asset=f=>`assets/${f}?v=${ASSET_V}`;
// Gambar baru yang belum diunggah otomatis memakai gambar lama ini dulu.
const ART_FALLBACK={'pavora_leader.png':'event_pavora_independent.png','tairen_strait.png':'naval.png','singora_banker.png':'oligarch.png','shopkeeper.png':'cabinet_idle.gif','advisor_economist.png':'cabinet_ministers.gif','advisor_general.png':'sitando_speech.gif','advisor_diplomat.png':'meet_boersa.gif','advisor_activist.png':'forest_report.gif',
  'event_singora_accounts.gif':'meet_boersa.gif','event_nusara_drought.gif':'policy_13.png','event_sulvara_nickel.gif':'industry.png','event_faluvir_incident.gif':'policy_22.png','event_chip_shortage.gif':'naval.png','event_tolesi_resolution.gif':'event_pavora_independent.png'};
const STAT_KEYS=['eco','trust','unity','sov','welfare','corr','debt','inst','par','lib'];
const GOOD_STATS=['eco','trust','unity','sov','welfare','inst'];
const BAD_STATS=['corr','debt'];
const CARD_LABEL={Economy:['Ekonomi','Economy'],Welfare:['Kesejahteraan','Welfare'],Politics:['Politik','Politics'],Diplomacy:['Diplomasi','Diplomacy'],Unity:['Persatuan','Unity'],Military:['Militer','Military']};
const catLabel=c=>t(...(CARD_LABEL[c]||[c,c]));
const CAT_ICON={Economy:'$',Welfare:'+',Politics:'§',Diplomacy:'≈',Unity:'◎',Military:'#'};
const LABEL_BI={eco:['Ekonomi','Economy'],trust:['Kepercayaan publik','Public trust'],unity:['Persatuan nasional','National unity'],sov:['Kedaulatan','Sovereignty'],welfare:['Kesejahteraan','Welfare'],corr:['Korupsi','Corruption'],debt:['Tekanan utang','Debt pressure'],inst:['Institusi','Institutions'],par:['Parlemen','Parliament'],lib:['Kebebasan sipil','Civil liberties']};
const SHORT_BI={eco:['Ekonomi','Economy'],trust:['Percaya','Trust'],unity:['Persatuan','Unity'],sov:['Daulat','Sovereign'],welfare:['Sejahtera','Welfare'],corr:['Korupsi','Corrupt'],debt:['Utang','Debt'],inst:['Institusi','Instit.'],par:['Parlemen','Parliam.'],lib:['Sipil','Liberty']};
const labelStat=k=>t(...(LABEL_BI[k]||[k,k]));
const shortStat=k=>t(...(SHORT_BI[k]||[k,k]));
const fxstr=fx=>Object.entries(fx||{}).map(([k,v])=>`${labelStat(k)} ${v>0?'+':''}${v}`).join(' · ');
// Efek baik/buruk: untuk korupsi & utang, naik = buruk.
const fxGood=(k,v)=>BAD_STATS.includes(k)?v<0:(k==='par'||k==='lib'||GOOD_STATS.includes(k))?v>0:v>0;
const fxChips=fx=>Object.entries(fx||{}).map(([k,v])=>`<span class="chip ${fxGood(k,v)?'good':'bad'}">${esc(shortStat(k))} ${v>0?'+':''}${v}</span>`).join('');
const money=cost=>cost<0?`+${Math.abs(cost)}B`:cost===0?'0B':`-${cost}B`;
const btn=(text,act,cls='',disabled=false)=>`<button type="button" data-act="${act}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const roomIcon={crisis:'C',elite:'E',boss:'B',event:'?',rest:'R',shop:'$'};
const storyEvents=[
  {
    id:'rowivi_network',
    idName:'Jaringan Istana Tua', title:'The Old Palace Network',
    text:'Tahun 2027. Di Skyglass, kota pelabuhan Malukor, mantan presiden Rowivi, seorang marsekal udara pensiunan yang kini memimpin Forum Dermaga Utara, meminta hak meninjau proyek warisan Sunline Causeway. Dewan pelabuhan terbelah antara loyalis lama dan kabinet baru.',
    enText:'The year is 2027. In Skyglass, the port city of Malukor, former president Rowivi, a retired air marshal now leading the North Docks Forum, demands review rights over the Sunline Causeway legacy project. The harbor council is split between old loyalists and the new cabinet.',
    art:'event_rowivi_network.gif',
    a:{idLabel:'Audit proyek dan arsip',label:'Audit the project and archives',cost:3,fx:{inst:4,par:3,corr:-2}},
    b:{idLabel:'Rangkul forum Rowivi',label:'Court Rowivi\'s forum',cost:1,fx:{trust:2,par:4,inst:-3}}
  },
  {
    id:'junior_archive',
    idName:'Perebutan Arsip Aurora', title:'The Aurora Archive Dispute',
    text:'Di Arsip Aurora di Javerra, Rowivi Junior, putra mantan presiden Rowivi, berseteru dengan para kurator mengenai hak pengelolaan berkas proyek Nusara Grain Line, lumbung pangan warisan ayahnya. Perselisihan berputar pada kontrak koleksi, dukungan parlemen, dan catatan ekspedisi yang hilang.',
    enText:'At the Aurora Archive in Javerra, Rowivi Junior, son of former president Rowivi, clashes with curators over stewardship of the Nusara Grain Line records, his father\'s legacy food-storage project. The dispute centers on collection contracts, parliamentary backing, and missing expedition ledgers.',
    art:'event_archive_raid.gif',
    a:{idLabel:'Bentuk komisi arsip',label:'Form an archive commission',cost:2,fx:{inst:5,trust:2,par:-1}},
    b:{idLabel:'Tawar koalisi parlemen',label:'Broker a parliamentary bargain',cost:4,fx:{par:5,eco:1,trust:-2}}
  },
  {
    id:'parliament_split',
    idName:'Parlemen Terbelah', title:'Parliament Splits',
    text:'Pasal 88 Konstitusi Boresia memberi Parlemen hak menunda anggaran darurat. Faksi Perunggu, yang dekat dengan jaringan Rowivi, dan Faksi Batu saling menahan dukungan. Krisis bisa melambat bila kompromi dicapai.',
    enText:'Article 88 of the Boresian Constitution lets Parliament delay emergency appropriations. The Bronze Bloc, close to Rowivi\'s network, and the Stone Bloc are withholding support. A compromise could calm the crisis.',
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
    text:'Faksi jenderal yang dipimpin Jenderal Xobox Xoned menggerakkan tank ke istana dan merebut stasiun radio. Xoned adalah orang kepercayaan mantan presiden Rowivi dan sudah lama memusuhi Vardono di militer. Sitando Sicis terbelah antara kesetiaan pada presiden dan para perencana kudeta, karena Xoned pernah jadi atasannya. Jalanan sunyi, dan semua orang menunggu siapa yang bicara duluan di radio.',
    enText:'A faction of generals led by General Xobox Xoned moves tanks to the palace and seizes the radio station. Xoned is a trusted man of former president Rowivi and has long opposed Vardono in the military. Sitando Sicis is torn between loyalty to the president and the coup plotters, because Xoned was once his superior. The streets are silent, and everyone waits to hear who speaks first on the radio.',
    art:'event_coup.gif',
    a:{idLabel:'Negosiasi dengan para jenderal',label:'Negotiate with the generals',cost:5,fx:{unity:2,trust:-2,sov:-1}},
    b:{idLabel:'Lawan kudeta, kerahkan pasukan loyal',label:'Resist the coup, deploy loyal troops',note:['Pasukan loyal siaga: krisis berikutnya mulai dengan tekanan -3.','Loyal troops on standby: the next crisis starts with -3 pressure.'],cost:8,fx:{unity:-2,trust:3,eco:-2}}
  }
];
const regularEnemies=['debt_mountain','governors_revolt','student_revolution','oligarch_ultimatum','tairen','xin_sea'];
const eliteEnemies=['pandemic','pavora','singora_banker'];
const bossEnemy='dissolution';
const UPG=1000; // id kartu >= 1000 = versi upgrade (mis. 1018 = Komisi Antikorupsi+)
const baseId=id=>id>=UPG?id-UPG:id;
const isUp=id=>id>=UPG;
// Kartu lengkap, termasuk versi upgrade: tekanan +3 dan biaya anggaran -3.
function card(id){ const b=C(baseId(id)); if(!b) return null; if(!isUp(id)) return b; return {...b, id, base:b.id, up:true, dmg:(b.dmg||4)+3, cost:b.cost>0?Math.max(0,b.cost-3):b.cost, name:b.name+'+', idName:b.idName+'+'}; }
// Rantai lore: event lanjutan merujuk event asalnya.
const EVENT_CHAIN={food_poisoning:'school_meal_scandal',forest_fire:'kaldor_crisis',brain_drain:'talent_outflow',refugees_monmor:'voheng_refugees',junior_archive:'rowivi_network',coup_military:'parliament_split'};
// Efek visual 1-bit per event/musuh (CSS saja, tanpa gambar baru).
const VFX={forest_fire:'fx-fire',kaldor_crisis:'fx-fire',nusara_drought:'fx-heat',sulvara_nickel:'fx-coins',singora_accounts:'fx-ticker',school_meal_scandal:'fx-ticker',food_poisoning:'fx-ticker',faluvir_incident:'fx-static',chip_shortage:'fx-static',coup_military:'fx-glitch',parliament_split:'fx-ticker',refugees_monmor:'fx-rain',voheng_refugees:'fx-rain',brain_drain:'fx-drift',talent_outflow:'fx-drift',tolesi_resolution:'fx-ticker',rowivi_network:'fx-scan',junior_archive:'fx-scan',
  debt_mountain:'fx-coins',xin_sea:'fx-waves',tairen:'fx-waves',oligarch_ultimatum:'fx-static',student_revolution:'fx-rain',governors_revolt:'fx-scan',pandemic:'fx-pulse',pavora:'fx-drift',dissolution:'fx-glitch'};
const TICKER_TEXT={singora_accounts:['ASET PEJABAT DI SINGORA TERBONGKAR','OFFICIALS\' SINGORA ASSETS EXPOSED'],school_meal_scandal:['SKANDAL MAKAN SEKOLAH','SCHOOL MEAL SCANDAL'],food_poisoning:['PULUHAN ANAK KERACUNAN','DOZENS OF CHILDREN POISONED'],parliament_split:['PASAL 88: ANGGARAN TERTAHAN','ARTICLE 88: BUDGET STALLED'],tolesi_resolution:['TOLESI BAWA PAVORA KE FORUM REGIONAL','TOLESI TAKES PAVORA TO REGIONAL FORUM']};
// Dekret: benda pasif sepanjang run.
const DECREES={
  market:{n:['Tangan Pasar','Invisible Hand'],d:['Kartu Ekonomi +2 tekanan.','Economy cards +2 pressure.'],cat:'Economy'},
  social:{n:['Kontrak Sosial','Social Contract'],d:['Kartu Kesejahteraan +2 tekanan.','Welfare cards +2 pressure.'],cat:'Welfare'},
  blackbook:{n:['Buku Hitam','The Black Book'],d:['Kartu Politik +2 tekanan.','Politics cards +2 pressure.'],cat:'Politics'},
  sea:{n:['Doktrin Laut','Sea Doctrine'],d:['Kartu Diplomasi +2 tekanan.','Diplomacy cards +2 pressure.'],cat:'Diplomacy'},
  pact:{n:['Pakta Daerah','Regional Pact'],d:['Kartu Persatuan +2 tekanan.','Unity cards +2 pressure.'],cat:'Unity'},
  treasurer:{n:['Meja Bendahara','Treasurer\'s Desk'],d:['+8B setiap krisis teratasi.','+8B whenever a crisis is resolved.']},
  experts:{n:['Staf Ahli','Expert Staff'],d:['Tarik 6 kartu tiap giliran.','Draw 6 cards each turn.']},
  warroom:{n:['Ruang Situasi','Situation Room'],d:['Giliran pertama tiap krisis +1 AP. Lihat 2 langkah musuh.','First turn of each crisis +1 AP. See 2 enemy moves ahead.']},
  audit:{n:['Audit Permanen','Standing Audit'],d:['Korupsi -2 di awal setiap krisis.','Corruption -2 at the start of each crisis.']},
  spokes:{n:['Juru Bicara','Spokesperson'],d:['Main 3+ kartu dalam satu giliran: Percaya +1.','Play 3+ cards in one turn: Trust +1.']},
  reserve:{n:['Cadangan Devisa','Foreign Reserves'],d:['+3B di setiap akhir giliran.','+3B at the end of every turn.']},
  mandate:{n:['Mandat Rakyat','Popular Mandate'],d:['Kartu pertama tiap giliran +3 tekanan.','First card each turn +3 pressure.']}
};
// Penasihat: wajah untuk tiap dekret (gambar baru, ada cadangan bila belum diunggah).
const ADVISORS={
  economist:{name:'Dr. Anna Mohlon',role:['Ekonom Istana','Palace Economist'],art:'advisor_economist.png'},
  general:{name:'Jenderal Bram Kertajaya',role:['Penasihat Keamanan','Security Adviser'],art:'advisor_general.png'},
  diplomat:{name:'Duta Selma Arunika',role:['Diplomat Senior','Senior Diplomat'],art:'advisor_diplomat.png'},
  activist:{name:'Raka Purnama',role:['Aktivis Mahasiswa','Student Activist'],art:'advisor_activist.png'}
};
const DECREE_ADVISOR={market:'economist',treasurer:'economist',reserve:'economist',experts:'economist',warroom:'general',mandate:'general',pact:'general',sea:'diplomat',social:'activist',blackbook:'activist',audit:'activist',spokes:'activist'};
const decreeAdvisor=k=>ADVISORS[DECREE_ADVISOR[k]]||ADVISORS.economist;
// Penjaga Bursa Kebijakan.
const SHOPKEEPER={name:'Ratri Sembada',role:['Bendahara Bursa Kebijakan','Treasurer of the Policy Exchange'],art:'shopkeeper.png',lines:[['Semua kebijakan ada harganya, Jenderal. Saya cuma mencatat.','Every policy has a price, General. I just keep the books.'],['Diskon? Untuk republik, selalu ada... lain kali.','A discount? For the republic, always... next time.'],['Tanda tangan di sini. Kuitansinya menyusul.','Sign here. The receipt comes later.']]};
const decreeName=k=>DECREES[k]?t(...DECREES[k].n):k;
const decreeDesc=k=>DECREES[k]?t(...DECREES[k].d):'';
const hasDecree=k=>!!G?.decrees?.includes(k);
// Menteri pembuka: pilihan awal run, sebagian terbuka setelah pencapaian.
const MINISTERS=[
  {key:'jamor',name:'Jamor Moet',role:['Menteri Perdagangan','Trade Minister'],decree:'market',card:2,img:'jamor_talk.gif',line:['Pasar dulu, pidato belakangan.','Markets first, speeches later.']},
  {key:'boersa',name:'Boersa Boeg',role:['Menteri Hukum dan HAM','Law and Human Rights Minister'],decree:'blackbook',card:18,img:'meet_boersa.gif',line:['Aku minta bukti, bukan janji.','I ask for evidence, not promises.']},
  {key:'sitando',name:'Sitando Sicis',role:['Menteri Pertahanan','Defense Minister'],decree:'sea',card:25,img:'sitando_speech.gif',line:['Laut kita dijaga, bukan dirundingkan sambil tidur.','Our sea is guarded, not negotiated in our sleep.']},
  {key:'clara',name:'Clara Beatrice',role:['Aktivis Lingkungan','Environmental Activist'],decree:'social',card:12,img:'forest_report.gif',unlock:'win',line:['Hutan Kaldor masih menunggu janji kita.','The Kaldor forest still waits for our promise.']},
  {key:'hana',name:'Hana Moeg',role:['Aktivis HAM','Human Rights Activist'],decree:'pact',card:31,img:'hana_protest.gif',unlock:'boss',line:['Republik ini milik semua daerahnya.','This republic belongs to all its regions.']},
  {key:'tabe',name:'Dr. Tabe Bougendis',role:['Menteri Pendidikan','Education Minister'],decree:'experts',card:11,img:'tabe_press.gif',unlock:'score',line:['Sekolah yang kuat, republik yang kuat.','Strong schools, a strong republic.']}
];
const META_KEY='boresia.meta.v1';
function loadMeta(){ try{ return Object.assign({runs:0,wins:0,best:0,boss:0},JSON.parse(localStorage.getItem(META_KEY)||'{}')); }catch(e){ return {runs:0,wins:0,best:0,boss:0}; } }
function saveMeta(m){ try{ localStorage.setItem(META_KEY,JSON.stringify(m)); }catch(e){} }
function ministerUnlocked(m,meta=loadMeta()){ if(!m.unlock) return true; if(m.unlock==='win') return meta.wins>=1; if(m.unlock==='boss') return meta.boss>=1; if(m.unlock==='score') return meta.best>=1500; return false; }
function unlockHint(m){ return {win:h('Menangkan 1 run','Win 1 run'),boss:h('Capai bos terakhir','Reach the final boss'),score:h('Skor 1500+','Score 1500+')}[m.unlock]||''; }

let G=null, overlay=null, page='log', mapZoom=false, sheet=null, sel=null, picker=null, vfxQueue=[];
const typed={};

function rand(){G.rng=(Math.imul(G.rng,1664525)+1013904223)>>>0;return G.rng/4294967296;}
function pick(arr){return arr[Math.floor(rand()*arr.length)]}
function shuffle(arr){arr=[...arr]; for(let i=arr.length-1;i>0;i--){const j=Math.floor(rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr;}
function shuffleSeed(arr, holder){arr=[...arr]; for(let i=arr.length-1;i>0;i--){holder.rng=(Math.imul(holder.rng,1664525)+1013904223)>>>0; const j=Math.floor((holder.rng/4294967296)*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]];} return arr;}
// Run yang sudah kalah / tamat tidak disimpan, supaya Lanjutkan tidak membuka run mati.
function runFinished(st){ return !!st && (st.ended==='loss' || (st.ended==='victory' && !st.reward) || st.modal==='runWin' || st.modal==='runLoss'); }
const BACKUP_KEY='boresia2027.makefun.run.v1.bak'; // simpanan cadangan: bila kunci utama hilang/rusak waktu reload, run dipulihkan dari sini.
function save(){if(!G)return; if(runFinished(G)){ clearSave(); return; } let s; try{ s=JSON.stringify(G); }catch(e){ return; } try{localStorage.setItem(SAVE_KEY,s);}catch(e){} try{localStorage.setItem(BACKUP_KEY,s);}catch(e){}}
function loadOne(k){try{const x=JSON.parse(localStorage.getItem(k)||'null'); if(x&&x.version===3&&!runFinished(x)) return x;}catch(e){} return null;}
function load(){return loadOne(SAVE_KEY)||loadOne(BACKUP_KEY);}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch(e){} try{localStorage.removeItem(BACKUP_KEY)}catch(e){}}
// Simpan sekali lagi saat halaman disembunyikan (HP dikunci / pindah aplikasi), supaya reload sesudahnya tidak kehilangan run.
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&G&&!runFinished(G)) save(); });
window.addEventListener('pagehide',()=>{ if(G&&!runFinished(G)) save(); });
function log(id,en){G.log.unshift({q:G.turn,id,en}); if(G.log.length>80) G.log.pop();}
function setLang(v){lang=v; try{localStorage.setItem(LANG_KEY,lang)}catch(e){}; render();}
function newState(seed=Date.now()>>>0, ministerKey='jamor'){
  const m=MINISTERS.find(x=>x.key===ministerKey)||MINISTERS[0];
  const st={version:3,seed, rng:(seed||1)>>>0, turn:1, ap:5, budget:240, stats:{...STAT0, lib:72, par:61}, deck:[...STARTER, m.card], draw:[], hand:[], discard:[], exhaust:[], used:[], map:null, currentNodeId:0, nextChoices:[], enemy:null, encounter:null, reward:null, page:'desk', president:'General Vardono', saveStamp:Date.now(), log:[], ended:null, modal:null, storySeen:{}, eventChoice:{}, flags:{}, decrees:[m.decree], minister:m.key, metEnemies:{}, kills:0, elites:0, floorsCleared:0, turnPlays:[], shop:null, campaignLink:'campaign/index.html'};
  G=st; st.map=buildMap(); st.currentNodeId=st.map[0][0].id;
  return st;
}
// Peta 7 lantai, tipe ruangan diacak per run. Pola jalur: kolom 0->{0,1}, 1->{0,1,2}, 2->{1,2}.
function buildMap(){
  const rows=[['crisis'], shuffle(['crisis','event','crisis']), shuffle(['crisis',pick(['event','shop']),'elite']), shuffle(['rest',pick(['crisis','event']),'elite']), shuffle(['crisis',pick(['elite','event']),'shop']), shuffle(['rest',pick(['shop','event']),'rest']), ['boss']];
  let id=1; const map=rows.map((types,floor)=>types.map((type,col)=>({id:id++,floor,col,type,resolved:false,visited:false,next:[]})));
  for(let f=0;f<map.length-1;f++){
    const cur=map[f], nxt=map[f+1];
    cur.forEach((n,c)=>{
      if(cur.length===1||nxt.length===1){ n.next=nxt.map(x=>x.id); return; }
      const cols=c===0?[0,1]:c===1?[0,1,2]:[1,2]; n.next=cols.map(i=>nxt[i].id);
    });
  }
  return map;
}
function nodeById(id){for(const row of G.map){for(const n of row){if(n.id===id)return n;}} return null;}
function currentNode(){return nodeById(G.currentNodeId)}
const handSize=()=>hasDecree('experts')?6:5;
function deal(n=handSize()){while(G.hand.length<n){if(!G.draw.length){if(!G.discard.length)break;G.draw=shuffle(G.discard);G.discard=[];} G.hand.push(G.draw.shift());}}
// Setiap pertarungan dimulai dari dek penuh yang dikocok ulang (dulu kartu di tangan hilang saat menang).
function resetPiles(){ G.draw=shuffle(G.deck); G.discard=[]; G.hand=[]; }
function setAP(){G.ap=5; G.turnPlays=[];}
function modifyStats(fx){for(const [k,v] of Object.entries(fx||{})){if(k in G.stats){ const before=G.stats[k]; G.stats[k]=clamp(G.stats[k]+v); if(G.stats[k]!==before) vfxQueue.push({type:'stat',k,d:G.stats[k]-before}); }}}
function budgetAfter(cost){return G.budget-cost;}
function drawEncounter(type){
  let key;
  if(type==='boss') key=bossEnemy;
  else { const pool=(type==='elite'?eliteEnemies:regularEnemies).filter(k=>!G.metEnemies[k]); key=pick(pool.length?pool:(type==='elite'?eliteEnemies:regularEnemies)); }
  G.metEnemies[key]=true;
  const base=ENEMIES[key]; const floor=currentNode()?.floor||0;
  const enemy={key, name:base.name, idName:base.idName||base.name, art:base.art, desc:base.desc||base.enDesc||'', enDesc:base.enDesc||base.desc||'', aff:base.aff||[], preferred:base.preferred||[], intents:copy(base.intents||[]), turn:0, elite:type==='elite', boss:type==='boss'};
  enemy.max=Math.round(type==='boss'?base.hp*2.6+20:type==='elite'?base.hp*1.8+8+floor*3:base.hp*1.6+floor*3);
  // Rantai lore: keputusan di Rekening Singora memengaruhi Bankir Singora.
  if(key==='singora_banker'&&G.eventChoice?.singora_accounts==='a'){ enemy.max-=5; enemy.note=['Aset yang kamu sita di Rekening Singora melemahkannya: tekanan -5.','The assets you seized in the Singora Accounts weaken it: pressure -5.']; }
  if(key==='singora_banker'&&G.eventChoice?.singora_accounts==='b'){ enemy.max+=5; enemy.note=['Kesepakatan tertutupmu di Rekening Singora membuatnya makin kuat: tekanan +5.','Your quiet settlement in the Singora Accounts made it stronger: pressure +5.']; }
  // Serangan makin berat di lantai atas, di elite, dan di bos.
  enemy.power=(type==='elite'?1:0)+(type==='boss'?2:0)+(floor>=1?1:0)+(floor>=3?1:0)+(floor>=5?1:0);
  enemy.hp=enemy.max; return enemy;
}
function chooseEvent(){
  const seen=G.storySeen;
  const allIds=new Set([...storyEvents,...EVENTS].map(e=>e.id));
  // Lanjutan hanya muncul setelah event asalnya terjadi.
  const ready=e=>!seen[e.id]&&!(EVENT_CHAIN[e.id]&&allIds.has(EVENT_CHAIN[e.id])&&!seen[EVENT_CHAIN[e.id]]);
  const followUps=[...storyEvents,...EVENTS].filter(e=>ready(e)&&EVENT_CHAIN[e.id]);
  const specials=storyEvents.filter(ready);
  const generic=EVENTS.filter(ready);
  let ev;
  if(followUps.length && rand()<0.85) ev=copy(pick(followUps));
  else if(specials.length && (rand()<0.55||!generic.length)) ev=copy(pick(specials));
  else ev=copy(pick(generic.length?generic:specials.length?specials:EVENTS));
  seen[ev.id]=true;
  // Pengalaman: event asal ditangani dengan opsi A -> opsi A lanjutan lebih murah 2B.
  const origin=EVENT_CHAIN[ev.id];
  if(origin && G.eventChoice?.[origin]==='a' && ev.a){ ev.a.cost=Math.max(0,ev.a.cost-2); ev.veteran=origin; }
  return ev;
}
function startRun(seed, ministerKey){ newState(seed, ministerKey); sel=null; sheet=null; picker=null; const m=MINISTERS.find(x=>x.key===G.minister); enterNode(currentNode()); log(`Run dimulai di Boresia, tahun 2027. ${m.name} bergabung ke kabinet.`,`The run begins in Boresia, 2027. ${m.name} joins the cabinet.`); const meta=loadMeta(); meta.runs++; saveMeta(meta); save(); render(); sfx('play','start'); sfx('setScene','presidential_desk'); }
function resume(){const s=load(); if(s){G=s; G.eventChoice=G.eventChoice||{}; G.flags=G.flags||{}; G.decrees=G.decrees||[]; G.metEnemies=G.metEnemies||{}; G.turnPlays=G.turnPlays||[]; G.kills=G.kills||0; G.elites=G.elites||0; G.floorsCleared=G.floorsCleared||0; sel=null; picker=null; render(); sfx('setScene',G.enemy?'crisis':'presidential_desk');}}
function enterNode(node){
  node.visited=true; G.reward=null; G.modal=null; G.nextChoices=[]; G.hand=[]; G.ap=5; sel=null; picker=null; G.shop=null;
  if(node.type==='crisis'||node.type==='elite'||node.type==='boss'){
    G.enemy=drawEncounter(node.type); G.encounter={type:node.type};
    if(G.flags.loyalTroops){ G.enemy.hp=Math.max(1,G.enemy.hp-3); G.flags.loyalTroops=false; log('Pasukan loyal siaga: tekanan krisis -3.','Loyal troops on standby: crisis pressure -3.'); }
    if(hasDecree('audit')) modifyStats({corr:-2});
    resetPiles(); setAP(); if(hasDecree('warroom')) G.ap=6; deal();
    log(`Ruang ${roomName(node.type,'id')}: ${G.enemy.idName}.`,`${roomName(node.type,'en')} room: ${G.enemy.name}.`); if(G.enemy.note) log(G.enemy.note[0],G.enemy.note[1]); sfx('setScene','crisis');
  }else if(node.type==='event'){
    G.enemy=null; G.encounter={type:'event',event:chooseEvent()}; log(`Agenda nasional: ${G.encounter.event.idName}.`,`National agenda: ${G.encounter.event.title}.`); sfx('setScene','presidential_desk');
  }else if(node.type==='rest'){
    G.enemy=null; G.encounter={type:'rest'}; log('Ruang Sunyi Republik terbuka.','The Quiet Chamber opens.'); sfx('setScene','presidential_desk');
  }else if(node.type==='shop'){
    G.enemy=null; G.encounter={type:'shop'}; G.shop=makeShop(); log('Bursa Kebijakan dibuka.','The Policy Exchange opens.'); sfx('setScene','presidential_desk');
  }
}
function cardPrice(c){ return 18+c.ap*6+(c.dmg>=12?6:0); }
function makeShop(){
  const owned=new Set(G.deck.map(baseId));
  const cards=shuffle(CARDS.filter(c=>!owned.has(c.id))).slice(0,3).map(c=>({id:c.id,price:cardPrice(c),sold:false}));
  const dk=shuffle(Object.keys(DECREES).filter(k=>!hasDecree(k)))[0];
  return {cards, decree:dk?{key:dk,price:55,sold:false}:null, removePrice:30, removed:false};
}
function comboCount(c){ return (G.turnPlays||[]).filter(cat=>cat===c.cat).length; }
function strength(c){
  let d=c.dmg || 4;
  if(G&&G.enemy){
    if((G.enemy.aff||[]).includes(c.cat)) d += 3;
    if((G.enemy.preferred||[]).includes(baseId(c.id))) d += 4;
    if(G.enemy.elite) d += 1; if(G.enemy.boss) d += 1;
    d += 2*comboCount(c);
    if(!(G.turnPlays||[]).length && hasDecree('mandate')) d += 3;
  }
  for(const k of (G?.decrees||[])) if(DECREES[k]?.cat===c.cat) d += 2;
  return d;
}
function isEffective(c){ return !!(G&&G.enemy&&((G.enemy.aff||[]).includes(c.cat)||(G.enemy.preferred||[]).includes(baseId(c.id)))); }
function canPlay(c){ if(!G.enemy||!c) return false; if(c.ap>G.ap) return false; if(c.cost>0 && c.cost>G.budget) return false; return true; }
function reason(c){ if(!G.enemy) return ''; if(c.ap>G.ap) return h('AP kurang','Not enough AP'); if(c.cost>0 && c.cost>G.budget) return h('Anggaran kurang','Not enough budget'); return ''; }
function playCard(i){
  if(!G||G.ended||G.reward||!G.enemy) return; const id=G.hand[i]; const c=card(id); if(!c) return;
  if(!canPlay(c)){ vfxQueue.push({type:'deny',i}); render(); return; }
  const dmg=strength(c); const combo=comboCount(c);
  G.ap-=c.ap; G.budget=budgetAfter(c.cost); modifyStats(c.fx); G.enemy.hp=Math.max(0,G.enemy.hp-dmg); G.used.push(id); G.turnPlays.push(c.cat);
  const removed=G.hand.splice(i,1)[0]; G.discard.push(removed); sel=null;
  log(`${c.idName} dipakai: tekanan -${dmg}.`,`Played ${c.name}: pressure -${dmg}.`);
  vfxQueue.push({type:'hit',dmg,big:dmg>=12,eff:isEffective(c),combo,cat:c.cat});
  if(G.enemy.boss&&!G.enemy.phase2&&G.enemy.hp>0&&G.enemy.hp<=G.enemy.max/2){ G.enemy.phase2=true; log('Fase 2: Krisis Pembubaran mengamuk, semua serangannya +1.','Phase 2: the Dissolution rages, all its moves +1.'); vfxQueue.push({type:'stamp',text:h('FASE 2','PHASE 2'),bad:true}); }
  if(G.enemy.hp<=0){ winEncounter(); } else if(checkLoss()){ triggerLoss(); } else { save(); render(); sfx('play','card'); }
}
function winEncounter(){
  const node=currentNode(); node.resolved=true; G.floorsCleared=Math.max(G.floorsCleared,node.floor+1);
  let gain=18+(node.type==='elite'?6:0); if(hasDecree('treasurer')) gain+=8;
  G.kills++; if(node.type==='elite') G.elites++;
  let newDecree=null;
  if(node.type==='elite'){ const pool=Object.keys(DECREES).filter(k=>!hasDecree(k)); if(pool.length){ newDecree=pick(pool); G.decrees.push(newDecree); } }
  G.lastWin={name:G.enemy.idName,en:G.enemy.name,gain,boss:node.type==='boss',decree:newDecree};
  G.discard.push(...G.hand); G.hand=[];
  G.enemy=null; G.encounter={type:'victory',source:node.type}; G.budget=Math.min(999,G.budget+gain); G.reward=rewardChoices(); G.ap=0; sel=null;
  log(`Krisis teratasi (+${gain}B).${newDecree?' Dekret baru: '+DECREES[newDecree].n[0]+'.':''}`,`Crisis resolved (+${gain}B).${newDecree?' New decree: '+DECREES[newDecree].n[1]+'.':''}`);
  vfxQueue.push({type:'stamp',text:h('TERATASI','RESOLVED')});
  sfx('play','end'); sfx('setScene','presidential_desk'); if(node.type==='boss'){ G.ended='victory'; }
  save(); render();
}
function rewardChoices(){ const owned=new Set(G.deck.map(baseId)); const pool=shuffle(CARDS.filter(c=>!owned.has(c.id)).map(c=>c.id)); return pool.slice(0,3); }
function takeReward(id){ if(!G.reward?.includes(id)) return; G.deck.push(id); G.reward=null; log(`Kebijakan diperoleh: ${C(id).idName}.`,`Policy acquired: ${C(id).name}.`); if(G.ended==='victory'){ finishRun(); return; } prepareNextChoice(); save(); render(); }
function skipReward(){ if(!G.reward) return; G.reward=null; G.budget=Math.min(999,G.budget+5); log('Hadiah dilewati (+5B).','Reward skipped (+5B).'); if(G.ended==='victory'){ finishRun(); return; } prepareNextChoice(); save(); render(); }
function computeScore(win){ const good=GOOD_STATS.reduce((a,k)=>a+G.stats[k],0)/GOOD_STATS.length; return Math.max(0,Math.round(G.kills*100+G.elites*150+G.floorsCleared*60+(win?1000:0)+good*4+Math.min(G.budget,300)-Math.max(0,G.stats.corr-50)*3-Math.max(0,G.stats.debt-50)*3)); }
function recordRun(win){
  const meta=loadMeta(); const before=MINISTERS.filter(m=>ministerUnlocked(m,meta)).map(m=>m.key);
  const score=computeScore(win); if(win) meta.wins++; if(win||G.lossBoss||G.reachedBoss) meta.boss++; const best=score>meta.best; meta.best=Math.max(meta.best,score); saveMeta(meta);
  const unlocked=MINISTERS.filter(m=>ministerUnlocked(m,meta)&&!before.includes(m.key)).map(m=>m.name);
  G.summary={score,best:meta.best,newBest:best,unlocked,win};
}
function finishRun(){ G.encounter=null; G.reward=null; G.modal='runWin'; recordRun(true); clearSave(); vfxQueue.push({type:'stamp',text:h('REPUBLIK BERTAHAN','REPUBLIC ENDURES')}); render(); }
function prepareNextChoice(){ const node=currentNode(); G.encounter=null; G.shop=null; G.nextChoices=[...(node.next||[])]; G.floorsCleared=Math.max(G.floorsCleared,node.floor+1); }
function intentAt(offset=0){ if(!G.enemy||!G.enemy.intents.length) return null; const it=G.enemy.intents[(G.enemy.turn+offset) % G.enemy.intents.length]; const p=(G.enemy.power||0)+(G.enemy.phase2?1:0); if(!p) return it; const fx={}; for(const [k,v] of Object.entries(it.fx||{})) fx[k]=v+(v>0?p:-p); return {...it,fx}; }
const currentIntent=()=>intentAt(0);
function intentName(it,l=lang){ return it?(l==='id'?(it.idLabel||it.label):it.label):''; }
function intentWouldKill(it){ if(!it) return false; return Object.entries(it.fx||{}).some(([k,v])=>{ const nv=clamp((G.stats[k]??50)+v); return (GOOD_STATS.includes(k)&&nv<=0)||(BAD_STATS.includes(k)&&nv>=100); }); }
const fxPlain=(fx,i)=>Object.entries(fx||{}).map(([k,v])=>`${LABEL_BI[k]?LABEL_BI[k][i]:k} ${v>0?'+':''}${v}`).join(', ');
function endTurn(){
  if(!G||!G.enemy||G.reward||G.ended) return; const intent=currentIntent(); sel=null;
  if(hasDecree('spokes')&&(G.turnPlays||[]).length>=3){ modifyStats({trust:1}); }
  if(intent){ modifyStats(intent.fx); log(`Serangan musuh: ${intentName(intent,'id')} (${fxPlain(intent.fx,0)}).`,`Enemy move: ${intent.label} (${fxPlain(intent.fx,1)}).`); vfxQueue.push({type:'intent',name:intentName(intent)}); }
  if(hasDecree('reserve')) G.budget=Math.min(999,G.budget+3);
  G.enemy.turn++; if(checkLoss()){ triggerLoss(); return; }
  G.discard.push(...G.hand); G.hand=[]; setAP(); deal(); G.turn++; if(G.turn%2===0) G.budget=Math.min(999,G.budget+4); save(); render(); sfx('play','turn');
}
function checkLoss(){ return GOOD_STATS.some(k=>G.stats[k]<=0)||BAD_STATS.some(k=>G.stats[k]>=100)||G.budget<0; }
function lossCause(){ if(G.enemy?.boss||G.lossBoss) return 'boss'; if(G.stats.corr>=100) return 'corr'; if(G.stats.debt>=100) return 'debt'; if(G.budget<0) return 'debt'; return 'stat'; }
function triggerLoss(){ G.lossKey=G.enemy?G.enemy.key:null; G.lossBoss=!!G.enemy?.boss; G.lossCause=lossCause(); G.enemy=null; G.encounter=null; G.reward=null; G.nextChoices=[]; G.hand=[]; sel=null; picker=null; G.ended='loss'; G.modal='runLoss'; recordRun(false); clearSave(); vfxQueue.push({type:'stamp',text:h('RUNTUH','COLLAPSED'),bad:true}); render(); }
function chooseEventOption(key){
  if(!G||G.ended) return; const ev=G.encounter?.event; if(!ev) return; const opt=ev[key]; if(!opt) return; if(opt.cost>G.budget) return;
  G.budget-=opt.cost; modifyStats(opt.fx); G.eventChoice[ev.id]=key;
  if(ev.id==='coup_military'&&key==='b'){ G.flags.loyalTroops=true; log('Pasukan loyal tetap siaga untuk krisis berikutnya.','Loyal troops stay on standby for the next crisis.'); }
  if(checkLoss()){ triggerLoss(); return; }
  currentNode().resolved=true; log(`Event: ${ev.idName}, ${opt.idLabel||opt.label}.`,`Event: ${ev.title}, ${opt.label}.`); G.encounter=null; prepareNextChoice(); save(); render();
}
function skipEvent(){ if(G.encounter?.type!=='event') return; currentNode().resolved=true; log('Event dilewati tanpa keputusan.','Event skipped without a decision.'); G.encounter=null; prepareNextChoice(); save(); render(); }
function restAction(kind){
  if(G.encounter?.type!=='rest') return;
  if(kind==='upgrade'){ if(G.deck.some(id=>!isUp(id))){ picker='upgrade'; render(); } return; }
  if(kind==='purge'){ if(G.deck.length>8){ picker='purge'; render(); } return; }
  if(kind==='recover'){ modifyStats({trust:5,welfare:5,inst:3,corr:-2}); log('Istirahat memulihkan republik.','Rest restores the republic.'); }
  else if(kind==='budget'){ G.budget=Math.min(999,G.budget+30); log('Perbendaharaan darurat ditarik (+30B).','An emergency treasury draw is secured (+30B).'); }
  else return;
  finishRoom();
}
function upgradeCard(idx){ if(picker!=='upgrade'||G.encounter?.type!=='rest') return; const id=G.deck[idx]; if(id===undefined||isUp(id)) return; G.deck[idx]=id+UPG; picker=null; log(`Kebijakan diasah: ${C(id).idName}+.`,`Policy sharpened: ${C(id).name}+.`); vfxQueue.push({type:'stamp',text:h('DIASAH','UPGRADED')}); finishRoom(); }
function purgeCard(idx){ if(picker!=='purge'||G.encounter?.type!=='rest'||G.deck.length<=8) return; const id=G.deck[idx]; if(id===undefined) return; G.deck.splice(idx,1); picker=null; log(`Kebijakan dipangkas: ${card(id).idName}.`,`Policy purged: ${card(id).name}.`); finishRoom(); }
function buyCard(i){ const s=G.shop; if(!s) return; const it=s.cards[i]; if(!it||it.sold||G.budget<it.price) return; G.budget-=it.price; it.sold=true; G.deck.push(it.id); log(`Dibeli: ${C(it.id).idName} (-${it.price}B).`,`Bought: ${C(it.id).name} (-${it.price}B).`); save(); render(); }
function buyDecree(){ const s=G.shop; if(!s||!s.decree||s.decree.sold||G.budget<s.decree.price) return; G.budget-=s.decree.price; s.decree.sold=true; G.decrees.push(s.decree.key); log(`Dekret ditandatangani: ${DECREES[s.decree.key].n[0]}.`,`Decree signed: ${DECREES[s.decree.key].n[1]}.`); vfxQueue.push({type:'stamp',text:h('DEKRET','DECREE')}); save(); render(); }
function removeCard(idx){ const s=G.shop; if(picker!=='remove'||!s||s.removed||G.deck.length<=8||G.budget<s.removePrice) return; const id=G.deck[idx]; if(id===undefined) return; G.deck.splice(idx,1); G.budget-=s.removePrice; s.removed=true; picker=null; log(`Kebijakan dicabut: ${card(id).idName} (-${s.removePrice}B).`,`Policy revoked: ${card(id).name} (-${s.removePrice}B).`); save(); render(); }
function leaveShop(){ if(G.encounter?.type!=='shop') return; picker=null; finishRoom(); }
function finishRoom(){ if(checkLoss()){ triggerLoss(); return; } currentNode().resolved=true; G.encounter=null; picker=null; prepareNextChoice(); save(); render(); }
function choosePath(id){ if(!G) return; const node=nodeById(+id); if(!node||!G.nextChoices.includes(node.id)) return; G.currentNodeId=node.id; if(node.type==='boss') G.reachedBoss=true; sheet=null; enterNode(node); save(); render(); }
function roomName(type,l=lang){ const m={crisis:['Krisis','Crisis'],elite:['Elite','Elite'],boss:['Bos','Boss'],event:['Event','Event'],rest:['Istirahat','Rest'],shop:['Bursa','Exchange']}[type]; return m?(l==='id'?m[0]:m[1]):type; }
function roomHint(type){ return {crisis:h('Lawan krisis, pilih kartu baru','Fight a crisis, pick a new card'),elite:h('Lebih berat, hadiah dekret','Harder, wins a decree'),boss:h('Pertarungan terakhir','The final fight'),event:h('Keputusan cerita','A story decision'),rest:h('Pulihkan atau asah kartu','Recover or upgrade a card'),shop:h('Beli kartu atau dekret','Buy cards or a decree')}[type]||''; }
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
function cardCategoryQuote(c){
  if(!c) return null;
  const byCat={
    Economy:['Uang bergerak cepat. Keputusan yang lambat selalu kalah.','Money moves fast. A slow decision always loses.'],
    Welfare:['Rakyat tidak makan janji. Mereka makan hasil.','The people do not eat promises. They eat results.'],
    Politics:['Politik itu seni menahan semua pihak tetap di meja yang sama.','Politics is the art of keeping every side at the same table.'],
    Military:['Senjata menenangkan musuh, tapi tidak pernah menenangkan rakyat.','Weapons calm enemies, but they never calm the people.'],
    Diplomacy:['Diplomasi yang baik membuat musuh kemarin jadi teman besok.','Good diplomacy turns yesterday\'s enemy into tomorrow\'s friend.'],
    Unity:['Persatuan tidak bisa dipaksakan dari pusat. Ia dirawat dari daerah.','Unity cannot be forced from the center. It is tended from the regions.']
  };
  if(byCat[c.cat]) return byCat[c.cat];
  return [`${t(c.idName,c.name)} sudah dimainkan. Sekarang lihat apa yang berubah.`,`${t(c.idName,c.name)} is played. Now watch what changes.`];
}
function vardonoQuote(){
  const lastCard=G.used?.length?C(baseId(G.used[G.used.length-1])):null;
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
    if(intent) return [`Langkah musuh berikutnya: ${intent.idLabel||intent.label}. Siapkan jawaban sebelum ia menyerang.`,`Next enemy move: ${intent.label}. Prepare an answer before it strikes.`];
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
  const lastCard=G.used?.length?C(baseId(G.used[G.used.length-1])):null;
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
  const lastCard=G.used?.length?C(baseId(G.used[G.used.length-1])):null;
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
      ['Boersa bicara soal hukum, aku bicara soal nyawa. Pengungsi Monmor itu manusia, bukan angka di laporan Sitando.','Boersa speaks of law, I speak of lives. The Monmor refugees are people, not numbers in Sitando\'s report.'],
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
  else if(G.enemy?.boss||G.enemy?.elite||G.enemy?.key==='xin_sea'||G.enemy?.key==='tairen'||[24,26,30].includes(lastCard?.id)) key='sitando';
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
  if(evId==='parliament_split') return ['PARLEMEN TERBELAH, ANGGARAN DARURAT TERTAHAN','PARLIAMENT SPLITS, EMERGENCY BUDGET STALLED'];
  if(G.enemy) return [`KRISIS: ${t(G.enemy.idName,G.enemy.name).toUpperCase()} MENYERANG, AP TERSISA ${G.ap}`,`CRISIS: ${t(G.enemy.idName,G.enemy.name).toUpperCase()} ATTACKS, ${G.ap} AP LEFT`];
  if(G.encounter?.type==='rest') return ['RUANG SUNYI, KABINET MENARIK NAPAS SEJENAK','QUIET CHAMBER, THE CABINET CATCHES ITS BREATH'];
  if(G.reward) return ['KRISIS SELESAI, KEBIJAKAN BARU MENANTI DIPILIH','CRISIS RESOLVED, A NEW POLICY AWAITS YOUR CHOICE'];
  if(G.stats.trust<=20) return ['KEPERCAYAAN PUBLIK ANJLOK, ISTANA DIMINTA BICARA','PUBLIC TRUST PLUNGES, THE PALACE IS ASKED TO SPEAK'];
  if(G.stats.eco<=20) return ['EKONOMI LESU, PASAR MENUNGGU KEPUTUSAN PRESIDEN','ECONOMY WEAK, MARKETS AWAIT THE PRESIDENT\'S DECISION'];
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
/* ===================== UI ===================== */
const reduceMotion=()=>{ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };
const isTouch=()=>{ try{ return matchMedia('(pointer: coarse)').matches; }catch(e){ return false; } };
const PLACEHOLDER='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" shape-rendering="crispEdges"><defs><pattern id="d" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#f1f0e8"/><rect x="2" y="2" width="1" height="1" fill="#f1f0e8"/></pattern></defs><rect width="64" height="64" fill="#090909"/><rect width="64" height="64" fill="url(#d)" opacity=".5"/><rect x="20" y="20" width="24" height="24" fill="#090909" stroke="#f1f0e8"/><text x="32" y="38" font-family="monospace" font-size="16" text-anchor="middle" fill="#f1f0e8">?</text></svg>');
const img=(file,cls='',alt='')=>`<img class="${cls}" src="${asset(file)}" alt="${esc(alt)}"${ART_FALLBACK[file]?` data-alt="${ART_FALLBACK[file]}"`:''}>`;
const inCombat=()=>!!(G&&G.enemy&&!G.reward&&!G.ended);
const enemyName=e=>t(e.idName,e.name);
const cardName=c=>t(c.idName,c.name);
const totalFloors=()=>G?.map?.length||7;

function statBlock(k){ const v=G.stats[k]; const bad=BAD_STATS.includes(k); const warn=bad?v>=80:(GOOD_STATS.includes(k)&&v<=20); const lose=bad||GOOD_STATS.includes(k);
  return `<div class="stat${warn?' warn':''}" data-stat="${k}" title="${esc(labelStat(k))}${lose?' · '+(bad?h('kalah jika 100','lose at 100'):h('kalah jika 0','lose at 0')):''}"><span class="sl">${esc(shortStat(k))}</span><b>${v}</b><span class="bar${bad?' danger':''}"><i style="width:${v}%"></i></span></div>`; }
function statsGrid(){ return `<div class="stats">${STAT_KEYS.map(statBlock).join('')}</div>`; }

function roomMapSVG(big=false){
  const W=220,H=310,rows=G.map.length; const coords={}; const parts=[];
  G.map.forEach(row=>row.forEach((n,ci)=>{ coords[n.id]={x:W/2+(ci-(row.length-1)/2)*66, y:H-24-n.floor*((H-48)/(rows-1))}; }));
  const cur=currentNode();
  G.map.forEach(row=>row.forEach(n=>(n.next||[]).forEach(nx=>{ const a=coords[n.id],b=coords[nx]; const walked=n.visited&&nodeById(nx).visited; const open=n.id===cur.id&&G.nextChoices.includes(nx); parts.push(`<line class="edge${walked?' walked':''}${open?' open':''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`); })));
  G.map.forEach(row=>row.forEach(n=>{ const c=coords[n.id]; const isCur=n.id===G.currentNodeId; const choice=G.nextChoices.includes(n.id); const r=n.type==='boss'?17:13;
    const cls=['node','t-'+n.type,n.resolved?'done':'',isCur?'cur':'',choice?'choice':'',n.visited?'seen':''].join(' ');
    parts.push(`<g class="${cls}"${choice?` data-act="path:${n.id}" role="button" tabindex="0"`:''}><title>${esc(roomName(n.type))} · ${h('Lantai','Floor')} ${n.floor+1}</title>${isCur?`<circle class="ring" cx="${c.x}" cy="${c.y}" r="${r+5}"/>`:''}<circle cx="${c.x}" cy="${c.y}" r="${r}"/><text x="${c.x}" y="${c.y+4}" text-anchor="middle">${roomIcon[n.type]}</text></g>`); }));
  return `<svg class="roommap${big?' big':''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${h('Peta ruangan','Room map')}">${parts.join('')}</svg>`;
}
const mapLegend=()=>`<div class="legend">${['crisis','elite','event','rest','shop','boss'].map(k=>`<span><i class="lg t-${k}">${roomIcon[k]}</i>${esc(roomName(k))}</span>`).join('')}</div>`;

function topbar(){
  const node=currentNode();
  return `<header class="topbar"><div class="brand">${img('flag.png','flag')}<div><h1>BORESIA 2027</h1><span class="tiny">${h('Ruang-Ruang Republik','Rooms of the Republic')}</span></div></div>
  <div class="runinfo"><span class="ri-chip" title="${h('Lantai peta','Map floor')}"><small>${h('LANTAI','FLOOR')}</small><b>${node.floor+1}/${totalFloors()}</b></span><span class="ri-chip"><small>${h('GILIRAN','TURN')}</small><b>${G.turn}</b></span><span class="ri-chip${G.budget<30?' warn':''}" title="${h('Anggaran negara, miliar BOR. Kalah jika minus.','State budget in billions BOR. You lose below zero.')}"><small>${h('ANGGARAN','BUDGET')}</small><b>${G.budget}B</b></span><span class="ri-chip clickable" data-act="sheet:deck" title="${h('Lihat dek','View deck')}"><small>${h('DEK','DECK')}</small><b>${G.deck.length}</b></span><span class="ri-chip decrees-chip" title="${esc((G.decrees||[]).map(decreeName).join(', '))}"><small>${h('DEKRET','DECREES')}</small><b>${(G.decrees||[]).length}</b></span></div>
  <nav class="controls"><button type="button" class="phone-only" data-act="sheet:map">${h('Peta','Map')}</button><button type="button" class="phone-only" data-act="sheet:state">${h('Republik','Republic')}</button>${btn(h('Dunia','World'),'map','desk-only')}${btn('?','help','icon')}<span class="seg"><button type="button" class="lang" aria-pressed="${lang==='id'}" data-act="lang:id">ID</button><button type="button" class="lang" aria-pressed="${lang==='en'}" data-act="lang:en">EN</button></span>${btn(audioOn()?'♪':'♪×','audio','icon')}${btn(h('Menu','Menu'),'menu')}</nav></header>`;
}
function statStrip(){ return `<div class="statstrip" data-act="sheet:state">${STAT_KEYS.map(statBlock).join('')}</div>`; }
function leftPanel(){ const node=currentNode(); return `<aside class="left"><section class="frame mapbox"><div class="ttl"><h2>${h('Peta Ruangan','Room Map')}</h2><span class="tiny">${esc(roomName(node.type))} · ${node.floor+1}/${totalFloors()}</span></div>${roomMapSVG()}${mapLegend()}</section><section class="frame"><div class="ttl"><h2>${h('Stat Republik','Republic Stats')}</h2></div>${statsGrid()}<div class="tiny hint">${h('Kalah jika stat baik jatuh ke 0, atau Korupsi/Utang mencapai 100.','Lose if a good stat hits 0, or Corruption/Debt reaches 100.')}</div></section></aside>`; }
function decreeList(){ const d=G.decrees||[]; return d.length?`<ul class="decrees">${d.map(k=>{ const a=decreeAdvisor(k); return `<li>${img(a.art,'adv',a.name)}<div><b>${esc(decreeName(k))}</b><span>${esc(decreeDesc(k))}</span><small>${esc(a.name)} · ${esc(t(...a.role))}</small></div></li>`; }).join('')}</ul>`:`<div class="tiny">${h('Belum ada dekret.','No decrees yet.')}</div>`; }
function officeBlock(){ const q=vardonoQuote(), n=vardonoNote(), m=ministerLine(); const mg=m[4]==='boersa'?'meet_boersa.gif':m[4]==='sitando'?'sitando_speech.gif':m[4]==='clara'?'forest_report.gif':'cabinet_ministers.gif';
  return `<section class="frame office"><div class="ttl"><h2>${h('Kantor Presiden','President\'s Office')}</h2></div><div class="pres">${img(officeImg(),'portrait','General Vardono')}<div><b>${esc(G.president)}</b><q>${esc(t(q[0],q[1]))}</q></div></div><div class="cab">${img(mg,'cabpic','')}<div><small>${h('KABINET','CABINET')} · ${esc(t(m[0],m[1]))}</small><span>${esc(t(m[2],m[3]))}</span></div></div><div class="tiny note">${esc(t(n[0],n[1]))}</div></section>`; }
function rightPanel(){ return `<aside class="right">${officeBlock()}<section class="frame"><div class="ttl"><h2>${h('Dekret','Decrees')}</h2></div>${decreeList()}</section><section class="frame tabs-box"><div class="tabs"><button type="button" data-act="tab:log" aria-pressed="${page!=='deck'}">${h('Arsip','Log')}</button><button type="button" data-act="tab:deck" aria-pressed="${page==='deck'}">${h('Dek','Deck')} (${G.deck.length})</button></div><div class="scroll" data-keep="right-${page}">${page==='deck'?deckList(G.deck):logList()}</div></section></aside>`; }
function logList(){ return `<div class="log">${G.log.slice(0,30).map(x=>`<div class="logitem"><b>${h('G','T')}${x.q}</b><span>${esc(t(x.id,x.en))}</span></div>`).join('')}</div>`; }
function deckList(ids, act){ const list=ids.map((id,idx)=>({id,idx,c:card(id)})).filter(x=>x.c).sort((a,b)=>a.c.cat.localeCompare(b.c.cat)||baseId(a.id)-baseId(b.id));
  return `<div class="decklist">${list.map(x=>{ const tag=act?'button':'div'; return `<${tag} ${act?`type="button" data-act="${act}:${x.idx}"`:''} class="deckitem cat-${x.c.cat}${x.c.up?' up':''}"><span class="di-ic">${CAT_ICON[x.c.cat]||'·'}</span><b>${esc(cardName(x.c))}</b><span class="tiny">${x.c.ap} ${h('E','E')} · ${money(x.c.cost)} · ▼${x.c.dmg||4}</span></${tag}>`; }).join('')}</div>`; }

function cardHTML(id,i,mode){
  const c=card(id); if(!c) return '';
  const hand=mode==='hand'; const why=hand?reason(c):''; const base=c.dmg||4; const dmg=hand?strength(c):base+(G.decrees||[]).filter(k=>DECREES[k]?.cat===c.cat).length*2;
  const eff=hand&&isEffective(c); const combo=hand?comboCount(c):0;
  const cls=['card','cat-'+c.cat,c.up?'up':'',hand?(why?'unplayable':'playable'):'',hand&&sel===i?'sel':'',eff?'eff':''].join(' ');
  const act=hand?`card:${i}`:mode==='reward'?`reward:${id}`:'noop';
  return `<button type="button" class="${cls}" data-act="${act}" data-i="${i}" aria-label="${esc(cardName(c))}"><span class="c-top"><span class="c-ap" title="${h('Biaya energi','Energy cost')}">${c.ap}</span><span class="c-name">${esc(cardName(c))}</span></span><span class="c-art">${img(c.art)}<span class="c-cat" title="${esc(catLabel(c.cat))}">${CAT_ICON[c.cat]||'·'}</span><span class="c-dmg${dmg>base?' boost':''}" title="${h('Tekanan yang diberikan ke krisis','Pressure dealt to the crisis')}">▼${dmg}</span></span><span class="c-meta"><span>${esc(catLabel(c.cat))}</span><span class="c-cost${c.cost<0?' gain':''}">${money(c.cost)}</span></span><span class="c-text">${esc(t(c.text,c.enText))}</span><span class="c-fx">${fxChips(c.fx)}</span>${eff?`<span class="c-flag">${h('EFEKTIF','EFFECTIVE')}</span>`:''}${combo?`<span class="c-flag combo">${h('KOMBO','COMBO')} +${combo*2}</span>`:''}${why?`<span class="c-why">${esc(why)}</span>`:''}${hand?`<span class="c-key">${i+1}</span>`:''}</button>`;
}

function enemyZone(){ const e=G.enemy; const it=currentIntent(); const nx=hasDecree('warroom')?intentAt(1):null; const kill=intentWouldKill(it);
  const weak=(e.aff||[]).map(a=>`<span class="weak-tag">${CAT_ICON[a]||''} ${esc(catLabel(a))}</span>`).join('');
  const pref=(e.preferred||[]).map(id=>C(id)).filter(Boolean).map(c=>`<span class="weak-tag card-tag">${esc(cardName(c))}</span>`).join('');
  return `<div class="enemy-zone${e.boss?' boss':e.elite?' elite':''}">
  ${it?`<div class="intent${kill?' danger':''}"><span class="ik">${h('LANGKAH MUSUH BERIKUTNYA','ENEMY INTENT')}</span><b>${esc(intentName(it))}</b><span class="chips">${fxChips(it.fx)}</span>${kill?`<span class="warn">${h('BAHAYA: langkah ini bisa meruntuhkan republik','DANGER: this move can topple the republic')}</span>`:''}${nx?`<span class="next">${h('Sesudahnya','After that')}: ${esc(intentName(nx))}</span>`:''}</div>`:''}
  <div class="foe"><div class="foe-art">${img(e.art,'',enemyName(e))}</div><div class="foe-info"><span class="tag">${e.boss?h('BOS','BOSS'):e.elite?h('ELITE','ELITE'):h('KRISIS','CRISIS')}${e.phase2?' · '+h('FASE 2','PHASE 2'):''}</span><h2>${esc(enemyName(e))}</h2><div class="hp"><span class="bar big"><i style="width:${(e.hp/e.max)*100}%"></i></span><b>${e.hp}/${e.max}</b></div><span class="tiny">${h('Tekanan krisis. Turunkan ke 0 untuk menang.','Crisis pressure. Bring it to 0 to win.')}</span><p class="foe-desc">${esc(t(e.desc,e.enDesc))}</p>${weak||pref?`<div class="weak"><span class="tiny">${h('Lemah terhadap','Weak to')}:</span>${weak}${pref}</div>`:''}</div></div></div>`; }

function dock(){ if(!inCombat()) return ''; const playable=G.hand.some(id=>canPlay(card(id))); const sc=sel!=null?card(G.hand[sel]):null; const plays=(G.turnPlays||[]).length;
  return `<section class="dock"><div class="dockbar"><div class="energy" title="${h('Energi (AP) giliran ini','Energy (AP) this turn')}"><b>${G.ap}</b><span>/5</span><small>${h('ENERGI','ENERGY')}</small></div><button type="button" class="pile" data-act="sheet:draw" title="${h('Tumpukan tarik','Draw pile')}"><b>${G.draw.length}</b><small>${h('TARIK','DRAW')}</small></button><button type="button" class="pile" data-act="sheet:discard" title="${h('Tumpukan buang','Discard pile')}"><b>${G.discard.length}</b><small>${h('BUANG','DISCARD')}</small></button><div class="dockinfo">${sc?`<b>${esc(cardName(sc))}</b> · ${esc(t(sc.text,sc.enText))} ${reason(sc)?`<em>${esc(reason(sc))}</em>`:btn(h('Mainkan','Play'),'card:'+sel,'primary small')}`:plays?h(`${plays} kartu dimainkan. Kategori sama berturut-turut = kombo +2.`,`${plays} played. Same category again = combo +2.`):h('Mainkan kartu (klik / tombol 1-6), lalu Akhiri Giliran (E).','Play cards (click / keys 1-6), then End Turn (E).')}</div><button type="button" class="endturn primary${playable?'':' pulse'}" data-act="end">${h('Akhiri Giliran','End Turn')} <kbd>E</kbd></button></div><div class="hand${G.hand.length>5?' crowded':''}">${G.hand.map((id,i)=>cardHTML(id,i,'hand')).join('')}</div></section>`; }

function optionTile(ev,key,n){ const o=ev[key]; if(!o) return ''; const off=o.cost>G.budget; return `<button type="button" class="opt" data-act="event:${key}" ${off?'disabled':''}><span class="ok">${n}</span><b>${esc(t(o.idLabel||o.label,o.label))}</b><span class="cost${o.cost<0?' gain':''}">${money(o.cost)}</span><span class="chips">${fxChips(o.fx)}</span>${o.note?`<span class="tiny">${esc(t(o.note[0],o.note[1]))}</span>`:''}${key==='a'&&ev.veteran?`<span class="tiny vet">${h('Pengalaman dari keputusanmu sebelumnya: -2B','Experience from your earlier decision: -2B')}</span>`:''}${off?`<span class="tiny">${h('Anggaran kurang','Not enough budget')}</span>`:''}</button>`; }
function eventPanel(){ const ev=G.encounter.event; const second={refugees_monmor:'event_refugees_debate.gif',food_poisoning:'tabe_press.gif',forest_fire:'forest_report.gif'}[ev.id]; const origin=EVENT_CHAIN[ev.id];
  const oev=origin?(storyEvents.find(e=>e.id===origin)||EVENTS.find(e=>e.id===origin)):null;
  return `<div class="panel eventp"><div class="p-art">${img(ev.art||'event_naval_standoff.png')}${second?img(second,'second'):''}</div><div class="p-body"><span class="tag">${h('AGENDA NASIONAL','NATIONAL AGENDA')}</span><h2>${esc(t(ev.idName,ev.title))}</h2>${oev?`<span class="tiny chain">${h('Lanjutan dari','Follows')}: ${esc(t(oev.idName,oev.title))}</span>`:''}<p class="typed" data-tw="${esc(ev.id)}">${esc(t(ev.text,ev.enText))}</p><div class="opts">${optionTile(ev,'a',1)}${optionTile(ev,'b',2)}</div>${btn(h('Lewati','Skip')+' <kbd>S</kbd>','eventSkip','ghost')}</div></div>`; }
function restPanel(){ const canUp=G.deck.some(id=>!isUp(id));
  const tile=(k,n,title,desc,dis=false)=>`<button type="button" class="opt" data-act="rest:${k}" ${dis?'disabled':''}><span class="ok">${n}</span><b>${title}</b><span class="tiny">${desc}</span></button>`;
  return `<div class="panel restp"><div class="p-art">${img('public_square.gif')}</div><div class="p-body"><span class="tag">${h('ISTIRAHAT','REST')}</span><h2>${h('Ruang Sunyi Republik','The Quiet Chamber')}</h2><p>${h('Satu tindakan, lalu jalan lagi.','One action, then move on.')}</p><div class="opts four">${tile('recover',1,h('Pulihkan moral','Recover morale'),fxChips({trust:5,welfare:5,inst:3,corr:-2}))}${tile('budget',2,h('Dana darurat','Emergency funds'),'+30B')}${tile('upgrade',3,h('Asah kebijakan','Sharpen a policy'),h('Satu kartu: tekanan +3, biaya -3B','One card: +3 pressure, -3B cost'),!canUp)}${tile('purge',4,h('Pangkas kartu','Purge a card'),h('Buang satu kartu dari dek','Remove a card from the deck'),G.deck.length<=8)}</div></div></div>`; }
function shopPanel(){ const s=G.shop; const line=SHOPKEEPER.lines[(G.turn+currentNode().floor)%SHOPKEEPER.lines.length]; return `<div class="panel shopp"><div class="p-body wide"><div class="keeper">${img(SHOPKEEPER.art,'keeper-img',SHOPKEEPER.name)}<div><span class="tag">${h('BURSA KEBIJAKAN','POLICY EXCHANGE')}</span><h2>${h('Bursa Kebijakan','The Policy Exchange')}</h2><span class="tiny">${esc(SHOPKEEPER.name)} · ${esc(t(...SHOPKEEPER.role))}</span><q>${esc(t(...line))}</q><p>${h('Belanja dengan anggaran negara. Ingat: anggaran minus = kalah.','Spend the state budget. Remember: below zero = defeat.')} <b>${G.budget}B</b></p></div></div><div class="shoprow">${s.cards.map((it,i)=>`<div class="offer${it.sold?' sold':''}">${it.sold?`<div class="soldout">${h('TERJUAL','SOLD')}</div>`:cardHTML(it.id,i,'shop')}${it.sold?'':btn(`[${i+1}] ${h('Beli','Buy')} ${it.price}B`,'buy:'+i,'primary small',G.budget<it.price)}</div>`).join('')}<div class="offer side">${s.decree?`<div class="decree-offer${s.decree.sold?' sold':''}">${img(decreeAdvisor(s.decree.key).art,'adv',decreeAdvisor(s.decree.key).name)}<span class="tag">${h('DEKRET','DECREE')}</span><span class="tiny">${esc(decreeAdvisor(s.decree.key).name)}</span><b>${esc(decreeName(s.decree.key))}</b><span class="tiny">${esc(decreeDesc(s.decree.key))}</span>${s.decree.sold?`<span class="soldout">${h('DITANDATANGANI','SIGNED')}</span>`:btn(`[4] ${h('Tanda tangani','Sign')} ${s.decree.price}B`,'buyDecree','primary small',G.budget<s.decree.price)}</div>`:''}<div class="decree-offer"><span class="tag">${h('CABUT KARTU','REVOKE')}</span><span class="tiny">${h('Buang satu kartu lemah dari dek.','Remove a weak card from your deck.')}</span>${s.removed?`<span class="soldout">${h('SUDAH','DONE')}</span>`:btn(`${h('Cabut','Revoke')} ${s.removePrice}B`,'shopRemove','small',G.budget<s.removePrice||G.deck.length<=8)}</div></div></div>${btn(h('Tinggalkan bursa','Leave the exchange')+' <kbd>L</kbd>','leave','ghost')}</div></div>`; }
function victoryPanel(){ const w=G.lastWin||{}; return `<div class="panel winp"><div class="p-art">${img(w.boss?'event_naval_war.gif':'cabinet_idle.gif')}</div><div class="p-body"><span class="tag">${h('KRISIS TERATASI','CRISIS RESOLVED')}</span><h2>${esc(t(w.name||'',w.en||''))}</h2><p>+${w.gain||0}B ${h('masuk kas negara.','added to the treasury.')}</p></div></div>`; }
function choosePanel(){ const node=currentNode(); return `<div class="panel choosep"><div class="p-body wide"><span class="tag">${h('LANTAI','FLOOR')} ${node.floor+2}/${totalFloors()}</span><h2>${h('Pilih ruangan berikutnya','Choose the next room')}</h2><div class="room-tiles">${G.nextChoices.map((id,i)=>{ const n=nodeById(id); return `<button type="button" class="room-tile t-${n.type}" data-act="path:${id}"><span class="ri">${roomIcon[n.type]}</span><b>${esc(roomName(n.type))}</b><span class="tiny">${esc(roomHint(n.type))}</span><kbd>${i+1}</kbd></button>`; }).join('')}</div><div class="choose-map">${roomMapSVG(true)}</div></div></div>`; }
function stage(){ let body='';
  if(G.enemy) body=enemyZone();
  else if(G.encounter?.type==='event') body=eventPanel();
  else if(G.encounter?.type==='rest') body=restPanel();
  else if(G.encounter?.type==='shop') body=shopPanel();
  else if(G.encounter?.type==='victory') body=victoryPanel();
  else if(G.nextChoices.length) body=choosePanel();
  const fxKey=G.enemy?.key||G.encounter?.event?.id; const fx=VFX[fxKey]||''; const tick=TICKER_TEXT[fxKey];
  const q=vardonoQuote();
  return `<section class="stage ${fx}"><div class="fxlayer" aria-hidden="true"></div>${tick?`<div class="ticker-band" aria-hidden="true"><span>${(esc(t(...tick))+' · ').repeat(4)}</span></div>`:''}${body}<div class="advisor">${img(officeImg(),'mini','')}<span>${esc(t(q[0],q[1]))}</span></div></section>`; }
function tickerBar(){ const hd=headline(); return `<footer class="newsbar">${img('sunday_news.gif','press','')}<b>${h('KORAN BORESIA','BORESIA DAILY')}:</b> <span>${esc(t(hd[0],hd[1]))}</span><span class="sep">|</span><span>${esc(G.log[0]?t(G.log[0].id,G.log[0].en):h('Republik menunggu keputusanmu.','The republic awaits your decision.'))}</span></footer>`; }
function phoneTabs(){ return `<nav class="phonetabs"><button type="button" data-act="sheet:map">${h('Peta','Map')}</button><button type="button" data-act="sheet:state">${h('Republik','Republic')}</button><button type="button" data-act="sheet:office">${h('Istana','Palace')}</button><button type="button" data-act="sheet:deck">${h('Dek','Deck')}</button><button type="button" data-act="sheet:log">${h('Arsip','Log')}</button></nav>`; }
function gameUI(){ return `<main class="app${inCombat()?' combat':''}">${topbar()}${statStrip()}${leftPanel()}${stage()}${rightPanel()}${dock()}${tickerBar()}${phoneTabs()}</main>`; }

function modal(inner,cls=''){ return `<div class="overlay"><section class="modal ${cls}" role="dialog" aria-modal="true">${inner}</section></div>`; }
function sheetUI(){ if(!sheet||!G) return ''; let title='',body='';
  if(sheet==='map'){ title=h('Peta Ruangan','Room Map'); body=roomMapSVG(true)+mapLegend(); }
  else if(sheet==='state'){ title=h('Stat Republik','Republic Stats'); body=statsGrid()+`<h3>${h('Dekret','Decrees')}</h3>`+decreeList(); }
  else if(sheet==='office'){ title=h('Istana','Palace'); body=officeBlock(); }
  else if(sheet==='deck'){ title=`${h('Dek','Deck')} (${G.deck.length})`; body=deckList(G.deck); }
  else if(sheet==='draw'){ title=`${h('Tumpukan tarik','Draw pile')} (${G.draw.length}) · ${h('urutan disembunyikan','order hidden')}`; body=deckList(G.draw); }
  else if(sheet==='discard'){ title=`${h('Tumpukan buang','Discard pile')} (${G.discard.length})`; body=deckList(G.discard); }
  else if(sheet==='log'){ title=h('Arsip','Log'); body=logList(); }
  return `<div class="overlay sheet-ov" data-act="closeSheet"><section class="sheet" data-act="noop"><div class="ttl"><h2>${title}</h2>${btn('×','closeSheet','icon')}</div><div class="scroll" data-keep="sheet-${sheet}">${body}</div></section></div>`; }
function pickerUI(){ if(!picker||!G) return ''; const cfg={upgrade:[h('Asah satu kebijakan','Sharpen one policy'),h('Tekanan +3, biaya anggaran -3B. Kartu yang sudah diasah ditandai +.','Pressure +3, budget cost -3B. Sharpened cards are marked +.')],purge:[h('Pangkas satu kartu','Purge one card'),h('Kartu dibuang permanen dari dek run ini.','The card leaves this run\'s deck for good.')],remove:[h('Cabut satu kartu','Revoke one card'),`${G.shop?.removePrice||30}B`]}[picker];
  const ids=G.deck.map((id,idx)=>({id,idx})).filter(x=>picker!=='upgrade'||!isUp(x.id));
  return modal(`<h2>${cfg[0]}</h2><p class="tiny">${cfg[1]}</p><div class="pickgrid scroll" data-keep="picker">${ids.map(x=>{ const c=card(x.id); const up=picker==='upgrade'?card(x.id+UPG):null; return `<button type="button" class="pickitem cat-${c.cat}" data-act="pick:${x.idx}"><span class="di-ic">${CAT_ICON[c.cat]||'·'}</span><b>${esc(cardName(c))}</b><span class="tiny">${c.ap}E · ${money(c.cost)} · ▼${c.dmg||4}${up?` → ▼${up.dmg} · ${money(up.cost)}`:''}</span></button>`; }).join('')}</div><div class="actions">${btn(h('Batal','Cancel')+' <kbd>Esc</kbd>','pickCancel')}</div>`,'wide'); }
function rewardUI(){ if(!G?.reward) return ''; const w=G.lastWin||{}; return modal(`<span class="tag">${h('KRISIS TERATASI','CRISIS RESOLVED')} · +${w.gain||0}B</span><h2>${h('Pilih satu kebijakan baru','Choose one new policy')}</h2>${w.decree?`<div class="decree-get">${img(decreeAdvisor(w.decree).art,'adv',decreeAdvisor(w.decree).name)}<b>${h('Dekret baru','New decree')}: ${esc(decreeName(w.decree))}</b> <span class="tiny">${esc(decreeDesc(w.decree))}</span></div>`:''}<div class="reward-grid">${G.reward.map((id,i)=>cardHTML(id,i,'reward')).join('')}</div><div class="actions"><span class="tiny">${h('Tombol 1-3 untuk memilih','Keys 1-3 to pick')}</span>${btn(h('Lewati (+5B)','Skip (+5B)')+' <kbd>S</kbd>','skip')}</div>`,'wide reward'); }
function summaryBlock(){ const s=G.summary; if(!s) return ''; return `<div class="summary"><div><small>${h('SKOR','SCORE')}</small><b>${s.score}</b></div><div><small>${h('TERBAIK','BEST')}</small><b>${s.best}</b></div><div><small>${h('KRISIS','CRISES')}</small><b>${G.kills}</b></div><div><small>${h('LANTAI','FLOORS')}</small><b>${G.floorsCleared}/${totalFloors()}</b></div></div>${s.newBest?`<div class="tiny">${h('Rekor baru!','New record!')}</div>`:''}${s.unlocked.length?`<div class="unlock">${h('Menteri baru terbuka','New minister unlocked')}: <b>${esc(s.unlocked.join(', '))}</b></div>`:''}`; }
function helpModal(){ return modal(`<h2>${h('Cara bermain','How to play')}</h2><div class="help scroll"><p>${h('Kamu memimpin Boresia tahun 2027 melewati peta 7 lantai sampai bos terakhir, Krisis Pembubaran. Setiap pertarungan adalah krisis dengan nilai Tekanan. Turunkan ke 0 untuk menang.','You lead Boresia in 2027 across a 7-floor map up to the final boss, the Dissolution Crisis. Each fight is a crisis with a Pressure value. Bring it to 0 to win.')}</p><p>${h('Tiap giliran kamu mendapat 5 Energi dan menarik 5 kartu. Kartu memakai Energi, kadang memakai atau menambah Anggaran (B), memberi Tekanan ▼, dan mengubah stat republik.','Each turn you get 5 Energy and draw 5 cards. Cards cost Energy, sometimes spend or add Budget (B), deal Pressure ▼, and change the republic\'s stats.')}</p><p>${h('Lihat Langkah Musuh: itu yang terjadi saat kamu mengakhiri giliran. Kamu kalah jika stat baik jatuh ke 0, Korupsi atau Utang mencapai 100, atau anggaran minus.','Watch the Enemy Intent: it happens when you end your turn. You lose if a good stat hits 0, Corruption or Debt hits 100, or the budget goes negative.')}</p><p>${h('Bonus tekanan: kategori yang jadi kelemahan musuh +3, kartu yang disebut di kelemahan +4, kategori sama berturut-turut dalam satu giliran +2 per kartu (kombo), dan dekret.','Pressure bonuses: the enemy\'s weak category +3, a card named in its weaknesses +4, the same category again in one turn +2 per card (combo), and decrees.')}</p><p>${h('Ruangan: C krisis, E elite (menang = dekret baru), ? agenda nasional, R istirahat (pulihkan, dana, asah, pangkas), $ bursa (beli kartu, dekret, cabut kartu), B bos.','Rooms: C crisis, E elite (win = new decree), ? national agenda, R rest (recover, funds, sharpen, purge), $ exchange (buy cards, decrees, revoke a card), B boss.')}</p><p>${h('Skor dihitung dari krisis, elite, lantai, kemenangan, stat, dan anggaran. Skor dan kemenangan membuka menteri awal baru.','Score counts crises, elites, floors, victory, stats and budget. Scores and wins unlock new starting ministers.')}</p><p>${h('Mode kampanye panjang 2027–2045 tersedia terpisah dari build ini.','The long 2027–2045 campaign is available separately from this build.')}</p><p><b>${h('Keyboard','Keyboard')}:</b> ${h('1-6 mainkan kartu · E akhiri giliran · 1-3 pilih hadiah/ruangan · 1-2 opsi event · S lewati · L tinggalkan bursa · Esc tutup jendela.','1-6 play cards · E end turn · 1-3 pick reward/room · 1-2 event options · S skip · L leave exchange · Esc close windows.')}</p></div><div class="actions">${btn(h('Tutup','Close'),'close','primary')}</div>`); }
function mapModal(){ return modal(`<h2>${h('PETA BORESIA','MAP OF BORESIA')}</h2><img class="world-map" data-act="mapzoom" src="${asset('map.png')}" alt="${h('Peta Boresia','Map of Boresia')}" title="${h('Klik untuk memperbesar / memperkecil','Click to zoom in / out')}"><div class="tiny">${esc(REGIONS.map(r=>r[0]).join(' · '))}</div><div class="actions">${btn(h('Tutup','Close'),'close','primary')}</div>`,'map-modal'+(mapZoom?' zoom':'')); }
function menuModal(){ return modal(`<h2>${h('Menu','Menu')}</h2><div class="menu-col">${btn(h('Lanjut bermain','Resume'),'close','primary')}${btn(h('Simpan','Save'),'save')}${btn(h('Cara main','How to play'),'help')}${btn(h('Peta Boresia','Map of Boresia'),'map')}${btn(audioOn()?h('Suara: ON','Sound: ON'):h('Suara: OFF','Sound: OFF'),'audio')}${btn(h('Keluar ke menu utama','Quit to main menu'),'confirmMenu')}</div><p class="tiny">${h('Run tersimpan otomatis di browser ini selama local storage diizinkan.','The run saves automatically in this browser as long as local storage is allowed.')}</p>`); }
function ministerModal(){ const meta=loadMeta(); return modal(`<h2>${h('Pilih menteri pembuka','Choose your opening minister')}</h2><p class="tiny">${h('Menteri menentukan dekret awal dan satu kartu tambahan di dek.','The minister sets your starting decree and one extra card in your deck.')}</p><div class="ministers">${MINISTERS.map(m=>{ const ok=ministerUnlocked(m,meta); const c=C(m.card); return `<button type="button" class="minister${ok?'':' locked'}" data-act="${ok?'minister:'+m.key:'noop'}" ${ok?'':'disabled'}>${img(m.img,'mimg',m.name)}<b>${esc(m.name)}</b><span class="tiny">${esc(t(...m.role))}</span>${ok?`<span class="mline">"${esc(t(...m.line))}"</span><span class="chip good">${esc(decreeName(m.decree))}</span><span class="tiny">${esc(decreeDesc(m.decree))}</span><span class="tiny">+ ${esc(cardName(c))}</span>`:`<span class="lock">${h('TERKUNCI','LOCKED')}</span><span class="tiny">${unlockHint(m)}</span>`}</button>`; }).join('')}</div><div class="actions">${btn(h('Batal','Cancel'),'close')}</div>`,'wide'); }
function runEndModal(){
  if(G.modal==='runWin') return `<div class="overlay disclaimer"><section class="modal disclaimer-modal"><span class="stamp-static">${h('REPUBLIK BERTAHAN','REPUBLIC ENDURES')}</span>${summaryBlock()}<p class="disclaimer-id">Kesamaan tokoh dan segala hal di dalamnya tidak terkait dengan kejadian di dunia nyata.</p><p class="disclaimer-en">Any resemblance of characters and everything within to real-world events is purely coincidental.</p><div class="actions">${btn(h('Run Baru','New Run'),'new','primary')} ${btn(h('Menu','Menu'),'menu')}</div></section></div>`;
  if(G.modal==='runLoss'){ const le=lossEnding(); return modal(`${img(lossGif(),'endimg','General Vardono')}<span class="tag">${h('RUN RUNTUH','RUN COLLAPSED')}</span><h2>${esc(t(le[0],le[1]))}</h2><p>${esc(t(le[2],le[3]))}</p>${summaryBlock()}<div class="actions">${btn(h('Coba lagi','Try again'),'new','primary')} ${btn(h('Menu','Menu'),'menu')}</div>`,'endm'); }
  return ''; }
function overlayUI(){ if(overlay==='map') return mapModal(); if(overlay==='help') return helpModal(); if(overlay==='menu') return menuModal(); if(overlay==='minister') return ministerModal(); return ''; }
function titleUI(){ const meta=loadMeta(); const saved=load();
  return `<div class="title"><div class="title-box"><div class="hero">${img('event_naval_standoff.png','','')}<div class="fxlayer"></div></div><div class="title-copy"><span class="tiny">QUICK RUN · ROGUELIKE DECKBUILDER</span><span class="tiny">BUILD 12 DES 01.21 WIB</span><h1>BORESIA<br>2027</h1><h2>${h('RUANG-RUANG REPUBLIK','ROOMS OF THE REPUBLIC')}</h2><p>${h('Bangun dek kebijakan, hadapi krisis, pilih jalur di peta 7 lantai, kumpulkan dekret, dan selamatkan republik dari Krisis Pembubaran.','Build a policy deck, face crises, pick a path across a 7-floor map, collect decrees, and save the republic from the Dissolution Crisis.')}</p><div class="title-actions">${btn(h('Mulai Run','Start Run'),'new','primary big')}${btn(h('Lanjutkan','Continue'),'continue','',!saved)}${btn(h('Cara Main','How to Play'),'help')}${btn(h('Peta Boresia','Map of Boresia'),'map')}</div><div class="title-actions"><span class="seg"><button type="button" class="lang" aria-pressed="${lang==='id'}" data-act="lang:id">Indonesia</button><button type="button" class="lang" aria-pressed="${lang==='en'}" data-act="lang:en">English</button></span>${btn(audioOn()?h('Suara: ON','Sound: ON'):h('Suara: OFF','Sound: OFF'),'audio')}</div>${meta.runs?`<div class="meta tiny">${h('Run','Runs')}: ${meta.runs} · ${h('Menang','Wins')}: ${meta.wins} · ${h('Skor terbaik','Best score')}: ${meta.best}</div>`:''}</div></div></div>`; }

/* ---------- efek ---------- */
function runVfx(){ const q=vfxQueue; vfxQueue=[]; if(!q.length) return; const calm=reduceMotion(); const appEl=$('.app')||$('#app');
  const add=(parent,cls,html,ms=1100)=>{ if(!parent) return; const d=document.createElement('div'); d.className=cls; d.innerHTML=html; parent.appendChild(d); setTimeout(()=>d.remove(),calm?Math.min(ms,900):ms); };
  const bump=(el,cls,ms=500)=>{ if(!el||calm) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(()=>el.classList.remove(cls),ms); };
  let pops=0;
  for(const v of q){
    if(v.type==='hit'){ const z=$('.foe-art')||$('.stage'); const extra=[v.eff?h('EFEKTIF','EFFECTIVE'):'',v.combo?h('KOMBO x','COMBO x')+(v.combo+1):''].filter(Boolean).join(' · '); add(z,'pop'+(v.big?' big':''),`-${v.dmg}${extra?`<small>${extra}</small>`:''}`); bump($('.foe'),'hit',420); if(v.big) bump(appEl,'shake',450); }
    else if(v.type==='intent'){ add($('.stage'),'intent-flash',`<span>${esc(v.name)}</span>`,900); bump(appEl,'glitch',600); }
    else if(v.type==='stat'){ document.querySelectorAll(`[data-stat="${v.k}"]`).forEach(el=>{ const good=fxGood(v.k,v.d); bump(el,good?'up':'down',900); if(pops<4&&el.closest('.left,.statstrip')&&el.offsetParent!==null){ add(el,'spop '+(good?'good':'bad'),`${v.d>0?'+':''}${v.d}`,900); } }); pops++; }
    else if(v.type==='stamp'){ add(appEl,'stamp'+(v.bad?' bad':''),`<span>${esc(v.text)}</span>`,1300); }
    else if(v.type==='deny'){ bump(document.querySelector(`.hand .card[data-i="${v.i}"]`),'deny',400); }
  }
}
function runTypewriter(){ const el=$('.typed[data-tw]'); if(!el) return; const key=el.dataset.tw; if(typed[key]||reduceMotion()) return; typed[key]=true; const full=el.textContent; el.textContent=''; el.classList.add('typing'); let n=0; const tm=setInterval(()=>{ if(!el.isConnected){ clearInterval(tm); return; } n+=3; el.textContent=full.slice(0,n); if(n>=full.length){ clearInterval(tm); el.classList.remove('typing'); } },16); el.addEventListener('click',()=>{ n=full.length; },{once:true}); }

function rotateGate(){return `<div class="rotate-gate"><div class="panel"><svg viewBox="0 0 110 80" aria-hidden="true"><rect x="18" y="8" width="28" height="51" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="55" y="37" width="49" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M51 10Q80 4 83 29m-8-6 8 6 6-9" fill="none" stroke="currentColor" stroke-width="3"/></svg><div class="small">BORESIA 2027</div><h2>${h('Please play in landscape','Please play in landscape')}</h2><p>${h('Putar perangkat ke posisi horizontal agar UI statis dan seluruh meja taktis terlihat.','Rotate your device to horizontal so the static UI and full tactical desk remain visible.')}</p><div class="langs"><button data-act="lang:id">Indonesia</button><button data-act="lang:en">English</button></div></div></div>`}
function render(){
  document.documentElement.lang=lang; const app=$('#app'); if(!app) return;
  const keep={}; app.querySelectorAll('[data-keep]').forEach(el=>keep[el.dataset.keep]=el.scrollTop); const hand=app.querySelector('.hand'); const handX=hand?hand.scrollLeft:0;
  sfx('setScene',!G?'one_republic':G.enemy?'crisis':'presidential_desk');
  app.innerHTML=!G?titleUI()+overlayUI()+rotateGate():gameUI()+sheetUI()+pickerUI()+rewardUI()+runEndModal()+overlayUI()+rotateGate();
  app.querySelectorAll('[data-keep]').forEach(el=>{ if(keep[el.dataset.keep]) el.scrollTop=keep[el.dataset.keep]; }); const h2=app.querySelector('.hand'); if(h2&&handX) h2.scrollLeft=handX;
  runVfx(); runTypewriter();
}
function act(a){ const i=a.indexOf(':'); const k=i<0?a:a.slice(0,i), v=i<0?'':a.slice(i+1);
  if(k==='noop') return;
  if(k==='lang'){ setLang(v); return; } if(k==='audio'){ sfx('toggle'); render(); return; }
  if(k==='help'){ overlay='help'; render(); return; } if(k==='map'){ overlay='map'; render(); return; } if(k==='mapzoom'){ mapZoom=!mapZoom; render(); return; }
  if(k==='close'){ overlay=null; mapZoom=false; render(); return; }
  if(k==='new'){ overlay='minister'; render(); return; }
  if(k==='minister'){ overlay=null; clearSave(); startRun(Date.now()>>>0,v); return; }
  if(k==='continue'){ overlay=null; resume(); return; }
  if(k==='menu'){ if(G&&runFinished(G)){ G=null; overlay=null; render(); return; } overlay='menu'; render(); return; }
  if(k==='confirmMenu'){ overlay=null; sheet=null; picker=null; if(G) save(); G=null; render(); return; }
  if(!G) return;
  if(k==='save'){ save(); log('Game disimpan.','Game saved.'); overlay=null; render(); return; }
  if(k==='sheet'){ sheet=sheet===v?null:v; render(); return; } if(k==='closeSheet'){ sheet=null; render(); return; }
  if(k==='tab'){ page=v; render(); return; }
  if(k==='card'){ const n=+v; if(isTouch()&&sel!==n){ sel=n; render(); return; } playCard(n); return; }
  if(k==='end'){ endTurn(); return; } if(k==='reward'){ takeReward(+v); return; } if(k==='skip'){ skipReward(); return; }
  if(k==='event'){ chooseEventOption(v); return; } if(k==='eventSkip'){ skipEvent(); return; } if(k==='rest'){ restAction(v); return; }
  if(k==='pick'){ const n=+v; if(picker==='upgrade') upgradeCard(n); else if(picker==='purge') purgeCard(n); else if(picker==='remove') removeCard(n); return; }
  if(k==='pickCancel'){ picker=null; render(); return; }
  if(k==='buy'){ buyCard(+v); return; } if(k==='buyDecree'){ buyDecree(); return; } if(k==='shopRemove'){ if(G.shop&&!G.shop.removed&&G.deck.length>8&&G.budget>=G.shop.removePrice){ picker='remove'; render(); } return; } if(k==='leave'){ leaveShop(); return; }
  if(k==='path'){ choosePath(+v); return; }
}
document.addEventListener('click',e=>{ const el=e.target.closest('[data-act]'); if(!el||el.disabled) return; if(el.dataset.act==='closeSheet'&&el.classList.contains('sheet-ov')&&e.target!==el) return; sfx('unlock'); act(el.dataset.act); });
document.addEventListener('keydown',e=>{ if(e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key;
  if(k==='Escape'){ if(picker){ picker=null; } else if(overlay){ overlay=null; mapZoom=false; } else if(sheet){ sheet=null; } else if(sel!=null){ sel=null; } else return; render(); return; }
  if(!G||overlay||sheet||picker||G.modal) return; const n=/^[1-9]$/.test(k)?+k:0; const key=k.toLowerCase();
  if(inCombat()){ if(n&&n<=G.hand.length){ e.preventDefault(); playCard(n-1); } else if(key==='e'){ e.preventDefault(); endTurn(); } return; }
  if(G.reward){ if(n&&G.reward[n-1]!=null) takeReward(G.reward[n-1]); else if(key==='s') skipReward(); return; }
  const ty=G.encounter?.type;
  if(ty==='event'){ if(n===1) chooseEventOption('a'); else if(n===2) chooseEventOption('b'); else if(key==='s') skipEvent(); return; }
  if(ty==='rest'){ const m=['recover','budget','upgrade','purge'][n-1]; if(m) restAction(m); return; }
  if(ty==='shop'){ if(n>=1&&n<=3) buyCard(n-1); else if(n===4) buyDecree(); else if(key==='l') leaveShop(); return; }
  if(!G.encounter&&G.nextChoices.length&&n&&n<=G.nextChoices.length) choosePath(G.nextChoices[n-1]);
});
// Gambar yang tidak ditemukan diganti placeholder 1-bit, bukan ikon rusak.
document.addEventListener('error',e=>{ const el=e.target; if(!el||el.tagName!=='IMG') return; if(el.dataset.alt&&!el.dataset.fb){ el.dataset.fb='alt'; el.src=asset(el.dataset.alt); return; } if(el.dataset.fb!=='ph'){ el.dataset.fb='ph'; el.src=PLACEHOLDER; } },true);
window.BORESIA={get state(){return G}, startRun, resume, render, setLang, events:storyEvents, ministerLine, headline, choosePath, playCard, endTurn, card, debugPreview(){ if(!G) startRun(1337,'jamor'); if(G.nextChoices.length) choosePath(G.nextChoices[0]); }};
render();
