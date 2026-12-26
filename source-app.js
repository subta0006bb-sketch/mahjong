/* majiang-core (c) Satoshi Kobayashi, MIT License */
const Shoupai=require('@kobalab/majiang-core/lib/shoupai'),H=require('@kobalab/majiang-core/lib/hule'),Rule=require('@kobalab/majiang-core/lib/rule');
const $=s=>document.querySelector(s),W='東南西北',HON=['東','南','西','北','白','發','中'];
let hand=[],melds=[],dora=[],ura=[],sel=null,mode='hand',uid=0,flag={};
let cf={zf:0,mf:1,hon:0,kyo:0,kuitan:true,aka:true,kiri:false,kazoe:true,dbl:false,ren2:false};
try{Object.assign(cf,JSON.parse(localStorage.mjcf||'{}'))}catch(e){}
const face=t=>{const s=t[0],n=+t[1];return s=='z'?`<b class="z${n}">${HON[n-1]}</b>`:`<b class="${s}${n?'':' red'}">${n||5}<i>${{m:'萬',p:'筒',s:'索'}[s]}</i></b>`};
const all=()=>[...hand.map(x=>x.t),...melds.flatMap(m=>m.tiles),...dora,...ura];
function can(ts){const a=all().concat(ts),k=t=>t.replace('0','5');return ts.every(t=>a.filter(x=>k(x)==k(t)).length<=4&&(t[1]!='0'||a.filter(x=>x==t).length<=1))}
const cap=()=>14-3*melds.length;
function add(t){
 let msg='';const s=t[0],n=+t[1]||5;
 if(mode=='dora'||mode=='ura'){const d=mode=='dora'?dora:ura;if(d.length<5&&can([t]))d.push(t);else msg='これ以上追加できません'}
 else if(mode=='hand'){if(hand.length<cap()&&can([t])){hand.push({id:++uid,t});sel=uid}else msg='これ以上追加できません'}
 else{let ts,code;
  if(mode=='chi'){if(s=='z'||n>7)return note('チーは一番小さい牌（1〜7）を選んでください');ts=[t,s+(n+1),s+(n+2)];code=s+t[1]+'-'+(n+1)+(n+2)}
  else{const k=mode=='pon'?3:4;ts=Array(k).fill(s+n);if(t[1]=='0')ts[0]=t;else if(n==5&&s!='z'&&k==4&&cf.aka)ts[0]=s+'0';code=s+ts.map(x=>x[1]).join('')+(mode=='ankan'?'':'=')}
  if(melds.length<4&&hand.length<=cap()-3&&can(ts)){melds.push({tiles:ts,code,open:mode!='ankan'});mode='hand'}else msg='副露を追加できません。手牌を減らしてください'}
 render();note(msg)}
