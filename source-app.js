/* majiang-core (c) Satoshi Kobayashi, MIT License */
const Shoupai=require('@kobalab/majiang-core/lib/shoupai'),H=require('@kobalab/majiang-core/lib/hule'),Rule=require('@kobalab/majiang-core/lib/rule');
const $=s=>document.querySelector(s),HON=['東','南','西','北','白','發','中'],SU={m:'萬',p:'筒',s:'索'};
let hand=[],melds=[],dora=[],ura=[],win=null,flag={},uid=0,pick=null,photo='',dm='fix',session,cf={zf:0,mf:1,hon:0,kuitan:true,kiri:false,kazoe:true,dbl:false,ren2:false};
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
 const cv=$('#cv');cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);photo=cv.toDataURL('image/jpeg',.7);
 melds=[];dora=[];ura=[];flag={};
 hand=top.map(a=>{const m=document.createElement('canvas');m.width=64;m.height=88;m.getContext('2d').drawImage(img,Math.max(0,(a.x-ox)/k),Math.max(0,(a.y-oy)/k),(a.x2-a.x)/k,(a.y2-a.y)/k,0,0,64,88);return{id:++uid,t:NAMES[a.cls][1]+(+NAMES[a.cls][0]||5),src:m.toDataURL('image/jpeg',.85),low:a.conf<.7}});
 win=hand.length?hand[hand.length-1].id:null;render();st(`${hand.length}枚を認識（${((performance.now()-t0)/1000).toFixed(1)}秒）。違う牌はタップで修正`)}
const name=t=>t[0]=='z'?HON[t[1]-1]:(t[1]=='0'?'赤5':t[1])+SU[t[0]];
const face=t=>t[0]=='z'?`<b class="z${t[1]}">${HON[t[1]-1]}</b>`:`<b class="${t[0]}${t[1]=='0'?' red':''}">${+t[1]||5}<i>${SU[t[0]]}</i></b>`;
const doraOf=t=>{const s=t[0],n=+t[1]||5;return s+(s!='z'?n%9+1:n<5?n%4+1:(n-4)%3+5)};
const key=t=>t.replace('0','5'),all=()=>[...hand.map(x=>x.t),...melds.flatMap(m=>m.tiles),...dora,...ura];
const can=(ts,skip)=>{const a=all();if(skip)a.splice(a.indexOf(skip),1);a.push(...ts);return ts.every(t=>a.filter(x=>key(x)==key(t)).length<=4&&(t[1]!='0'||a.filter(x=>x==t).length<=1))};
const cap=()=>14-3*melds.length,open_=()=>melds.some(m=>m.open);
function one(tiles,winT,tsumo,mf){
 const p=[tiles.join('')+(tsumo?winT:''),...melds.map(m=>m.code)].join(','),lz=open_()?0:flag.double?2:flag.riichi?1:0;
 return H.hule(Shoupai.fromString(p),tsumo?null:winT+'=',H.hule_param({rule:Rule({'クイタンあり':cf.kuitan,'切り上げ満貫あり':cf.kiri,'数え役満あり':cf.kazoe,'ダブル役満あり':cf.dbl,'連風牌は2符':cf.ren2}),
  zhuangfeng:cf.zf,menfeng:mf,lizhi:lz,yifa:!!(lz&&flag.ippatsu),lingshang:!!(tsumo&&flag.rinshan),qianggang:!!(!tsumo&&flag.chankan),haidi:flag.haitei?(tsumo?1:2):0,tianhu:tsumo&&flag.tenho?(mf?2:1):0,
  baopai:[],fubaopai:null,changbang:cf.hon,lizhibang:0}))}
