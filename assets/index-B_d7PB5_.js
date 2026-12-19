var Qe=Object.defineProperty;var Ke=(s,e,t)=>e in s?Qe(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t;var u=(s,e,t)=>Ke(s,typeof e!="symbol"?e+"":e,t);(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const r of n.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=t(a);fetch(a.href,n)}})();const Ue=480,Je=5,Ze=.8,se={name:"ООО «Северный Поток»",business:"Распределительный центр",category:"FMCG · бакалея и напитки"},xe={supervisor:1,receiver:1,driver:1,picker:1,shipper:1},J=[{id:"trial-shift",name:"Пробная смена",pallets:20,days:1,reward:11e4,capacity:12,description:"Одна смена, 20 паллет. Спокойный поток — знакомство с процессами и персоналом."},{id:"peak-week",name:"Пиковая неделя",pallets:72,days:3,reward:42e4,capacity:18,description:"Три дня, 72 паллеты. Плотный график поставок: возможны очереди на сборке."},{id:"import-contract",name:"Импортный контракт",pallets:130,days:5,reward:85e4,capacity:24,description:"Пять дней, 130 паллет. Крупный контракт с жёсткими сроками и высокой нагрузкой."}];function $e(s){return J.find(e=>e.id===s)??J[0]}const Z=[0,1,2,3,4],ae={0:"receiver",1:"driver",2:"picker",3:"supervisor",4:"shipper"},et={0:"Приёмка",1:"Размещение",2:"Сборка",3:"Упаковка и контроль",4:"Отгрузка"},ie={0:"Приёмка",1:"Размещение",2:"Сборка",3:"Упаковка",4:"Отгрузка"},G={0:"#4fc3f7",1:"#ffb74d",2:"#81c784",3:"#ba68c8",4:"#ff8a65"},tt={0:8,1:7,2:11,3:6,4:8},K={0:6,1:6,2:6,3:6,4:4},le={supervisor:"Супервайзер / упаковщик",receiver:"Приёмщик",driver:"Водитель погрузчика",picker:"Комплектовщик",shipper:"Отгрузчик"},je={supervisor:"Супервайзер",receiver:"Приёмщик",driver:"Погрузчик",picker:"Комплектовщик",shipper:"Отгрузчик"},Se={supervisor:1400,receiver:900,driver:1e3,picker:1100,shipper:900},st={supervisor:3500,receiver:2500,driver:3e3,picker:3e3,shipper:2500};function ke(s){return Math.round(Se[s]*2)}function me(s){return st[s]}const Oe=["receiver","driver","picker","supervisor","shipper"],Ne=240,at=.8,Ee=6e4,Fe=.55,it=.3,nt=.5,ne=3,re=3,ye=6,rt=18e3,lt=16e3,we=.06,ot=[{id:"storage",title:"Расширение склада",description:`+${ye} мест хранения за уровень.`,maxLevel:ne},{id:"training",title:"Обучение персонала",description:`−${Math.round(we*100)}% времени операций за уровень.`,maxLevel:re}];function fe(s){return rt*(s+1)}function ge(s){return lt*(s+1)}function dt(s,e){return s.capacity+ye*e}function ct(s,e=0){const t=Math.max(.5,1-we*e);return Math.round(tt[s]*t*10)/10}function Te(s){return s.reward/s.pallets}function ht(s,e){const t=Te(s);return e?t*Fe:t}function pt(s){return Te(s)*it}function ut(s){return Te(s)*nt}function ft(s,e){return Se[s]/60*e}function gt(){return{budget:Ee,revenue:0,penalties:0,salaries:0,storageCost:0,hiringCost:0,firingCost:0,upgradeCost:0,net:0,balance:Ee}}function j(s){return s.net=s.revenue-s.penalties-s.salaries-s.storageCost-s.hiringCost-s.firingCost-s.upgradeCost,s.balance=s.budget+s.net,s}function vt(s,e,t){const i=Math.max(0,Math.min(50,s/15e4*50)),a=e*35*t,n=t*15,r=Math.round(i+a+n);let l="D";return r>=85?l="S":r>=70?l="A":r>=55?l="B":r>=35&&(l="C"),{score:r,grade:l}}const bt={receiver:"П",driver:"В",picker:"К",supervisor:"С",shipper:"О"},Ie=[0,1,2,3,4];function w(s,e){const t=s.replace("#",""),i=parseInt(t,16),a=i>>16&255,n=i>>8&255,r=i&255;return`rgba(${a}, ${n}, ${r}, ${e})`}function mt(s){return Math.min(1,Math.max(0,s))}function R(s,e,t,i,a,n){const r=Math.min(n,i/2,a/2);s.beginPath(),s.roundRect(e,t,i,a,r)}class _t{constructor(e,t){u(this,"ctx");u(this,"width",960);u(this,"height",460);u(this,"dpr",1);u(this,"pulses",[]);u(this,"lastTraceIndex",0);u(this,"sim");this.canvas=e;const i=e.getContext("2d");if(!i)throw new Error("Canvas 2D недоступен в этом браузере");this.ctx=i,this.sim=t,this.resize()}setSimulation(e){this.sim=e,this.lastTraceIndex=0,this.pulses=[]}resize(){const e=this.canvas.getBoundingClientRect(),t=Math.max(320,Math.round(e.width||this.canvas.clientWidth||960)),i=Math.max(280,Math.round(e.height||this.canvas.clientHeight||460)),a=Math.min(window.devicePixelRatio||1,2);(this.width!==t||this.height!==i||this.dpr!==a)&&(this.width=t,this.height=i,this.dpr=a,this.canvas.width=Math.round(t*a),this.canvas.height=Math.round(i*a))}render(){this.resize();const e=this.ctx,{width:t,height:i}=this;e.setTransform(this.dpr,0,0,this.dpr,0,0),e.clearRect(0,0,t,i);const a=this.computeLayout(t,i);this.drawBackground(e,t,i),this.ingestTrace(a);for(const n of Ie)this.drawStageColumn(e,n,a);this.drawConnectors(e,a),this.drawStorage(e,a),this.drawPulses(e,a)}computeLayout(e,t){const a=t<360?78:Math.min(108,t*.21),n=14,r=t-14-a-10,l=Math.max(6,e*.009),h=(e-28-l*4)/5,d=Ie.map(p=>({x:14+p*(h+l),w:h})),c=r-n;return{pad:14,gap:l,colW:h,cols:d,mainTop:n,mainBottom:r,workerY:n+Math.min(64,c*.25),serviceY:n+c*.58,queueY:r-48,rackY:t-14-a,rackH:a}}drawBackground(e,t,i){const a=e.createLinearGradient(0,0,t,i);a.addColorStop(0,"#0e2c36"),a.addColorStop(.55,"#0b222b"),a.addColorStop(1,"#081a21"),e.fillStyle=a,e.fillRect(0,0,t,i),e.save(),e.strokeStyle="rgba(255, 255, 255, 0.03)",e.lineWidth=1;for(let r=0;r<t;r+=28)e.beginPath(),e.moveTo(r+.5,0),e.lineTo(r+.5,i),e.stroke();for(let r=0;r<i;r+=28)e.beginPath(),e.moveTo(0,r+.5),e.lineTo(t,r+.5),e.stroke();e.restore();const n=e.createRadialGradient(t*.12,0,0,t*.12,0,Math.max(t,i)*.55);n.addColorStop(0,"rgba(65, 211, 177, 0.09)"),n.addColorStop(1,"rgba(65, 211, 177, 0)"),e.fillStyle=n,e.fillRect(0,0,t,i)}drawStageColumn(e,t,i){const a=G[t],n=i.cols[t],r=i.mainBottom-i.mainTop,l=n.w<156,h=e.createLinearGradient(0,i.mainTop,0,i.mainBottom);h.addColorStop(0,w(a,.13)),h.addColorStop(1,w(a,.035)),R(e,n.x,i.mainTop,n.w,r,14),e.fillStyle=h,e.fill(),e.strokeStyle=w(a,.28),e.lineWidth=1,e.stroke();const d=l?10:12,c=n.x+12+d,p=i.mainTop+22;e.beginPath(),e.arc(c,p,d,0,Math.PI*2),e.fillStyle=a,e.fill(),e.fillStyle="#062028",e.font=`700 ${l?10:12}px "Inter", "Segoe UI", sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(String(t+1),c,p+.5),e.textAlign="left",e.fillStyle="rgba(234, 248, 245, 0.92)",e.font=`600 ${l?10:12}px "Inter", "Segoe UI", sans-serif`;const g=ie[t],v=c+d+7,m=n.x+n.w-v-8;e.save(),e.beginPath(),e.rect(v,i.mainTop+8,m,28),e.clip(),e.fillText(g,v,p-5),e.fillStyle="rgba(154, 190, 190, 0.75)",e.font=`500 ${l?8.5:9.5}px "Inter", "Segoe UI", sans-serif`,e.fillText(je[ae[t]],v,p+9),e.restore();const $=this.sim.workers.filter(f=>f.role===ae[t]).sort((f,I)=>f.id-I.id),S=6,C=$.slice(0,S),q=Math.max(C.length,1),A=Math.min(36,(n.w-18)/q),U=Math.min(14,A*.4,15),de=n.x+n.w/2-(C.length-1)*A/2;$.length===0&&(e.fillStyle="rgba(255, 138, 101, 0.85)",e.font='500 10px "Inter", "Segoe UI", sans-serif',e.textAlign="center",e.fillText("нет сотрудников",n.x+n.w/2,i.workerY)),C.forEach((f,I)=>{const _=de+I*A,W=i.workerY;e.beginPath(),e.arc(_,W,U+3.5,0,Math.PI*2),e.strokeStyle="rgba(255, 255, 255, 0.12)",e.lineWidth=3,e.stroke();let ce=0;if(f.job){const P=f.job;ce=mt((this.sim.time-P.start)/Math.max(.001,P.end-P.start)),e.beginPath(),e.arc(_,W,U+3.5,-Math.PI/2,-Math.PI/2+Math.PI*2*ce),e.strokeStyle=a,e.lineWidth=3,e.lineCap="round",e.stroke()}const he=!f.job&&f.pendingPack===null;if(e.beginPath(),e.arc(_,W,U,0,Math.PI*2),e.fillStyle=he?"#0c252d":"#0f303a",e.fill(),e.strokeStyle=he?w(a,.35):w(a,.95),e.lineWidth=1.5,e.stroke(),e.fillStyle=he?"rgba(232, 244, 242, 0.55)":"#effaf7",e.font=`700 ${Math.max(10,U*.95)}px "Inter", "Segoe UI", sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(bt[f.role]??"•",_,W+.5),f.pendingPack!==null||f.blocked!==null){const P=_+U+1,z=W-U-1;e.beginPath(),e.arc(P,z,5.5,0,Math.PI*2),e.fillStyle=f.blocked?"#ff6b6b":"#ffb74d",e.fill(),e.fillStyle="#062028",e.font='700 8px "Inter", "Segoe UI", sans-serif',e.fillText("!",P,z+.5)}const Y=Math.min(30,Math.max(18,A-6)),D=Math.min(24,Math.max(16,Y*.8)),pe=_-Y/2,ue=i.serviceY-D/2;if(f.job){const P=this.sim.pallets[f.job.pallet-1];this.drawPalletCard(e,pe,ue,Y,D,a,String(P.id));const z=Math.max(22,Y+4),Ae=_-z/2,Le=i.serviceY+D/2+6;R(e,Ae,Le,z,4,2),e.fillStyle="rgba(255, 255, 255, 0.12)",e.fill(),R(e,Ae,Le,Math.max(2,z*ce),4,2),e.fillStyle=a,e.fill()}else if(f.pendingPack!==null){const P=this.sim.pallets[f.pendingPack-1];R(e,pe,ue,Y,D,5),e.fillStyle="rgba(255, 183, 77, 0.14)",e.fill(),e.setLineDash([4,3]),e.strokeStyle="rgba(255, 183, 77, 0.9)",e.lineWidth=1.2,e.stroke(),e.setLineDash([]),e.fillStyle="#ffb74d",e.font=`700 ${Math.max(8,Y*.36)}px "Inter", "Segoe UI", sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(String(P.id),_,i.serviceY+.5),e.font='500 8px "Inter", "Segoe UI", sans-serif',e.fillText("ждёт",_,i.serviceY+D/2+10)}else R(e,pe,ue,Y,D,5),e.fillStyle="rgba(0, 0, 0, 0.12)",e.fill(),e.setLineDash([3,3]),e.strokeStyle="rgba(255, 255, 255, 0.08)",e.lineWidth=1,e.stroke(),e.setLineDash([])}),$.length>S&&(e.fillStyle="rgba(200, 228, 224, 0.75)",e.font='600 9px "Inter", "Segoe UI", sans-serif',e.textAlign="center",e.fillText(`+${$.length-S}`,n.x+n.w-12,i.workerY-U-4));const H=this.sim.queues[t],L=K[t];if(e.textAlign="left",e.textBaseline="alphabetic",e.fillStyle=H.length>=L?"rgba(255, 183, 77, 0.95)":"rgba(154, 190, 190, 0.8)",e.font=`500 ${l?9:10}px "Inter", "Segoe UI", sans-serif`,e.fillText(`Очередь ${H.length}/${L}`,n.x+11,i.queueY-10),t===0){let f=0;for(const I of this.sim.pallets)I.state==="yard"&&I.arrival<=this.sim.time+1e-6&&(f+=1);e.textAlign="right",e.fillStyle=f>0?"rgba(255, 183, 77, 0.9)":"rgba(154, 190, 190, 0.6)",e.fillText(`двор ${f}`,n.x+n.w-11,i.queueY-10),e.textAlign="left"}const y=L>6?2:3,E=Math.min(24,(n.w-16-(L-1)*y)/L),V=Math.min(22,E),N=L*E+(L-1)*y,F=n.x+(n.w-N)/2;for(let f=0;f<L;f++){const I=F+f*(E+y),_=i.queueY;if(R(e,I,_,E,V,4),e.fillStyle="rgba(0, 0, 0, 0.18)",e.fill(),e.strokeStyle="rgba(255, 255, 255, 0.09)",e.lineWidth=1,e.stroke(),f<H.length){const W=H[f];R(e,I+1.5,_+1.5,E-3,V-3,3),e.fillStyle=w(a,f===0?.95:.55),e.fill(),E>=15&&(e.fillStyle="#062028",e.font=`700 ${Math.max(7,E*.4)}px "Inter", "Segoe UI", sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(String(W.id),I+E/2,_+V/2+.5),e.textAlign="left",e.textBaseline="alphabetic")}}}drawPalletCard(e,t,i,a,n,r,l){const h=e.createLinearGradient(t,i,t+a,i+n);h.addColorStop(0,w(r,.95)),h.addColorStop(1,w(r,.6)),R(e,t,i,a,n,5),e.fillStyle=h,e.fill(),e.strokeStyle=w(r,.9),e.lineWidth=1,e.stroke(),e.strokeStyle="rgba(6, 32, 40, 0.28)",e.lineWidth=1,e.beginPath(),e.moveTo(t+a*.28,i+3),e.lineTo(t+a*.28,i+n-3),e.moveTo(t+a*.72,i+3),e.lineTo(t+a*.72,i+n-3),e.stroke(),e.fillStyle="#062028",e.font=`700 ${Math.max(8,a*.38)}px "Inter", "Segoe UI", sans-serif`,e.textAlign="center",e.textBaseline="middle",e.fillText(l,t+a/2,i+n/2+.5)}drawConnectors(e,t){const i=t.mainTop+(t.mainBottom-t.mainTop)*.5;for(let a=0;a<4;a++){const n=t.cols[a].x+t.cols[a].w,r=t.cols[a+1].x;if(r-n<3)continue;const l=(n+r)/2;e.strokeStyle="rgba(200, 232, 228, 0.26)",e.lineWidth=1.5,e.beginPath(),e.moveTo(n+1,i),e.lineTo(r-1,i),e.stroke(),e.beginPath(),e.moveTo(l+3.5,i),e.lineTo(l-2,i-3.5),e.lineTo(l-2,i+3.5),e.closePath(),e.fillStyle="rgba(200, 232, 228, 0.4)",e.fill()}}drawStorage(e,t){const{pad:i,rackY:a,rackH:n}=t,r=this.width-i*2;R(e,i,a,r,n,14),e.fillStyle="rgba(8, 28, 35, 0.86)",e.fill(),e.strokeStyle="rgba(255, 183, 77, 0.22)",e.lineWidth=1,e.stroke();const l=Math.max(1,this.sim.storageCapacity),h=Math.min(l,this.sim.storageUsed),d=this.sim.workers.filter(y=>y.blocked!==null).length,c=Math.min(186,Math.max(128,r*.23));e.textAlign="left",e.textBaseline="alphabetic",e.fillStyle="rgba(255, 183, 77, 0.9)",e.font='700 10.5px "Inter", "Segoe UI", sans-serif',e.fillText("СКЛАД · ХРАНЕНИЕ",i+16,a+24),e.fillStyle="rgba(236, 248, 245, 0.95)",e.font='700 18px "Inter", "Segoe UI", sans-serif',e.fillText(`${h} / ${l}`,i+16,a+49),e.fillStyle="rgba(154, 190, 190, 0.8)",e.font='500 10px "Inter", "Segoe UI", sans-serif',e.fillText("занято мест",i+16,a+63),d>0&&(e.fillStyle="rgba(255, 107, 107, 0.95)",e.font='600 10px "Inter", "Segoe UI", sans-serif',e.fillText("! размещение заблокировано",i+16,a+80));const p=i+c+8,g=r-c-26,v=a+12,m=n-24,$=l>24?2:1,S=Math.ceil(l/$),C=4,q=Math.min(34,(g-(S-1)*C)/S),A=Math.min(30,(m-($-1)*C)/$),U=S*q+(S-1)*C,de=$*A+($-1)*C,H=p+Math.max(0,(g-U)/2),L=v+Math.max(0,(m-de)/2);for(let y=0;y<l;y++){const E=Math.floor(y/S),V=y%S,N=H+V*(q+C),F=L+E*(A+C);R(e,N,F,q,A,4),y<h?(e.fillStyle="rgba(255, 183, 77, 0.78)",e.fill(),e.strokeStyle="rgba(255, 213, 145, 0.9)",e.lineWidth=1,e.stroke(),e.strokeStyle="rgba(66, 38, 6, 0.35)",e.beginPath(),e.moveTo(N+q*.33,F+3),e.lineTo(N+q*.33,F+A-3),e.moveTo(N+q*.67,F+3),e.lineTo(N+q*.67,F+A-3),e.stroke()):(e.fillStyle="rgba(255, 255, 255, 0.025)",e.fill(),e.setLineDash([3,3]),e.strokeStyle="rgba(255, 255, 255, 0.12)",e.lineWidth=1,e.stroke(),e.setLineDash([]))}}ingestTrace(e){var i;const t=this.sim.trace;for(;this.lastTraceIndex<t.length;){const a=t[this.lastTraceIndex];this.lastTraceIndex+=1;const n=e.cols[a.stage],r=performance.now();r-(((i=this.pulses[this.pulses.length-1])==null?void 0:i.born)??0)>40&&this.pulses.push({x:n.x+n.w/2,y:e.serviceY,color:G[a.stage],kind:a.type,born:r})}this.pulses.length>48&&this.pulses.splice(0,this.pulses.length-48)}drawPulses(e,t){const i=performance.now(),a=[];for(const n of this.pulses){const r=(i-n.born)/720;if(r>=1)continue;a.push(n);const l=n.x,h=t.serviceY;e.beginPath(),e.arc(l,h,14+r*36,0,Math.PI*2),e.strokeStyle=w(n.color,(1-r)*.5),e.lineWidth=2,e.stroke(),e.fillStyle=w(n.color,(1-r)*.95),e.font='600 10px "Inter", "Segoe UI", sans-serif',e.textAlign="center",e.textBaseline="alphabetic",e.fillText(n.kind==="start"?"старт":"готово",l,h-22-r*16)}this.pulses=a}}const Q=1e-6;class $t{constructor(){u(this,"items",[])}get size(){return this.items.length}peek(){return this.items[0]}push(e){const t=this.items;t.push(e);let i=t.length-1;for(;i>0;){const a=i-1>>1;if(ve(t[a],t[i])<=0)break;[t[a],t[i]]=[t[i],t[a]],i=a}}pop(){const e=this.items;if(e.length===0)return;const t=e[0],i=e.pop();if(e.length>0){e[0]=i;let a=0;for(;;){const n=a*2+1,r=n+1;let l=a;if(n<e.length&&ve(e[n],e[l])<0&&(l=n),r<e.length&&ve(e[r],e[l])<0&&(l=r),l===a)break;[e[l],e[a]]=[e[a],e[l]],a=l}}return t}}function ve(s,e){return s.time!==e.time?s.time-e.time:s.seq-e.seq}function St(s){let e=2166136261;for(let t=0;t<s.length;t++)e^=s.charCodeAt(t),e=Math.imul(e,16777619);return e>>>0}function Pe(s,e,t){return Math.min(t,Math.max(e,s))}function B(s,e){const t=10**e;return Math.round(s*t)/t}class We{constructor(e=J[0],t=Ue){u(this,"scenario");u(this,"dayMinutes");u(this,"time",0);u(this,"phase","planning");u(this,"paused",!1);u(this,"finished",!1);u(this,"endedAt",null);u(this,"workers",[]);u(this,"pallets",[]);u(this,"queues",Z.map(()=>[]));u(this,"trace",[]);u(this,"finance",gt());u(this,"upgrades",{storageLevel:0,trainingLevel:0});u(this,"storageUsed",0);u(this,"heap",new $t);u(this,"seq",0);u(this,"nextWorkerId",1);u(this,"deadline");u(this,"deliveredCount",0);u(this,"onTimeCount",0);u(this,"lateCount",0);u(this,"stageStats",Z.map(()=>({completed:0,waitSum:0,waitCount:0,maxQueue:0})));this.scenario=e,this.dayMinutes=t,this.deadline=e.days*t,this.spawnInitialStaff(),this.pallets=this.planPallets()}get contractDeadline(){return this.deadline}get storageCapacity(){return dt(this.scenario,this.upgrades.storageLevel)}get dayNumber(){return Math.min(this.scenario.days,Math.floor((this.time+Q)/this.dayMinutes)+1)}get totalPallets(){return this.scenario.pallets}get delivered(){return this.deliveredCount}get onTime(){return this.onTimeCount}get late(){return this.lateCount}get undelivered(){return Math.max(0,this.scenario.pallets-this.deliveredCount)}get running(){return this.phase!=="planning"&&!this.paused&&!this.finished}get spent(){return this.finance.salaries+this.finance.storageCost+this.finance.hiringCost+this.finance.firingCost+this.finance.upgradeCost+this.finance.penalties}get progress(){return this.scenario.pallets===0?1:this.deliveredCount/this.scenario.pallets}start(){if(this.phase!=="planning"||this.finished)return!1;this.phase="active",this.paused=!1;for(const e of this.pallets)this.seq+=1,this.heap.push({time:e.arrival,seq:this.seq,kind:"arrival"});return this.dispatchAll(),!0}pause(){!this.finished&&this.phase!=="planning"&&(this.paused=!0)}resume(){!this.finished&&this.phase!=="planning"&&(this.paused=!1)}togglePause(){this.paused?this.resume():this.pause()}step(e){return this.phase==="planning"||this.finished||this.paused||!Number.isFinite(e)||e<=0?!1:(this.advanceTo(this.time+e),!this.finished)}finishContract(){return this.phase==="planning"||this.finished?!1:(this.undelivered>0&&(this.finance.penalties+=ut(this.scenario)*this.undelivered),this.finalize(),!0)}spawnInitialStaff(){for(const e of Oe){const t=xe[e]??0;for(let i=0;i<t;i++)this.addWorker(e)}}addWorker(e){const t={id:this.nextWorkerId++,role:e,job:null,pendingPack:null,blocked:null,busyMinutes:0,hiredAt:this.time};return this.workers.push(t),t}staffCount(e){return this.workers.filter(t=>t.role===e).length}canHire(e){return!this.finished&&this.finance.balance>=me(e)}hire(e,t=!1){if(this.finished)return!1;const i=t?0:me(e);return i>0&&this.finance.balance<i?!1:(this.finance.hiringCost+=i,j(this.finance),this.addWorker(e),this.phase!=="planning"&&!this.finished&&this.dispatchAll(),!0)}canFire(e){if(this.finished)return!1;const t=this.workers.find(i=>i.id===e);return!(!t||t.job||t.pendingPack!==null||this.staffCount(t.role)<=0)}fire(e){if(!this.canFire(e))return!1;const t=this.workers.findIndex(a=>a.id===e);if(t<0)return!1;const i=this.workers[t];return this.finance.firingCost+=ke(i.role),this.workers.splice(t,1),j(this.finance),!0}canUpgradeStorage(){return!this.finished&&this.upgrades.storageLevel<ne&&this.finance.balance>=fe(this.upgrades.storageLevel)}upgradeStorage(){return this.canUpgradeStorage()?(this.finance.upgradeCost+=fe(this.upgrades.storageLevel),this.upgrades.storageLevel+=1,j(this.finance),this.dispatchAll(),!0):!1}canUpgradeTraining(){return!this.finished&&this.upgrades.trainingLevel<re&&this.finance.balance>=ge(this.upgrades.trainingLevel)}upgradeTraining(){return this.canUpgradeTraining()?(this.finance.upgradeCost+=ge(this.upgrades.trainingLevel),this.upgrades.trainingLevel+=1,j(this.finance),!0):!1}upgradeCost(e){return e==="storage"?this.upgrades.storageLevel>=ne?1/0:fe(this.upgrades.storageLevel):this.upgrades.trainingLevel>=re?1/0:ge(this.upgrades.trainingLevel)}planPallets(){const e=this.scenario.pallets,t=this.scenario.days*this.dayMinutes*Ze,i=e>0?t/e:1;let a=St(this.scenario.id);const n=()=>(a=Math.imul(a,1664525)+1013904223>>>0,a/4294967296),r=[];for(let l=0;l<e;l++){const h=(n()-.5)*i*.5,d=Pe((l+.5)*i+h,0,Math.max(0,this.deadline-1));r.push(B(d,1))}return r.sort((l,h)=>l-h),r.map((l,h)=>({id:h+1,arrival:l,deadline:Math.min(l+Ne,this.deadline),stage:0,state:"yard",readyAt:l,workerId:null,completedAt:null,late:!1}))}advanceTo(e){for(;!this.finished&&this.heap.size>0;){const t=this.heap.peek();if(!t||t.time>e+Q)break;const i=Math.max(this.time,t.time);if(this.accrue(i-this.time),this.time=i,this.heap.pop(),t.kind==="jobEnd"&&(this.handleJobEnd(t),this.finished))break;this.updatePhase(),this.dispatchAll()}if(this.finished){j(this.finance);return}e>this.time&&(this.accrue(e-this.time),this.time=e),this.updatePhase(),this.dispatchAll(),j(this.finance)}accrue(e){if(e<=0)return;let t=0;for(const i of this.workers)t+=ft(i.role,e);this.finance.salaries+=t,this.finance.storageCost+=this.storageUsed*at*e}updatePhase(){this.phase==="active"&&this.time+Q>=this.deadline&&(this.phase="draining")}finalize(){this.finished||(this.finished=!0,this.paused=!0,this.endedAt=this.time,this.updatePhase(),j(this.finance))}handleJobEnd(e){const t=this.workers.find(h=>h.id===e.workerId);if(!t||!t.job)return;const i=t.job,a=i.stage,n=this.pallets[i.pallet-1],r=e.time;if(t.busyMinutes+=r-i.start,t.job=null,n.workerId=null,this.stageStats[a].completed+=1,this.trace.push({time:r,type:"finish",pallet:n.id,worker:t.id,stage:a}),a===4){n.state="done",n.completedAt=r,n.late=r>n.deadline+Q,this.deliveredCount+=1,this.finance.revenue+=ht(this.scenario,n.late),n.late?(this.lateCount+=1,this.finance.penalties+=pt(this.scenario)):this.onTimeCount+=1,j(this.finance),this.deliveredCount===this.pallets.length&&this.finalize();return}const l=a+1;n.stage=l,n.readyAt=r,a===1?n.state="stored":n.state="queued",this.queues[l].length<K[l]?this.enqueue(l,n,r):(n.state="held",t.pendingPack=n.id)}enqueue(e,t,i){const a=this.queues[e];a.push({id:t.id,ready:i}),t.stage=e,t.state="queued",t.readyAt=i;const n=this.stageStats[e];a.length>n.maxQueue&&(n.maxQueue=a.length)}feedYard(){let e=!1;const t=this.queues[0];for(;t.length<K[0];){let i=null;for(const a of this.pallets)a.state==="yard"&&(a.arrival>this.time+Q||(!i||a.arrival<i.arrival||a.arrival===i.arrival&&a.id<i.id)&&(i=a));if(!i)break;this.enqueue(0,i,i.arrival),e=!0}return e}dispatchAll(){if(this.finished)return;let e=0,t=!0;for(;t&&e<32;){e+=1,t=!1;const i=this.workers.filter(a=>a.pendingPack!==null).sort((a,n)=>{const r=this.pallets[a.pendingPack-1],l=this.pallets[n.pendingPack-1];return r.readyAt-l.readyAt||r.id-l.id});for(const a of i){const n=a.pendingPack,r=this.pallets[n-1],l=r.stage;this.queues[l].length<K[l]&&(this.enqueue(l,r,r.readyAt),a.pendingPack=null,t=!0)}for(const a of this.workers)!a.job&&a.pendingPack===null&&(a.blocked=null);this.feedYard()&&(t=!0);for(const a of Z)this.dispatchStage(a)&&(t=!0)}}dispatchStage(e){const t=this.queues[e];if(t.length===0)return!1;const i=ae[e],a=this.workers.filter(l=>l.role===i&&l.job===null&&l.pendingPack===null).sort((l,h)=>l.id-h.id);if(a.length===0)return!1;let n=!1;const r=ct(e,this.upgrades.trainingLevel);for(const l of a){if(t.length===0)break;if(e===1&&this.storageUsed>=this.storageCapacity){l.blocked=t[0];continue}const h=t.shift(),d=this.pallets[h.id-1],c=this.time,p=B(c+r,3);e===1&&(this.storageUsed+=1),e===2&&(this.storageUsed=Math.max(0,this.storageUsed-1)),d.stage=e,d.state="processing",d.workerId=l.id,d.readyAt=h.ready;const g={pallet:d.id,stage:e,start:c,end:p};l.job=g,l.blocked=null;const v=this.stageStats[e];v.waitSum+=Math.max(0,c-h.ready),v.waitCount+=1,this.trace.push({time:c,type:"start",pallet:d.id,worker:l.id,stage:e}),this.seq+=1,this.heap.push({time:p,seq:this.seq,kind:"jobEnd",workerId:l.id}),n=!0}return n}getStageMetrics(){const t=Math.max(this.endedAt??this.time,0)/60;return Z.map(i=>{const a=this.stageStats[i];return{completed:a.completed,throughput:t>0?B(a.completed/t,2):0,queueTime:a.waitCount>0?B(a.waitSum/a.waitCount,1):0,maxQueue:a.maxQueue}})}getWorkerMetrics(){const e=Math.max(this.endedAt??this.time,0);return this.workers.map(t=>({id:t.id,role:t.role,busy:B(t.busyMinutes,1),utilization:e>0?Pe(t.busyMinutes/e,0,1):0}))}getKpi(){const e=this.deliveredCount,t=this.onTimeCount,i=this.lateCount,a=Math.max(0,this.scenario.pallets-e),n=e>0?t/e:0;let r=0,l=0;for(const g of this.pallets)g.completedAt!==null&&(r+=g.completedAt-g.arrival,l+=1);const h=l>0?B(r/l,1):0,d=this.scenario.pallets>0?e/this.scenario.pallets:0,{score:c,grade:p}=vt(this.finance.net,n,d);return{total:this.scenario.pallets,delivered:e,onTime:t,late:i,undelivered:a,onTimeRate:B(n,4),avgLeadTime:h,grade:this.finished?p:"—",score:this.finished?c:0}}getMetrics(){return{finance:{...this.finance},kpi:this.getKpi(),workers:this.getWorkerMetrics(),stages:this.getStageMetrics()}}}const Ye=[1,2,4,8],Be={receiver:0,driver:1,picker:2,supervisor:3,shipper:4},Ge=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0});function k(s){return`${Ge.format(Math.round(s))} ₽`}function X(s){const e=Math.round(s);return e===0?"0 ₽":`${e>0?"+":""}${Ge.format(e)} ₽`}function x(s,e=0){return new Intl.NumberFormat("ru-RU",{minimumFractionDigits:0,maximumFractionDigits:e}).format(s)}function kt(s){const e=Math.round(480+Math.max(0,s)),t=Math.floor(e/60)%24,i=Math.floor(e%60);return`${String(t).padStart(2,"0")}:${String(i).padStart(2,"0")}`}function b(s){const e=document.querySelector(s);if(!e)throw new Error(`Элемент ${s} не найден`);return e}const Me=document.querySelector("#app");if(!Me)throw new Error("Не найден корневой контейнер #app");Me.innerHTML=`
<div class="app-shell">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true"><span>SF</span></div>
      <div class="brand-text">
        <h1>StockFlow</h1>
        <p>${se.name} · ${se.business}</p>
      </div>
    </div>
    <div class="topbar-stats">
      <div class="stat">
        <span class="stat__label">Смена</span>
        <strong class="stat__value" id="stat-day">День 1 / 1</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Время</span>
        <strong class="stat__value" id="stat-clock">08:00</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Баланс</span>
        <strong class="stat__value" id="stat-balance">60 000 ₽</strong>
      </div>
      <div class="stat">
        <span class="stat__label">Статус</span>
        <span class="badge badge--planning" id="stat-phase">Планирование</span>
      </div>
    </div>
  </header>

  <section class="controlbar" aria-label="Управление сменой">
    <label class="select-wrap">
      <span class="select-wrap__label">Контракт</span>
      <select id="scenario-select" aria-label="Выбор сценария">
        ${J.map(s=>`<option value="${s.id}">${s.name}</option>`).join("")}
      </select>
    </label>
    <div class="controlbar__actions">
      <button id="btn-main" class="btn btn--primary" data-action="start-pause">▶ Старт смены</button>
      <button id="btn-finish" class="btn btn--ghost" data-action="finish" disabled>Завершить контракт</button>
      <button class="btn btn--ghost btn--icon" data-action="reset" title="Сбросить контракт" aria-label="Сбросить контракт">↺</button>
    </div>
    <div class="speed-group" id="speed-group" role="group" aria-label="Скорость симуляции">
      <span class="speed-group__label">Скорость</span>
      ${Ye.map(s=>`<button class="speed-btn${s===1?" is-active":""}" data-action="speed" data-speed="${s}" aria-pressed="${s===1}">${s}×</button>`).join("")}
    </div>
    <div class="progress-wrap">
      <div class="progress" id="progress" role="progressbar" aria-label="Доставлено паллет" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="progress__fill" id="progress-fill"></div>
      </div>
      <span class="progress__label" id="progress-label">0 / 0 паллет</span>
    </div>
  </section>

  <nav class="tabs" role="tablist" aria-label="Разделы">
    <button class="tab is-active" role="tab" aria-selected="true" data-action="tab" data-tab="warehouse">Склад</button>
    <button class="tab" role="tab" aria-selected="false" data-action="tab" data-tab="control">Управление</button>
    <button class="tab" role="tab" aria-selected="false" data-action="tab" data-tab="analytics">Аналитика</button>
  </nav>

  <main class="content">
    <section class="tab-panel is-active" id="panel-warehouse" role="tabpanel" aria-label="Склад">
      <div class="hint-bar" id="hint" data-phase="planning">
        <span class="hint-bar__dot"></span>
        <span id="hint-text"></span>
      </div>
      <div class="canvas-card">
        <canvas id="warehouse-canvas" role="img" aria-label="Схема склада: этапы обработки, сотрудники, очереди и места хранения"></canvas>
        <div class="result-overlay is-hidden" id="result-overlay"></div>
      </div>
      <div class="stage-strip" id="stage-strip"></div>
      <div class="legend" aria-label="Обозначения">
        <span class="legend__item"><i class="legend__dot legend__dot--work"></i>паллета в работе</span>
        <span class="legend__item"><i class="legend__dot legend__dot--hold"></i>паллета ждёт (pendingPack)</span>
        <span class="legend__item"><i class="legend__dot legend__dot--block"></i>сотрудник заблокирован</span>
        <span class="legend__item"><i class="legend__dot legend__dot--store"></i>занятое место хранения</span>
        <span class="legend__item"><i class="legend__ring"></i>прогресс операции</span>
      </div>
    </section>

    <section class="tab-panel" id="panel-control" role="tabpanel" aria-label="Управление">
      <div id="control-content"></div>
    </section>

    <section class="tab-panel" id="panel-analytics" role="tabpanel" aria-label="Аналитика">
      <div id="analytics-content"></div>
    </section>
  </main>
</div>
<div class="toast-root" id="toast-root" aria-live="polite"></div>
`;const He=b("#warehouse-canvas");let o=new We($e(J[0].id));const oe=new _t(He,o);let _e="warehouse",Ce=1,O=[],ee=0;function T(s,e="info",t=3400){var n;const i=document.querySelector("#toast-root");if(!i)return;const a=document.createElement("div");for(a.className=`toast toast--${e}`,a.textContent=s,i.appendChild(a);i.children.length>4;)(n=i.firstElementChild)==null||n.remove();window.setTimeout(()=>{a.classList.add("toast--out"),window.setTimeout(()=>a.remove(),260)},t)}function De(){o.phase!=="planning"&&(O.push({time:o.time,delivered:o.delivered,balance:o.finance.balance,queue:o.queues.reduce((s,e)=>s+e.length,0)}),O.length>240&&(O=O.filter((s,e)=>e%2===0||e===O.length-1)))}function yt(s){if(s.job){const e=Math.round(Math.min(1,Math.max(0,(o.time-s.job.start)/Math.max(.001,s.job.end-s.job.start)))*100);return`паллета #${s.job.pallet} · ${e}%`}return s.pendingPack!==null?`держит #${s.pendingPack}`:s.blocked!==null?"ждёт место":"свободен"}function ze(){const s=o.finance;return`<div class="fin-list">
    ${[["Выручка от отгрузок",s.revenue],["Зарплаты персонала",-s.salaries],["Хранение на складе",-s.storageCost],["Найм и увольнения",-(s.hiringCost+s.firingCost)],["Улучшения инфраструктуры",-s.upgradeCost],["Неустойки и штрафы",-s.penalties]].map(([t,i])=>`<div class="fin-row"><span>${t}</span><strong class="${i>=0?"pos":"neg"}">${X(i)}</strong></div>`).join("")}
    <div class="fin-row fin-row--total"><span>Чистый результат</span><strong class="${s.net>=0?"pos":"neg"}">${X(s.net)}</strong></div>
    <div class="fin-row fin-row--balance"><span>Баланс компании</span><strong class="${s.balance>=0?"":"neg"}">${k(s.balance)}</strong></div>
  </div>`}function wt(){const s=o.scenario,e=Oe.map(a=>{const n=Be[a],r=G[n],l=o.workers.filter(c=>c.role===a).sort((c,p)=>c.id-p.id),h=l.map(c=>{const p=o.canFire(c.id),g=c.job!==null||c.pendingPack!==null;return`<button type="button" class="worker-chip ${c.job?"is-busy":c.pendingPack!==null?"is-hold":c.blocked!==null?"is-blocked":"is-idle"}${p?"":" is-locked"}" data-action="fire" data-worker="${c.id}" title="${p?`Уволить сотрудника #${c.id} · пособие ${k(ke(a))}`:g?"Сотрудник занят — увольнение недоступно":"Увольнение недоступно"}" aria-disabled="${p?"false":"true"}">
            <span class="worker-chip__id">#${c.id}</span>
            <span class="worker-chip__state">${yt(c)}</span>
          </button>`}).join("")||'<span class="staff-row__empty">нет сотрудников</span>',d=o.canHire(a);return`<div class="staff-row" style="--stage-color:${r}">
      <div class="staff-row__info">
        <div class="staff-row__title"><span class="dot"></span>${le[a]}</div>
        <div class="staff-row__meta">Этап «${et[n]}» · ${x(Se[a])} ₽/ч · ${l.length} чел.</div>
      </div>
      <div class="staff-row__workers">${h}</div>
      <button type="button" class="btn btn--small${d?"":" is-disabled"}" data-action="hire" data-role="${a}" aria-disabled="${d?"false":"true"}" title="${d?"Нанять сотрудника":"Недостаточно средств или контракт завершён"}">+ Нанять · ${k(me(a))}</button>
    </div>`}).join(""),t=ot.map(a=>{const n=a.id==="storage",r=n?o.upgrades.storageLevel:o.upgrades.trainingLevel,l=n?ne:re,h=o.upgradeCost(a.id),d=r>=l,c=n?o.canUpgradeStorage():o.canUpgradeTraining(),p=Array.from({length:l},(g,v)=>`<span class="pip${v<r?" is-on":""}"></span>`).join("");return`<div class="upgrade-card" style="--stage-color:${n?"#ffb74d":"#41d3b1"}">
      <div class="upgrade-card__head">
        <h3>${a.title}</h3>
        <div class="pips" aria-label="Уровень ${r} из ${l}">${p}</div>
      </div>
      <p>${a.description}</p>
      <div class="upgrade-card__foot">
        <span class="upgrade-card__level">Уровень ${r} / ${l}</span>
        <button type="button" class="btn btn--small${c?"":" is-disabled"}" data-action="upgrade" data-upgrade="${a.id}" aria-disabled="${c?"false":"true"}">${d?"Максимум":`Купить · ${k(h)}`}</button>
      </div>
    </div>`}).join(""),i=s.days*Ue/60;return`<div class="panel-grid">
    <article class="card contract-card">
      <div class="card__head">
        <div>
          <span class="eyebrow">Контракт</span>
          <h2>${s.name}</h2>
        </div>
        <span class="pill">${se.category}</span>
      </div>
      <p class="contract-card__desc">${s.description}</p>
      <div class="meta-grid">
        <div><span>Паллет</span><strong>${s.pallets}</strong></div>
        <div><span>Срок</span><strong>${s.days} дн · ${i} ч</strong></div>
        <div><span>Награда</span><strong class="pos">${k(s.reward)}</strong></div>
        <div><span>Склад</span><strong>${s.capacity} мест</strong></div>
        <div><span>Сейчас мест</span><strong>${o.storageCapacity}</strong></div>
        <div><span>SLA</span><strong>${Ne} мин</strong></div>
        <div><span>Выплата</span><strong>${k(s.reward/s.pallets)}</strong></div>
        <div title="${se.name}"><span>Заказчик</span><strong>Северный Поток</strong></div>
      </div>
      <div class="contract-card__note">
        В срок паллета приносит полную выплату. При опоздании — ${Math.round(Fe*100)}% выплаты и неустойка, а после окончания контракта начинается переработка. Недоставленные паллеты при досрочном завершении штрафуются.
      </div>
    </article>
    <article class="card finance-card">
      <div class="card__head">
        <div>
          <span class="eyebrow">Экономика</span>
          <h2>Финансы смены</h2>
        </div>
        <span class="pill pill--accent">Баланс ${k(o.finance.balance)}</span>
      </div>
      ${ze()}
    </article>
  </div>

  <article class="card">
    <div class="card__head">
      <div>
        <span class="eyebrow">Штат</span>
        <h2>Персонал</h2>
      </div>
      <span class="pill">${o.workers.length} сотрудников · ставки почасовые</span>
    </div>
    <p class="card__lead">Сотрудники оплачиваются за каждую минуту контракта, даже когда простаивают. Занятого сотрудника нельзя уволить — дождитесь завершения операции.</p>
    <div class="staff-grid">${e}</div>
  </article>

  <article class="card">
    <div class="card__head">
      <div>
        <span class="eyebrow">Инфраструктура</span>
        <h2>Улучшения</h2>
      </div>
      <span class="pill"> склад +${ye} мест · обучение −${Math.round(we*100)}% времени</span>
    </div>
    <div class="upgrade-grid">${t}</div>
  </article>`}function Re(s,e,t,i){if(s.length<2)return'<div class="chart-empty">Данные появятся после старта смены</div>';const a=320,n=96,r=8,l=i!==void 0?Math.min(...s,0):Math.min(...s),h=Math.max(...s,i??-1/0),d=Math.max(1,h-l),p=s.map((v,m)=>{const $=r+m/(s.length-1)*(a-r*2),S=n-r-(v-l)/d*(n-r*2);return`${$.toFixed(1)},${S.toFixed(1)}`}).join(" "),g=s[s.length-1];return`<svg class="spark" viewBox="0 0 ${a} ${n}" preserveAspectRatio="none" role="img" aria-label="График динамики">
      <polygon points="${r},${n-r} ${p} ${a-r},${n-r}" fill="${e}" opacity="0.13"></polygon>
      <polyline points="${p}" fill="none" stroke="${e}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></polyline>
    </svg>
    <div class="chart-scale">
      <span>${x(l,0)} ${t}</span>
      <span>сейчас ${x(g,0)} ${t}</span>
      <span>${x(h,0)} ${t}</span>
    </div>`}function Tt(){const s=o.getKpi(),e=o.getStageMetrics(),t=o.getWorkerMetrics(),i=o.finance,a=Math.round(s.onTimeRate*100),n=s.total>0?Math.round(s.delivered/s.total*100):0,r=e.map((d,c)=>{const p=c;return`<tr>
        <td><span class="stage-dot" style="background:${G[p]}"></span>${ie[p]}</td>
        <td>${d.completed}</td>
        <td>${d.throughput>0?d.throughput.toFixed(1):"—"}</td>
        <td>${d.queueTime>0?`${d.queueTime.toFixed(1)} мин`:"—"}</td>
        <td>${d.maxQueue}</td>
      </tr>`}).join(""),l=t.map(d=>{const c=Be[d.role],p=Math.round(d.utilization*100);return`<tr>
        <td>#${d.id}</td>
        <td title="${le[d.role]}">${je[d.role]}</td>
        <td><span class="stage-dot" style="background:${G[c]}"></span>${ie[c]}</td>
        <td>${d.busy.toFixed(0)} мин</td>
        <td>
          <div class="util"><div class="util__fill" style="width:${p}%;background:${G[c]}"></div></div>
          <span class="util__label">${p}%</span>
        </td>
      </tr>`}).join("");return`${o.finished?`<div class="result-banner">
        <div class="result-banner__grade">${s.grade}</div>
        <div class="result-banner__text">
          <h2>Контракт завершён</h2>
          <p>Оценка <strong>${s.score} / 100</strong> · доставлено ${s.delivered} из ${s.total} · в срок ${a}% · чистый результат <strong class="${i.net>=0?"pos":"neg"}">${X(i.net)}</strong></p>
        </div>
        <button type="button" class="btn btn--primary" data-action="new-contract">Новый контракт</button>
      </div>`:""}
  <div class="kpi-grid">
    <div class="kpi">
      <span class="kpi__label">Доставлено</span>
      <strong class="kpi__value">${s.delivered} <small>/ ${s.total}</small></strong>
      <span class="kpi__hint">${n}% контракта</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">В срок</span>
      <strong class="kpi__value">${a}%</strong>
      <span class="kpi__hint">${s.onTime} паллет · опоздало ${s.late}</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Средний цикл</span>
      <strong class="kpi__value">${s.avgLeadTime>0?`${s.avgLeadTime.toFixed(0)} мин`:"—"}</strong>
      <span class="kpi__hint">от прибытия до отгрузки</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Неустойки</span>
      <strong class="kpi__value ${i.penalties>0?"neg":""}">${k(i.penalties)}</strong>
      <span class="kpi__hint">${s.undelivered} паллет не доставлено</span>
    </div>
    <div class="kpi">
      <span class="kpi__label">Чистый результат</span>
      <strong class="kpi__value ${i.net>=0?"pos":"neg"}">${X(i.net)}</strong>
      <span class="kpi__hint">выручка ${k(i.revenue)}</span>
    </div>
    <div class="kpi kpi--grade">
      <span class="kpi__label">Оценка</span>
      <strong class="kpi__value">${s.grade}</strong>
      <span class="kpi__hint">${o.finished?`${s.score} / 100 баллов`:"итог после завершения"}</span>
    </div>
  </div>

  <div class="chart-grid">
    <article class="card chart-card">
      <div class="card__head"><div><span class="eyebrow">Тренд</span><h3>Доставка паллет</h3></div><span class="pill">из ${s.total}</span></div>
      ${Re(O.map(d=>d.delivered),"#41d3b1","шт",s.total)}
    </article>
    <article class="card chart-card">
      <div class="card__head"><div><span class="eyebrow">Тренд</span><h3>Баланс компании</h3></div><span class="pill">старт ${k(i.budget)}</span></div>
      ${Re(O.map(d=>d.balance),"#ffb74d","₽")}
    </article>
  </div>

  <div class="panel-grid">
    <article class="card">
      <div class="card__head"><div><span class="eyebrow">Поток</span><h3>Этапы обработки</h3></div></div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>Этап</th><th>Готово</th><th>Поток, палл/ч</th><th>Ср. ожидание</th><th>Макс. очередь</th></tr></thead>
          <tbody>${r}</tbody>
        </table>
      </div>
    </article>
    <article class="card">
      <div class="card__head"><div><span class="eyebrow">Люди</span><h3>Загрузка персонала</h3></div></div>
      <div class="table-scroll">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Роль</th><th>Этап</th><th>Занято</th><th>Загрузка</th></tr></thead>
          <tbody>${l}</tbody>
        </table>
      </div>
    </article>
  </div>

  <article class="card finance-card">
    <div class="card__head"><div><span class="eyebrow">Итог</span><h3>Финансовая декомпозиция</h3></div></div>
    ${ze()}
  </article>`}function Mt(){const s=b("#stage-strip"),e=o.getStageMetrics();s.innerHTML=[0,1,2,3,4].map(t=>{const i=t,a=G[i],n=o.queues[i],r=K[i],l=ae[i],h=o.workers.filter(m=>m.role===l),d=h.filter(m=>m.job!==null).length,c=h.filter(m=>m.pendingPack!==null).length,p=h.filter(m=>m.blocked!==null).length,g=e[i],v=r>0?Math.min(100,n.length/r*100):0;return`<div class="stage-card" style="--stage-color:${a}">
        <div class="stage-card__top">
          <span class="stage-card__num">${i+1}</span>
          <span class="stage-card__name">${ie[i]}</span>
          <span class="stage-card__role">${le[l].split(" ")[0]}</span>
        </div>
        <div class="stage-card__metrics">
          <div><span>Очередь</span><strong>${n.length} / ${r}</strong></div>
          <div><span>Занято</span><strong>${d} / ${h.length}</strong></div>
          <div><span>Готово</span><strong>${g.completed}</strong></div>
          <div><span>Ожидание</span><strong>${g.queueTime>0?`${g.queueTime.toFixed(1)} мин`:"—"}</strong></div>
        </div>
        <div class="stage-card__bar"><div style="width:${v}%"></div></div>
        ${c>0?`<div class="stage-card__alert stage-card__alert--hold">держат паллеты: ${c}</div>`:""}
        ${p>0?`<div class="stage-card__alert stage-card__alert--block">заблокировано: ${p}</div>`:""}
      </div>`}).join("")}function Ct(){const s=b("#result-overlay");if(!o.finished){s.innerHTML!==""&&(s.innerHTML=""),s.classList.add("is-hidden");return}const e=o.getKpi(),t=o.finance,i=`grade-${e.grade.toLowerCase()}`;s.innerHTML=`<div class="result-card">
    <div class="result-card__grade ${i}">${e.grade}</div>
    <div class="result-card__body">
      <span class="eyebrow">Контракт «${o.scenario.name}»</span>
      <h2>Смена завершена</h2>
      <p>Доставлено <strong>${e.delivered} из ${e.total}</strong> паллет · в срок <strong>${Math.round(e.onTimeRate*100)}%</strong> · чистый результат <strong class="${t.net>=0?"pos":"neg"}">${X(t.net)}</strong></p>
      <div class="result-card__actions">
        <button type="button" class="btn btn--primary" data-action="goto-analytics">Открыть аналитику</button>
        <button type="button" class="btn btn--ghost" data-action="new-contract">Новый контракт</button>
      </div>
    </div>
  </div>`,s.classList.remove("is-hidden")}function At(){const s=o;b("#stat-day").textContent=`День ${s.dayNumber} / ${s.scenario.days}`,b("#stat-clock").textContent=kt(s.time);const e=b("#stat-balance");e.textContent=k(s.finance.balance),e.classList.toggle("neg",s.finance.balance<0);const t=b("#stat-phase");let i="Планирование",a="planning";s.finished?(i="Завершено",a="done"):s.phase==="planning"?(i="Планирование",a="planning"):s.paused?(i="Пауза",a="paused"):s.phase==="draining"?(i="Переработка",a="draining"):(i="Смена идёт",a="active"),t.textContent=i,t.className=`badge badge--${a}`;const n=b("#btn-main");n.disabled=!1,s.finished?(n.textContent="↻ Новый контракт",n.dataset.action="start-pause"):s.phase==="planning"?n.textContent="▶ Старт смены":s.paused?n.textContent="▶ Продолжить":n.textContent="II Пауза",b("#btn-finish").disabled=s.phase==="planning"||s.finished;const r=b("#scenario-select");r.value!==s.scenario.id&&(r.value=s.scenario.id);const l=Math.round(s.progress*100);b("#progress-fill").style.width=`${l}%`,b("#progress").setAttribute("aria-valuenow",String(l)),b("#progress-label").textContent=`${s.delivered} / ${s.totalPallets} паллет`,document.querySelectorAll(".speed-btn").forEach(p=>{const v=Number(p.dataset.speed)===Ce;p.classList.toggle("is-active",v),p.setAttribute("aria-pressed",String(v))});const d=b("#hint"),c=b("#hint-text");s.finished?(d.dataset.phase="done",c.textContent="Контракт завершён. Итоги, графики и загрузка персонала — в разделе «Аналитика»."):s.phase==="planning"?(d.dataset.phase="planning",c.textContent="Планирование: настройте штат и улучшения в разделе «Управление», затем нажмите «Старт смены»."):s.paused?(d.dataset.phase="paused",c.textContent="Пауза: время и зарплаты остановлены. Продолжите смену, когда будете готовы."):s.phase==="draining"?(d.dataset.phase="draining",c.textContent="Контракт истёк — идёт переработка: опоздавшие паллеты приносят меньше выручки и неустойку. Можно завершить контракт досрочно."):(d.dataset.phase="active",c.textContent="Смена идёт: следите за очередями и загрузкой этапов. Узкое место подсвечивается на схеме склада.")}function M(){At(),Mt(),Ct(),_e==="control"?b("#control-content").innerHTML=wt():_e==="analytics"&&(b("#analytics-content").innerHTML=Tt())}function be(s){_e=s,document.querySelectorAll(".tab").forEach(e=>{const t=e.dataset.tab===s;e.classList.toggle("is-active",t),e.setAttribute("aria-selected",String(t))}),document.querySelectorAll(".tab-panel").forEach(e=>{e.classList.toggle("is-active",e.id===`panel-${s}`)}),M()}function te(s){const e=s??o.scenario.id;o=new We($e(e)),oe.setSimulation(o),O=[],ee=0;const t=b("#scenario-select");t.value=e,M()}function Xe(s=!1){De(),M();const e=o.getKpi();T(`${s?"Контракт завершён досрочно":"Контракт завершён"}! Оценка ${e.grade} · ${e.score}/100 · результат ${X(o.finance.net)}`,o.finance.net>=0?"success":"warn",5200)}function Lt(s,e){switch(s){case"start-pause":{if(o.finished){te();break}o.phase==="planning"?o.start()&&T("Смена запущена. Следите за очередями!","success"):o.togglePause(),M();break}case"finish":{o.phase!=="planning"&&!o.finished&&(o.finishContract(),Xe(!0));break}case"speed":{const t=Number(e.dataset.speed);Ye.includes(t)&&(Ce=t,M());break}case"tab":{const t=e.dataset.tab;(t==="warehouse"||t==="control"||t==="analytics")&&be(t);break}case"hire":{const t=e.dataset.role;if(!t)break;o.hire(t)?T(`Нанят сотрудник: ${le[t]}`,"success"):T(o.finished?"Контракт уже завершён — найм недоступен":"Недостаточно средств для найма","error"),M();break}case"fire":{const t=Number(e.dataset.worker),i=o.workers.find(a=>a.id===t);i&&o.fire(t)?T(`Сотрудник #${t} уволен · пособие ${k(ke(i.role))}`,"info"):T("Нельзя уволить занятого сотрудника — дождитесь освобождения","error"),M();break}case"upgrade":{const t=e.dataset.upgrade;if(t!=="storage"&&t!=="training")break;const i=t==="storage"?"Расширение склада":"Обучение персонала";(t==="storage"?o.upgradeStorage():o.upgradeTraining())?T(`${i}: уровень повышен`,"success"):T("Улучшение недоступно: достигнут максимум или не хватает средств","error"),M();break}case"reset":{te(),T("Контракт сброшен, настройки планирования восстановлены","info");break}case"new-contract":{te(),be("control"),T("Новый контракт: настройте штат и улучшения перед стартом","info");break}case"goto-analytics":{be("analytics");break}}}Me.addEventListener("click",s=>{var i;const e=(i=s.target)==null?void 0:i.closest("[data-action]");if(!e)return;const t=e.dataset.action;t&&Lt(t,e)});b("#scenario-select").addEventListener("change",s=>{const e=s.target,t=$e(e.value);te(t.id),T(`Выбран контракт «${t.name}»`,"info")});window.addEventListener("keydown",s=>{if(s.code!=="Space")return;const e=s.target;e instanceof HTMLButtonElement||e instanceof HTMLSelectElement||e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||o.phase!=="planning"&&!o.finished&&(s.preventDefault(),o.togglePause(),M())});typeof ResizeObserver<"u"&&new ResizeObserver(()=>oe.resize()).observe(He);window.addEventListener("resize",()=>oe.resize());let qe=performance.now();function Ve(s){const e=Math.min(.1,Math.max(0,(s-qe)/1e3));qe=s,o.running&&(o.step(e*Je*Ce),ee+=e,ee>=.35&&(ee=0,De(),M()),o.finished&&Xe()),oe.render(),requestAnimationFrame(Ve)}M();requestAnimationFrame(Ve);