const note=m=>$('#note').textContent=m;
function calc(){
 last=null;const need=cap()-hand.length;
 if(need==1){const keep=sel,out=[];for(const s of 'mpsz')for(let n=1;n<=(s=='z'?7:9);n++){const t=s+n;if(!can([t]))continue;hand.push({id:-1,t});sel=-1;const r=calc();hand=hand.filter(x=>x.id!=-1);out.push(...(r[0]=='和了の形ではありません'?[]:[`<li>${s=='z'?HON[n-1]:n+{m:'萬',p:'筒',s:'索'}[s]}<span>${r[0].startsWith('役が')?'役なし':r[0]}</span></li>`]))}sel=keep;last=null;return out.length?['テンパイ','待ち牌と今の条件での点数',out.join('')]:['あと1枚','テンパイしていません']}
 if(need>0)return['',`あと${need}枚`];
 const win=hand.find(x=>x.id==sel)||hand[hand.length-1],tsumo=flag.tsumo,open=melds.some(m=>m.open);
 const str=a=>a.map(x=>x.t).join('');
 let p=str(hand.filter(x=>x!=win));if(tsumo)p+=win.t;
 p=[p,...melds.map(m=>m.code)].join(',');
 const lz=open?0:flag.double?2:flag.riichi?1:0;
 const r=H.hule(Shoupai.fromString(p),tsumo?null:win.t+'=',H.hule_param({rule:Rule({'クイタンあり':cf.kuitan,'切り上げ満貫あり':cf.kiri,'数え役満あり':cf.kazoe,'ダブル役満あり':cf.dbl,'連風牌は2符':cf.ren2}),
  zhuangfeng:cf.zf,menfeng:cf.mf,lizhi:lz,yifa:!!(lz&&flag.ippatsu),lingshang:!!(tsumo&&flag.rinshan),qianggang:!!(!tsumo&&flag.chankan),haidi:flag.haitei?(tsumo?1:2):0,tianhu:tsumo&&flag.tenho?(cf.mf?2:1):0,
  baopai:dora,fubaopai:lz?ura:null,changbang:cf.hon,lizhibang:cf.kyo}));
 if(!r)return['和了の形ではありません','牌を確認してください'];
 if(!r.defen)return['役がありません','条件を確認してください'];
 const f=r.fenpei,n=x=>(-x).toLocaleString(),o=f.findIndex((x,i)=>i&&i!=cf.mf);
 const pay=!tsumo?`ロン ${r.defen.toLocaleString()}`:cf.mf==0?`${n(f[1])}オール`:`子${n(f[o])}／親${n(f[0])}`;
 const d=r.damanguan,h=r.fanshu;
 const rank=d?(d>1?d+'倍役満':'役満'):h>=13&&cf.kazoe?'数え役満':h>=11?'三倍満':h>=8?'倍満':h>=6?'跳満':r.defen>=(cf.mf?8000:12000)?'満貫':'';
 last={f,mf:cf.mf,tsumo,label:`${rank} ${r.defen}点 ${r.hupai.map(y=>y.name).join('・')}`};return[`${d?'':`${r.fu}符${h}翻 `}${rank} ${r.defen.toLocaleString()}点`,`${pay}（供託・本場込みの受取 ${f[cf.mf].toLocaleString()}）`,r.hupai.map(y=>`<li>${y.name}<span>${d?'役満':y.fanshu+'翻'}</span></li>`).join('')]}
const tile=(t,attr='',c='')=>`<button class="t ${c}" ${attr}>${face(t)}</button>`;
function render(){
 const order=t=>'mpsz'.indexOf(t[0])*10+(+t[1]||4.9);
 hand.sort((a,b)=>order(a.t)-order(b.t));
 $('#hand').innerHTML=hand.map(x=>tile(x.t,`data-id="${x.id}"`,x.id==sel?'win':'')).join('')||'<p>下の牌をタップして手牌を入力</p>';
 $('#melds').innerHTML=melds.map((m,i)=>`<span data-m="${i}">${m.tiles.map(t=>tile(t)).join('')}</span>`).join('');
 for(const [k,a] of [['dora',dora],['ura',ura]])$('#'+k).innerHTML=a.map((t,i)=>tile(t,`data-${k}="${i}"`)).join('');
 $('#pal').innerHTML=['m','p','s','z'].map(s=>'<div>'+(s=='z'?[1,2,3,4,5,6,7]:[1,2,3,4,5,...(cf.aka?[0]:[]),6,7,8,9]).map(n=>tile(s+n,`data-add="${s+n}"`)).join('')+'</div>').join('');
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==mode));
 document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',!!flag[b.dataset.f]));
 document.querySelectorAll('[data-c]').forEach(e=>{e.type=='checkbox'?e.checked=cf[e.dataset.c]:e.value=cf[e.dataset.c]});
 let r;try{r=calc()}catch(e){r=['計算できません','牌と条件を確認してください']}
 $('#score').textContent=r[0];$('#pay').textContent=r[1];$('#yaku').innerHTML=r[2]||'';
 try{localStorage.mjcf=JSON.stringify(cf)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-m]');if(!b)return;const d=b.closest('[data-m]'),a=b.dataset;
 if(a.add)return add(a.add);
 if(d)melds.splice(+d.dataset.m,1);else if(a.id)sel=+a.id;else if(a.dora)dora.splice(+a.dora,1);else if(a.ura)ura.splice(+a.ura,1);
 else if(a.mode)mode=mode==a.mode?'hand':a.mode;
 else if(a.f){flag[a.f]=!flag[a.f];if(a.f=='riichi')flag.double=false;if(a.f=='double')flag.riichi=false}
 else if(b.id=='del'){hand=hand.filter(x=>x.id!=sel);sel=hand.length?hand[hand.length-1].id:null}
 else if(b.id=='clear'){hand=[];melds=[];dora=[];ura=[];flag={};sel=null;mode='hand'}
 render();note('')});