const marks=k=>hand.reduce((n,h)=>n+(h[k]||0),0)+melds.reduce((n,m)=>n+(m[k]||[]).reduce((a,b)=>a+(b||0),0),0);
function calc(){
 const need=cap()-hand.length,out=$('#out'),mf=cf.mf,ts=!!flag.tsumo;
 if(need>1)return out.innerHTML=`あと${need}枚`;
 if(need==1){const w=[];for(const s of 'mpsz')for(let n=1;n<=(s=='z'?7:9);n++){const t=s+n;if(!can([t]))continue;const r=one(hand.map(x=>x.t),t,ts,mf);if(r)w.push(name(t)+(r.defen?'':'（役なし）'))}
  return out.innerHTML=w.length?'待ち：'+w.join('、'):'あと1枚'}
 const x=hand.find(h=>h.id==win)||hand[hand.length-1],r=one(hand.filter(h=>h!=x).map(h=>h.t),x.t,ts,mf);
 if(!r)return out.innerHTML='和了の形ではありません。牌を確認してください';
 if(!r.defen)return out.innerHTML='役がありません。条件を確認してください';
 const D=r.damanguan,d=D?0:marks('d'),u=D||!(flag.riichi||flag.double)?0:marks('u'),h=D?0:r.fanshu+d+u,up=v=>Math.ceil(v/100)*100,hb=cf.hon;
 let b=D?8000*D:h>=13?(cf.kazoe?8000:6000):h>=11?6000:h>=8?4000:h>=6?3000:h>=5?2000:Math.min(2000,r.fu<<(h+2));if(!D&&cf.kiri&&r.fu<<(h+2)==1920)b=2000;
 const rank=D?(D>1?D+'倍役満':'役満'):b>=8000?'数え役満':b>=6000?'三倍満':b>=4000?'倍満':b>=3000?'跳満':b>=2000?'満貫':'';
 const c=up(b)+100*hb,p=up(2*b)+100*hb,total=ts?(mf?p+2*c:3*p):up(b*(mf?4:6))+300*hb;
 const pay=ts?(mf?`子${c.toLocaleString()}／親${p.toLocaleString()}`:`${p.toLocaleString()}オール`):'';
 const y=r.hupai.map(y=>y.name+(D?'':` ${y.fanshu}翻`)).concat(d?`ドラ ${d}翻`:[],u?`裏ドラ ${u}翻`:[]);
 out.innerHTML=`<div><b>${mf?'子':'親'}・${ts?'ツモ':'ロン'}</b>　${D?'':`${h}翻${r.fu}符 `}${rank}</div><strong>${total.toLocaleString()}点</strong> ${pay}<p>${y.join('・')}</p>`}
const tile=(t,a='')=>`<button class="t" ${a}>${face(t)}</button>`;
const badge=(d,u)=>(d?`<em>ド${d>1?'×'+d:''}</em>`:'')+(u?`<em class="u">裏${u>1?'×'+u:''}</em>`:'');
function render(){
 $('#cv').hidden=!photo;
 $('#cmp').innerHTML=hand.map(h=>`<button data-card="${h.id}" class="card ${h.id==win?'win':''} ${h.low?'low':''}">${h.src?`<img src="${h.src}">`:''}<span class="t">${face(h.t)}</span>${badge(h.d,h.u)}</button>`).join('')+(hand.length<cap()?'<button data-open="add" class="card plus">＋<br>追加</button>':'');
 $('#melds').innerHTML=melds.map((m,i)=>`<span data-m="${i}">${m.tiles.map((t,j)=>`<button class="t" data-mt="${j}">${face(t)}${badge((m.d||[])[j],(m.u||[])[j])}</button>`).join('')}</span>`).join('');
 document.querySelectorAll('[data-dm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dm==dm));
 document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',!!flag[b.dataset.f]));
 document.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.set=='tsumo'?!!flag.tsumo==+b.dataset.v:cf[b.dataset.set]==+b.dataset.v));
 document.querySelectorAll('[data-c]').forEach(e=>{e.type=='checkbox'?e.checked=cf[e.dataset.c]:e.value=cf[e.dataset.c]});
 try{calc()}catch(e){$('#out').textContent='計算できません。牌と条件を確認してください'}
 try{localStorage.mjw3=JSON.stringify({hand,melds,win,flag,uid,cf,photo})}catch(e){}}
function sheet(p){
 pick=p;const h=hand.find(x=>x.id==p.id),T={add:'追加する牌',dora:'ドラ表示牌（めくれている牌）',ura:'裏ドラ表示牌（めくれている牌）',pon:'ポンした牌',chi:'チーの一番小さい牌',kan:'明槓した牌',ankan:'暗槓した牌'};
 $('#sheet').innerHTML=`<p>${h?name(h.t)+' を選び直す':T[p.k]}</p>${h?'<div class="row"><button data-act="win">和了牌にする</button><button data-act="add">別の牌を追加</button><button data-act="del">削除</button></div>':''}`+['m','p','s','z'].map(s=>'<div class="pal">'+(s=='z'?[1,2,3,4,5,6,7]:[1,2,3,4,5,6,7,8,9]).map(n=>tile(s+n,`data-t="${s+n}"`)).join('')+'</div>').join('')+'<div class="row"><button data-act="close">閉じる</button></div>';
 if($('#sheet').hidden){$('#sheet').hidden=false;history.pushState({s:1},'')}}