document.addEventListener('change',e=>{const k=e.target.dataset.c;if(k){cf[k]=e.target.type=='checkbox'?e.target.checked:Math.max(0,+e.target.value||0);render()}});
render();
const box=document.createElement('section');
box.innerHTML='<div class="row"><label class="pick">写真を撮る<input type="file" accept="image/*" capture="environment" hidden></label><label class="pick">画像を選ぶ<input type="file" accept="image/*" hidden></label><button id="export">学習データを書き出す</button></div><p id="st" role="status">手牌を横1列にして、真上から撮ってください。</p><canvas id="cv" hidden></canvas><div id="cmp"></div>';
document.body.prepend(box);
let cards=[],fix=null,session;
const st=m=>$('#st').textContent=m,bytes=id=>Uint8Array.from(atob($('#'+id).textContent),c=>c.charCodeAt(0));
const NAMES=['1m','1p','1s','1z','2m','2p','2s','2z','3m','3p','3s','3z','4m','4p','4s','4z','5m','5p','5s','5z','6m','6p','6s','6z','7m','7p','7s','7z','8m','8p','8s','9m','9p','9s','?','0m','0p','0s'];
function load(){if(!session){ort.env.wasm.numThreads=1;const one=!!document.getElementById('wasm');ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':one?URL.createObjectURL(new Blob([bytes('wasm')],{type:'application/wasm'})):new URL('ort-wasm-simd.wasm',location.href).href};session=ort.InferenceSession.create(one?bytes('model'):'model.onnx',{executionProviders:['wasm']})}return session}
const iou=(a,b)=>{const w=Math.min(a.x2,b.x2)-Math.max(a.x,b.x),h=Math.min(a.y2,b.y2)-Math.max(a.y,b.y);if(w<=0||h<=0)return 0;const i=w*h;return i/((a.x2-a.x)*(a.y2-a.y)+(b.x2-b.x)*(b.y2-b.y)-i)};
async function recognize(file){
 st('認識中です…');const t0=performance.now();
 const img=await createImageBitmap(file),S=640,k=S/Math.max(img.width,img.height),c=document.createElement('canvas');c.width=c.height=S;
 const g=c.getContext('2d');g.fillStyle='rgb(114,114,114)';g.fillRect(0,0,S,S);const ox=(S-img.width*k)/2,oy=(S-img.height*k)/2;g.drawImage(img,ox,oy,img.width*k,img.height*k);
 const px=g.getImageData(0,0,S,S).data,d=new Float32Array(3*S*S);for(let i=0;i<S*S;i++)for(let j=0;j<3;j++)d[j*S*S+i]=px[i*4+j]/255;
 const se=await load(),out=(await se.run({[se.inputNames[0]]:new ort.Tensor('float32',d,[1,3,S,S])}))[se.outputNames[0]],v=out.data,[,A,B]=out.dims;
 let det=[];
 if(B==6){for(let i=0;i<A;i++){const [x,y,x2,y2,conf,cls]=v.subarray(i*6,i*6+6);if(conf>.25)det.push({x,y,x2,y2,conf,cls:Math.round(cls)})}}
 else for(let i=0;i<B;i++){let conf=0,cls=0;for(let n=4;n<A;n++)if(v[n*B+i]>conf){conf=v[n*B+i];cls=n-4}if(conf>.25){const x=v[i],y=v[B+i],w=v[2*B+i],h=v[3*B+i];det.push({x:x-w/2,y:y-h/2,x2:x+w/2,y2:y+h/2,conf,cls})}}
 const keep=[];for(const a of det.sort((a,b)=>b.conf-a.conf))if(NAMES[a.cls]!='?'&&keep.every(b=>iou(a,b)<.5))keep.push(a);
 const top=keep.slice(0,14).sort((a,b)=>a.x-b.x);
 const mid=a=>(a.y+a.y2)/2,ys=top.map(mid).sort((a,b)=>a-b),my=ys[ys.length>>1],off=top.filter(a=>Math.abs(mid(a)-my)>(a.y2-a.y)*.8);
 if(off.length==1)top.push(...top.splice(top.indexOf(off[0]),1));
 hand=[];melds=[];sel=null;mode='hand';fix=null;
 const cv=$('#cv');cv.hidden=false;cv.width=img.width*k;cv.height=img.height*k;const q=cv.getContext('2d');q.drawImage(img,0,0,cv.width,cv.height);q.lineWidth=2;q.font='bold 14px sans-serif';
 cards=top.map((a,i)=>{const t=NAMES[a.cls][1]+NAMES[a.cls][0],id=++uid;hand.push({id,t});sel=id;
  const X=Math.max(0,(a.x-ox)/k),Y=Math.max(0,(a.y-oy)/k),W2=(a.x2-a.x)/k,H2=(a.y2-a.y)/k,m=document.createElement('canvas');m.width=64;m.height=88;m.getContext('2d').drawImage(img,X,Y,W2,H2,0,0,64,88);
  q.strokeStyle=q.fillStyle=a.conf<.7?'#f80':'#0c6';q.strokeRect(a.x-ox,a.y-oy,a.x2-a.x,a.y2-a.y);q.fillText(i+1,a.x-ox,a.y-oy-3);
  return{id,src:m.toDataURL('image/jpeg',.85),low:a.conf<.7}});
 render();st(`${top.length}枚を認識しました（${((performance.now()-t0)/1000).toFixed(1)}秒）。違う牌は比較欄をタップし、下の一覧から選び直してください。`)}
const draw=render;render=()=>{draw();$('#cmp').innerHTML=cards.map((c,i)=>{const h=hand.find(x=>x.id==c.id);return`<button data-fix="${i}" class="${c.low?'low':''} ${fix==i?'on':''}"><img src="${c.src}" alt="${i+1}枚目"><span class="t">${h?face(h.t):'—'}</span></button>`}).join('')};
const put=add;add=t=>{const h=fix!=null&&mode=='hand'&&hand.find(x=>x.id==cards[fix].id);if(!h)return put(t);const old=h.t;h.t='9z';if(can([t])){h.t=t;cards[fix].low=false;fix=null}else h.t=old;render()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.fix){fix=+b.dataset.fix;mode='hand';sel=hand.some(x=>x.id==cards[fix].id)?cards[fix].id:sel;render()}
 if(b.id=='clear'){try{const s=JSON.parse(localStorage.mjdata2||'[]');for(const c of cards){const h=hand.find(x=>x.id==c.id);if(h)s.push({label:h.t,image:c.src})}localStorage.mjdata2=JSON.stringify(s)}catch(x){st('学習データを保存できませんでした。書き出してください。')}cards=[];fix=null;$('#cv').hidden=true}
 if(b.id=='export'){let s='[]';try{s=localStorage.mjdata2||s}catch(x){}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='mahjong-data.json';a.click()}},true);
box.addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)recognize(f).catch(x=>st('認識できませんでした：'+x.message));e.target.value=''});

var last;
const P=['自分','下家','対面','上家'],fresh=()=>({pt:[25000,25000,25000,25000],oya:0,k:0,hon:0,kyo:0,log:[]});
let gm=fresh();try{gm=JSON.parse(localStorage.mjgame)||gm}catch(e){}
const opt=P.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
const sec=document.createElement('details');sec.open=true;
sec.innerHTML=`<summary>対局（点棒・履歴）</summary><p id="kyoku"></p><div id="pts" class="row"></div><div class="row"><label>和了<select id="who">${opt}</select></label><label>放銃<select id="from">${opt}</select></label><button id="apply">点数を反映</button></div><div class="row">テンパイ${P.map((n,i)=>`<label><input type="checkbox" class="ten" value="${i}">${n}</label>`).join('')}<button id="draw">流局</button></div><div class="row"><button id="undo">1つ戻す</button><button id="settle">精算</button><button id="newg">新しい対局</button></div><p id="gmsg" role="status"></p><ol id="log" reversed></ol>`;
document.body.append(sec);
const gmsg=m=>$('#gmsg').textContent=m;
function sync(){cf.zf=Math.min(2,gm.k>>2);cf.mf=(+$('#who').value-gm.oya+4)%4;cf.hon=gm.hon;cf.kyo=gm.kyo}
const drawn=render;render=()=>{drawn();$('#kyoku').textContent=`${W[Math.min(3,gm.k>>2)]}${gm.k%4+1}局 ${gm.hon}本場　供託${gm.kyo}本`;
 $('#pts').innerHTML=gm.pt.map((v,i)=>`<button data-rc="${i}">${P[i]}${i==gm.oya?'（親）':''} ${v.toLocaleString()}<br><small>リーチ棒を出す</small></button>`).join('');
 $('#log').innerHTML=gm.log.slice().reverse().map(l=>`<li>${l.text}${l.img?`<br><img src="${l.img}" style="width:100%">`:''}</li>`).join('');
 try{localStorage.mjgame=JSON.stringify(gm)}catch(e){}};