const close=()=>{if(!$('#sheet').hidden)history.back()};
addEventListener('popstate',()=>{$('#sheet').hidden=true;pick=null});
function choose(t){
 const k=pick.k,s=t[0],n=+t[1]||5;let ok=false;
 if(k=='card'){const h=hand.find(x=>x.id==pick.id);if(ok=can([t],h.t)){h.t=t;h.low=false}}
 else if(k=='add'){if(ok=hand.length<cap()&&can([t])){const h={id:++uid,t};hand.push(h);if(!photo){const o=x=>'mpsz'.indexOf(x.t[0])*10+(+x.t[1]||4.9);hand.sort((a,b)=>o(a)-o(b))}win=h.id}}
 else{let ts,code;
  if(k=='chi'){if(s=='z'||n>7)return st('チーは1〜7を選んでください');ts=[t,s+(n+1),s+(n+2)];code=s+t[1]+'-'+(n+1)+(n+2)}
  else{ts=Array(k=='pon'?3:4).fill(s+n);if(t[1]=='0')ts[0]=t;code=s+ts.map(x=>x[1]).join('')+(k=='ankan'?'':'=')}
  const mine=hand.map(h=>key(h.t));let have=0;for(const x of ts){const i=mine.indexOf(key(x));if(i>=0){mine.splice(i,1);have++}}
  if(have>=3||(k=='chi'&&have==3)){for(const x of ts){const i=hand.findIndex(h=>key(h.t)==key(x));if(i>=0)hand.splice(i,1)}}
  if(ok=melds.length<4&&hand.length<=cap()-3&&can(ts)){melds.push({tiles:ts,code,open:k!='ankan'});if(open_()){flag.riichi=flag.double=flag.ippatsu=false;ura=[]}}}
 if(!ok)st('追加できません。枚数を確認してください');close();render()}
function mark(o,i){const k=dm=='dora'?'d':'u';if(i==null)o[k]=((o[k]||0)+1)%4;else{(o[k]=o[k]||[])[i]=((o[k][i]||0)+1)%4}if(k=='u'&&!flag.double&&!open_())flag.riichi=true;render()}
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-m]');if(!b)return;const d=b.dataset,m=b.closest('[data-m]');
 if(d.t)return choose(d.t);
 if(d.card){const h=hand.find(x=>x.id==d.card);if(dm!='fix')return mark(h);return sheet({k:'card',id:h.id})}
 if(d.open)return sheet({k:d.open});
 if(d.act){if(d.act=='add')return sheet({k:'add'});if(d.act=='win')win=pick.id;if(d.act=='del')hand=hand.filter(x=>x.id!=pick.id);close();return render()}
 if(d.dm){dm=d.dm;return render()}
 if(d.set){if(d.set=='tsumo')flag.tsumo=!!+d.v;else cf[d.set]=+d.v;return render()}
 if(m&&dm!='fix'){if(d.mt!=null)mark(melds[+m.dataset.m],+d.mt);return}
 if(m)melds.splice(+m.dataset.m,1);else if(d.f){flag[d.f]=!flag[d.f];if(d.f=='riichi')flag.double=false;if(d.f=='double')flag.riichi=false}
 else if(b.id=='clear'){try{const s=JSON.parse(localStorage.mjdata2||'[]');for(const h of hand)if(h.src)s.push({label:h.t,image:h.src});localStorage.mjdata2=JSON.stringify(s)}catch(x){}hand=[];melds=[];flag={};dm='fix';win=null;photo='';cf.hon=0;st('写真を撮るか、＋で牌を入力')}
 else if(b.id=='export'){let s='[]';try{s=localStorage.mjdata2||s}catch(x){}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));a.download='mahjong-data.json';a.click()}
 else return;render()});
document.addEventListener('change',e=>{const k=e.target.dataset.c;if(k){cf[k]=e.target.type=='checkbox'?e.target.checked:Math.max(0,+e.target.value||0);render()}else if(e.target.type=='file'){const f=e.target.files[0];if(f)recognize(f).catch(x=>st('認識できませんでした：'+x.message));e.target.value=''}});
function paint(){if(!photo)return;const i=new Image();i.onload=()=>{const c=$('#cv');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0)};i.src=photo}
try{const w=JSON.parse(localStorage.mjw3);({hand,melds,win,flag,uid,cf,photo}=w)}catch(e){}
render();paint();