const snap=(text,img)=>{const {log,...state}=gm;gm.log.push({text,img,prev:JSON.stringify(state)});if(log.length>30)log.shift()};
const next=(keepOya,isDraw)=>{gm.hon=isDraw||keepOya?gm.hon+1:0;if(!keepOya){gm.oya=(gm.oya+1)%4;gm.k++}};
sec.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;let m='';
 if(b.dataset.rc){const i=+b.dataset.rc;if(gm.pt[i]>=1000){snap(P[i]+' リーチ');gm.pt[i]-=1000;gm.kyo++}}
 else if(b.id=='apply'){const w=+$('#who').value,l=+$('#from').value;sync();render();
  if(!last)return gmsg('和了の点数が出てから反映してください');if(!last.tsumo&&w==l)return gmsg('放銃した人を選んでください');
  let img='';const cv=$('#cv');if(!cv.hidden){const c=document.createElement('canvas');c.width=320;c.height=320*cv.height/cv.width;c.getContext('2d').drawImage(cv,0,0,c.width,c.height);img=c.toDataURL('image/jpeg',.6)}
  snap(`${$('#kyoku').textContent}／${P[w]} ${last.tsumo?'ツモ':'ロン（'+P[l]+'）'} ${last.label}`,img);
  if(last.tsumo)last.f.forEach((v,x)=>gm.pt[(gm.oya+x)%4]+=v);else{gm.pt[w]+=last.f[last.mf];gm.pt[l]+=last.f[(last.mf+2)%4]}
  gm.kyo=0;next(w==gm.oya);$('#clear').click();m='反映しました'}
 else if(b.id=='draw'){const t=[...document.querySelectorAll('.ten')].map(x=>x.checked),n=t.filter(x=>x).length;snap($('#kyoku').textContent+'／流局');
  if(n&&n<4)gm.pt=gm.pt.map((v,i)=>v+(t[i]?3000/n:-3000/(4-n)));next(t[gm.oya],true);m='流局を反映しました'}
 else if(b.id=='undo'){const l=gm.log.pop();if(l){gm={...JSON.parse(l.prev),log:gm.log};m='1つ戻しました'}}
 else if(b.id=='settle'){const o=gm.pt.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);m='精算（25000持ち30000返し、ウマ10-20）：'+o.map(([v,i],r)=>`${P[i]} ${(((v-30000)/1000)+[20,10,-10,-20][r]+(r?0:20)).toFixed(1)}`).join('、')+(gm.kyo?'（残りの供託は含みません）':'')}
 else if(b.id=='newg'){if(b.textContent!='もう一度押すと消去'){b.textContent='もう一度押すと消去';return}b.textContent='新しい対局';gm={...fresh(),games:gm.games};m='新しい対局を始めました'}
 sync();render();gmsg(m)});
sec.addEventListener('change',e=>{if(e.target.id=='who'){sync();render()}});
sync();render();
const UMA={'10-20':[20,10,-10,-20],'10-30':[30,10,-10,-30],'5-10':[10,5,-5,-10]};
sec.insertAdjacentHTML('afterbegin',`<div class="row"><button id="topen">卓モードを開く</button><label>ウマ<select id="uma">${Object.keys(UMA).map(k=>`<option>${k}</option>`).join('')}</select></label><button id="end">半荘終了</button></div><div class="row">点数だけ入力<select id="qh"><option value="">翻（牌から計算）</option>${[1,2,3,4,5,6,7,8,9,10,11,12,13].map(n=>`<option value="${n}">${n}翻${n>12?'・役満':''}</option>`).join('')}</select><select id="qf">${[20,25,30,40,50,60,70,80,90,100,110].map(n=>`<option value="${n}"${n==30?' selected':''}>${n}符</option>`).join('')}</select><small>ツモは放銃を和了者と同じに</small></div><div id="result"></div>`);
function quick(){const h=+$('#qh').value,fu=+$('#qf').value,w=+$('#who').value,l=+$('#from').value,mf=(w-gm.oya+4)%4,ts=w==l,up=v=>Math.ceil(v/100)*100;
 let b=h>=13?8000:h>=11?6000:h>=8?4000:h>=6?3000:h>=5?2000:Math.min(2000,fu<<(h+2));if(cf.kiri&&fu<<(h+2)==1920)b=2000;
 const f=[0,0,0,0];
 if(ts){for(let x=0;x<4;x++)if(x!=mf){const v=up(b*(mf==0||x==0?2:1))+100*gm.hon;f[x]=-v;f[mf]+=v}}else{const v=up(b*(mf?4:6))+300*gm.hon;f[mf]=v;f[(mf+2)%4]=-v}
 f[mf]+=1000*gm.kyo;return{f,mf,tsumo:ts,label:`${h>=5?'':fu+'符'}${h}翻 ${f[mf]-1000*gm.kyo}点`}}
const view=document.createElement('div');view.id='table';view.hidden=true;document.body.append(view);
let tm='',base=null,back=false,lock;
function table(){if(view.hidden)return;
 const ko=gm.done;
 view.innerHTML=[0,1,2,3].map(i=>`<div class="side s${i}"><button data-t="diff" data-i="${i}" class="num"><small>${W[(i-gm.oya+4)%4]} ${P[i]}</small><br>${base==null?gm.pt[i].toLocaleString():(i==base?'基準':'差'+(gm.pt[i]-gm.pt[base]>0?'+':gm.pt[i]==gm.pt[base]?'±':'')+(gm.pt[i]-gm.pt[base]).toLocaleString())}</button><div>${ko?'':tm?`<button data-t="ten" data-i="${i}" aria-pressed="${$('.ten[value="'+i+'"]').checked}">テンパイ</button>`:`<button data-t="riichi" data-i="${i}">リーチ</button><button data-t="win" data-i="${i}">和了</button>${gm.k||gm.hon?'':`<button data-t="first" data-i="${i}">起家</button>`}`}</div></div>`).join('')+`<div class="mid"><b>${ko?'半荘終了':$('#kyoku').textContent}</b><button data-t="draw">${tm?'流局を確定':'流局'}</button><button data-t="undo">戻す</button><button data-t="close">${ko?'結果を見る':'閉じる'}</button></div>`}
const shown=render;render=()=>{shown();if($('#qh').value)last=quick();
 const total=[0,0,0,0];(gm.games||[]).forEach(g=>g.forEach((v,i)=>total[i]+=v));
 $('#result').innerHTML=gm.games&&gm.games.length?'<p><b>半荘の成績</b></p>'+gm.games.map((g,n)=>`<p>${n+1}回目　${g.map((v,i)=>P[i]+' '+v.toFixed(1)).join('／')}</p>`).join('')+`<p><b>合計　${total.map((v,i)=>P[i]+' '+v.toFixed(1)).join('／')}</b></p>`:'';table()};
function finish(){if(gm.done)return;const first=gm.first||0,o=gm.pt.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]||(a[1]-first+4)%4-(b[1]-first+4)%4),u=UMA[$('#uma').value],r=[];
 gm.pt[o[0][1]]+=gm.kyo*1000;gm.kyo=0;o.forEach(([,i],n)=>r[i]=(gm.pt[i]-30000)/1000+u[n]+(n?0:20));gm.games=[...(gm.games||[]),r];gm.done=true}
let before;
sec.addEventListener('click',e=>{const id=e.target.id;before={k:gm.k,n:gm.log.length,last:gm.log[gm.log.length-1]};
 if(gm.done&&['apply','draw','end'].includes(id)){e.stopPropagation();gmsg('半荘は終了しています。「新しい対局」を押してください')}},true);
sec.addEventListener('click',e=>{const id=e.target.id;
 if(id=='topen'){view.hidden=false;try{document.documentElement.requestFullscreen().catch(()=>{});navigator.wakeLock.request('screen').then(l=>lock=l).catch(()=>{})}catch(x){}render();return}
 if(id=='end'){snap('半荘終了');finish()}
 else if((id=='apply'||id=='draw')&&gm.log[gm.log.length-1]!==before.last){const top=gm.pt[gm.oya]==Math.max(...gm.pt)&&gm.pt[gm.oya]>=30000;
  if(gm.pt.some(v=>v<0)||gm.k>=8||(gm.k==7&&before.k==7&&top))finish();
  $('#qh').value='';document.querySelectorAll('.ten').forEach(x=>x.checked=false);if(back){back=false;view.hidden=false;scrollTo(0,0)}}
 else if(id!='undo'&&id!='newg')return;
 render()});
view.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t,i=+b.dataset.i;
 if(t=='diff')base=base==i?null:i;
 else if(t=='riichi')$(`[data-rc="${i}"]`).click();
 else if(t=='first'){gm.oya=gm.first=i}
 else if(t=='ten'){const c=$('.ten[value="'+i+'"]');c.checked=!c.checked}
 else if(t=='draw'){if(tm){tm='';$('#draw').click()}else tm='d'}
 else if(t=='undo')$('#undo').click();
 else{view.hidden=true;tm='';try{lock.release();document.exitFullscreen().catch(()=>{})}catch(x){}
  if(t=='win'){$('#who').value=$('#from').value=i;back=true;sync();scrollTo(0,0)}else if(gm.done)sec.scrollIntoView()}
 render()});
render();

let always=false,pick=null,armed=false,shot='',shotOf;try{always=localStorage.mjtable=='1'}catch(e){}
const bar=document.createElement('div');bar.id='bar';bar.innerHTML='<button id="tback">◀ 卓へ</button><b id="bwho"></b><button id="bapply">反映</button><label><input type="checkbox" id="always">常に卓</label>';document.body.prepend(bar);
$('#always').checked=always;
const openT=()=>{view.hidden=false;pick=null;render()};
const t0=table;table=()=>{t0();if(view.hidden)return;const m=view.querySelector('.mid');
 if(base!=null)m.insertAdjacentHTML('afterbegin',`<small>${P[base]}との点差<br>同じ点を押すと戻る</small>`);
 if(pick)m.innerHTML=`<b>${P[pick.w]}の和了</b>`+(pick.from==null?`<button data-src="${pick.w}">ツモ</button>${[0,1,2,3].filter(i=>i!=pick.w).map(i=>`<button data-src="${i}">${P[i]}からロン</button>`).join('')}`:'<button data-how="cam">写真を撮る</button><button data-how="img">画像を選ぶ</button><button data-how="man">手で入力</button>')+'<button data-how="no">やめる</button>'};
view.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,i=+d.i;
 if(d.t=='win')pick={w:i,from:null};
 else if(d.src)pick.from=+d.src;
 else if(d.how){if(d.how!='no'){const {w,from}=pick;$('#who').value=w;$('#from').value=from;flag.tsumo=w==from;flag.riichi=!!(gm.rii||[]).includes(w);flag.double=false;$('#qh').value='';sync();view.hidden=true;back=true;scrollTo(0,0);if(d.how!='man')box.querySelectorAll('input[type=file]')[d.how=='cam'?0:1].click()}pick=null}
 else{if(d.t=='riichi'){if((gm.rii||[]).includes(i))e.stopImmediatePropagation();else gm.rii=[...(gm.rii||[]),i]}return}
 e.stopImmediatePropagation();render()},true);
sec.addEventListener('click',e=>{if((e.target.id=='apply'||e.target.id=='draw')&&gm.log[gm.log.length-1]!==before.last){gm.rii=[];if(always)view.hidden=false;render()}});
bar.addEventListener('click',e=>{if(e.target.id=='tback')openT();if(e.target.id=='bapply'){$('#apply').click();if(view.hidden)$('#gmsg').scrollIntoView({block:'center'})}});
bar.addEventListener('change',e=>{if(e.target.id=='always'){always=e.target.checked;try{localStorage.mjtable=always?'1':''}catch(x){}if(always)openT()}});
document.addEventListener('click',()=>{if(!armed){history.pushState({mj:1},'');armed=true}},true);
addEventListener('popstate',()=>{armed=false;if(view.hidden)openT();else{view.hidden=true;pick=null}history.pushState({mj:1},'');});
const r0=render;render=()=>{r0();$('#bwho').textContent=`${P[+$('#who').value]} ${flag.tsumo?'ツモ':'ロン'}`;
 if(shotOf!==cards){shotOf=cards;shot=cards.length?$('#cv').toDataURL('image/jpeg',.7):''}
 try{localStorage.mjwork=JSON.stringify({hand,melds,dora,ura,sel,flag,cards,uid,shot,who:$('#who').value,from:$('#from').value})}catch(e){}};
try{const w=JSON.parse(localStorage.mjwork);({hand,melds,dora,ura,sel,flag,cards,uid,shot}=w);shotOf=cards;$('#who').value=w.who;$('#from').value=w.from;sync();
 if(shot){const im=new Image();im.onload=()=>{const c=$('#cv');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);c.hidden=false};im.src=shot}}catch(e){}
if(always)view.hidden=false;render();

sec.querySelector('#kyoku').insertAdjacentHTML('afterend',`<div class="row"><label>起家（最初の親）<select id="first">${opt}</select></label></div>`);
sec.addEventListener('change',e=>{if(e.target.id=='first'){gm.oya=gm.first=+e.target.value;sync();render()}});
sec.addEventListener('click',e=>{if(e.target.id!='newg'||e.target.textContent!='新しい対局')return;
 hand=[];melds=[];dora=[];ura=[];flag={};sel=null;mode='hand';cards=[];fix=null;base=null;back=false;
 const c=$('#cv');c.width=0;c.hidden=true;$('#who').value=$('#from').value=0;$('#qh').value='';st('手牌を横1列にして、真上から撮ってください。');sync();render()});
const t1=table;table=()=>{t1();if(!view.hidden&&gm.done)view.querySelector('.mid').insertAdjacentHTML('beforeend','<button data-t="next">次の半荘</button>')};
view.addEventListener('click',e=>{if(e.target.dataset.t!='next')return;e.stopImmediatePropagation();$('#newg').click();$('#newg').click()},true);
const r1=render;render=()=>{r1();const f=$('#first');f.value=gm.first||0;f.disabled=!!(gm.k||gm.hon)};
render();
