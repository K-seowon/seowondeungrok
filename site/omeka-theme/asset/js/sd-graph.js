
{
const ROOT=document.getElementById('sd-graph');
if(!ROOT.dataset.people)ROOT.dataset.people=ROOT.dataset.graphs.replace(/graphs\/$/,'people/');
if(!ROOT.dataset.seowonUrl)ROOT.dataset.seowonUrl=location.pathname;
const DATA={};
// 서원2026에도 있는 서원은 서원마실 관계그래프와 같은 그림(사진 또는 서원 아이콘)으로 보여 줌
let SWI={};
let PSI={};
/* 아이콘 그림의 가로세로 비율(서원마실처럼 원 안 65% 상자에 비율 지켜 넣기) */
const AR={};
function ar(u){if(!u)return 1;if(AR[u]==null){AR[u]=1;const im=new Image();im.onload=()=>{if(im.naturalWidth&&im.naturalHeight){AR[u]=im.naturalWidth/im.naturalHeight;try{if(cy&&!cy.destroyed())cy.style().update()}catch(e){}}};im.src=u}return AR[u]}
const icW=ele=>ele.data('size')*.65*Math.min(1,ar(ele.data('icon')))+'px',icH=ele=>ele.data('size')*.65*Math.min(1,1/ar(ele.data('icon')))+'px';
const SWIP=Promise.all([
  fetch(ROOT.dataset.graphs.replace(/graphs\/$/,'sw2026-seowon-icons.json'),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{SWI=j}).catch(()=>{}),
  fetch(ROOT.dataset.graphs.replace(/graphs\/$/,'sw2026-person-icons.json'),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{PSI=j}).catch(()=>{})]);
const psIcon=id=>PSI[id]||icon('person','#5B4636');
const swIcon=id=>SWI[id]?SWI[id][0]:icon('seowon','#1D2A30');
const swPhoto=id=>SWI[id]&&SWI[id][1]?1:0;
let MAP=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AT={
 FoundationPetition:['건립 요청','#8A5A2B','found'],
 RoyalDesignationPetition:['사액 요청','#3B4F8C','plaque'],
 AdditionalEnshrinementPetition:['추향 요청','#7A4E7E','tablet'],
 RestorationPetition:['복설 요청','#2F6B6A','restore'],
 AbolitionPetition:['훼철 요청','#6B6458','abolish'],
 RestoredDesignationPetition:['복액 요청','#3B4F8C','plaqueR'],
 RevokedDesignationPetition:['철액 요청','#6B6458','plaqueX'],
 ReEnshrinementPetition:['복향 요청','#7A4E7E','tabletR'],
 DeEnshrinementPetition:['출향 요청','#7A4E7E','tabletX'],
 RS_RoyalDesignation:['사액 요청','#3B4F8C','plaque']};
const RS={Approved:['허가','#2E7D4F'],Rejected:['불허','#B3261E'],Deferred:['보류','#E0A800']};
const P={
sfound:'<path d="M3 22c8 0 14-4 21-12 7 8 13 12 21 12"/><path d="M9 22h30"/><path d="M12 22v17M36 22v17M20 22v17M28 22v17"/><path d="M6 40h36"/><path d="M41 3v9M36.5 7.5h9"/>',
seowon:'<path d="M3 20c8 0 14-4 21-12 7 8 13 12 21 12"/><path d="M9 20h30"/><path d="M12 20v19M36 20v19M20 20v19M28 20v19"/><path d="M6 40h36"/><path d="M20 30h8"/>',
found:'<path d="M7 40h34M11 40V23M20 40V23M29 40V23M8 23h26M9 23l12-9 12 9"/><path d="M39 6v11M33.5 11.5h11"/>',
plaque:'<path d="M15 6l9 7 9-7"/><rect x="6" y="13" width="36" height="19" rx="2"/><text x="24" y="27.5" font-size="11" text-anchor="middle" font-family="serif" stroke="none" fill="COL">賜額</text><path d="M11 32v7M37 32v7"/>',
tablet:'<path d="M9 40V19a4 4 0 0 1 8 0v21M20 40V15a4 4 0 0 1 8 0v25M31 40V19a4 4 0 0 1 8 0v21M5 40h38"/><path d="M24 4v7M20.5 7.5h7"/>',
abolish:'<path d="M7 40h34M11 40V23M20 40V23M29 40V23M8 23h26M9 23l12-9 12 9"/><path d="M35 4l9 9M44 4l-9 9"/>',
restore:'<path d="M7 40h34M11 40V23M20 40V23M29 40V23M8 23h26M9 23l12-9 12 9"/><path d="M44 9a5.5 5.5 0 1 1-2-4.3M42.5 2.5v3h3"/>',
plaqueR:'<path d="M15 6l9 7 9-7"/><rect x="6" y="13" width="36" height="19" rx="2"/><text x="24" y="27.5" font-size="11" text-anchor="middle" font-family="serif" stroke="none" fill="COL">復額</text><path d="M11 32v7M37 32v7"/>',
plaqueX:'<path d="M15 6l9 7 9-7"/><rect x="6" y="13" width="36" height="19" rx="2"/><path d="M14 17l20 11M34 17L14 28"/><path d="M11 32v7M37 32v7"/>',
tabletR:'<path d="M9 40V19a4 4 0 0 1 8 0v21M20 40V15a4 4 0 0 1 8 0v25M31 40V19a4 4 0 0 1 8 0v21M5 40h38"/><path d="M29 7a4.5 4.5 0 1 1-1.5-3.4M27.5 1.5v2.5H30"/>',
tabletX:'<path d="M9 40V19a4 4 0 0 1 8 0v21M20 40V15a4 4 0 0 1 8 0v25M31 40V19a4 4 0 0 1 8 0v21M5 40h38"/><path d="M20.5 7.5h7"/>',
person:'<ellipse cx="24" cy="14" rx="15" ry="3"/><path d="M18.5 13V7h11v6"/><circle cx="24" cy="22.5" r="5"/><path d="M11 43c0-8 5.5-13 13-13s13 5 13 13"/><path d="M24 30l-4 6M24 30l4 6"/>'
};
const svgURI=s=>'data:image/svg+xml;utf8,'+encodeURIComponent(s);
const icon=(k,col)=>svgURI(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[k].replace('COL',col)}</svg>`);
const BLANK=svgURI('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"></svg>');
/* 인장: 허가=인주, 불허=먹, 보류=회색 테두리 */
function seal(r){
  const [t,c]=RS[r];const fill=c,tc=r==='Deferred'?'#1D2A30':'#fff';
  const txt=`<text x="32" y="39" font-size="17" font-weight="900" text-anchor="middle" font-family="serif" fill="${tc}" letter-spacing="1">${t}</text>`;
  return svgURI(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g transform="rotate(-9 32 32)"><rect x="7" y="9" width="50" height="46" rx="7" fill="${fill}" stroke="${c}" stroke-width="2.5"/><rect x="11.5" y="13.5" width="41" height="37" rx="4" fill="none" stroke="${tc}" stroke-width="1.4" opacity=".85"/>${txt}</g></svg>`);
}
const short=l=>l.replace(/,\s*[\d?~-]+\)$/,')');
const yr=d=>d?d.slice(0,4):'';
const dot=d=>d?d.replaceAll('-','.'):'';

let cy=null,G=null,showPeople=true;

function model(S){
  const d=DATA[S],N={};
  d.nodes.forEach(n=>N[n.id]={...n});
  let acts=Object.values(N).filter(n=>n.type==='act').sort((a,b)=>(a.date||'').localeCompare(b.date||''));
  const evOf={},docs={},peti={},exist={},joint={};
  d.edges.forEach(e=>{
    if(e.label==='사건의 일부')evOf[e.source]=e.target;
    if(e.label==='기록하다')(docs[e.target]??=[]).push(e.source);
    if(e.label==='제향 청원')(peti[e.source]??=[]).push({p:e.target,r:e.result||''});
    if(e.label==='기존 제향인물')(exist[e.source]??=[]).push(e.target);
    if(e.label==='합향')(joint[e.source]??=[]).push(e.target);
  });
  acts.forEach(a=>{
    a.ev=evOf[a.id];a.docs=docs[a.id]||[];a.exist=exist[a.ev]||[];a.joint=joint[a.id]||[];
    a.itemLevel=!a.result&&(peti[a.id]||[]).some(x=>x.r);
    a.peti=(peti[a.id]||[]).map(x=>({p:x.p,r:x.r||a.result||'',item:!!x.r}));
  });
  /* 같은 날짜·같은 종류·같은 결과의 행위는 한 노드로 합친다 */
  const sig=a=>[a.atype,a.date,a.result||'',a.itemLevel?[...new Set(a.peti.map(x=>x.r))].sort().join(','):''].join('|');
  const merged=[];const bySig={};
  acts.forEach(a=>{
    const k=sig(a),m=bySig[k];
    if(!m){bySig[k]=a;a.ids=[a.id];merged.push(a);return}
    m.ids.push(a.id);
    a.docs.forEach(x=>{if(!m.docs.includes(x))m.docs.push(x)});
    a.joint.forEach(x=>{if(!m.joint.includes(x))m.joint.push(x)});
    a.exist.forEach(x=>{if(!m.exist.includes(x))m.exist.push(x)});
    a.peti.forEach(x=>{if(!m.peti.some(y=>y.p===x.p))m.peti.push(x)});
    delete N[a.id];
  });
  acts=merged;
  acts.forEach(a=>{const sib=acts.filter(b=>b.ev===a.ev);a.nth=sib.indexOf(a)+1;a.of=sib.length});
  /* 표시 규칙(데이터는 그대로):
     - 첫 요청이 건립 요청이면 서원 노드와 합친다.
     - 서원 노드: 건립 요청의 제향 인물, 처음 사액 요청의 제향 인물, 출처가 기록되지 않은 기존 제향 인물.
     - 추향 요청: 그 요청에서 추가로 배향을 청한 인물.
     - 뒤의 건립·사액 요청: 앞에 없던 새 인물만. */
  const found=acts[0]&&acts[0].atype==='FoundationPetition'?acts[0]:null;
  const known=new Set(),swP=[];
  let base=false;
  acts.forEach(a=>{
    a.joint.forEach(p=>known.add(p));
    const ps=a.peti.map(o=>o.p);
    if(a===found){ps.forEach(p=>{swP.push(p);known.add(p)});a.show=[];base=true;return}
    if(/AdditionalEnshrinement|ReEnshrinement/.test(a.atype)){a.show=a.peti;ps.forEach(p=>known.add(p));return}
    if(!base&&a.atype==='RoyalDesignationPetition'){ps.forEach(p=>{if(!known.has(p)){swP.push(p);known.add(p)}});a.show=[];base=true;return}
    a.show=a.peti.filter(o=>!known.has(o.p));ps.forEach(p=>known.add(p));
  });
  Object.values(exist).flat().forEach(p=>{if(!known.has(p)){swP.push(p);known.add(p)}});
  const shown=acts;
  /* 배치: 서원 왼쪽, 요청은 날짜순 가로 한 줄, 인물은 각 요청 아래 */
  const pos={};
  pos[S]={x:0,y:0};
  /* 서원의 제향 인물은 서원 아래쪽 부채꼴로 */
  const rings=[[0,7,swP.length<=3?190:260],[7,18,380]];
  rings.forEach(([s,e,r])=>{const g=swP.slice(s,e),n=g.length;g.forEach((p,k)=>{const ang=(n===1?90:30+k*120/(n-1))*Math.PI/180;pos[p]={x:Math.cos(ang)*r,y:Math.sin(ang)*r}})});
  /* 요청이 많으면 여러 줄로 꺾어 놓는다 */
  /* 요청이 많으면 지그재그로 꺾어(다음 줄은 반대 방향) 되돌아오는 긴 선이 없게 */
  const x0=swP.length>7?480:swP.length>3?380:300,ROW=1650;
  let x=x0,y=0,deep=0,inRow=0,dir=1;
  shown.forEach(a=>{
    const ps=[...a.show.map(o=>o.p),...a.joint].filter(p=>!(p in pos));
    const c=Math.min(5,Math.max(1,ps.length));
    const w=Math.max(210,c*94+30);
    if(inRow&&(dir>0?x+w>x0+ROW:x-w<x0)){y+=Math.max(300,deep+220);deep=0;inRow=0;dir=-dir;x=dir>0?x0:x0+ROW}
    const ax=x+dir*w/2;
    pos[a.id]={x:ax,y};
    ps.forEach((p,k)=>{pos[p]={x:ax+((k%c)-(c-1)/2)*94,y:y+180+Math.floor(k/c)*104}});
    if(ps.length)deep=Math.max(deep,180+Math.floor((ps.length-1)/c)*104+60);
    x+=dir*(w+60);inRow++;
  });
  return {S,N,acts:shown,all:acts,found,swP,pos};
}

function render(S){
  G=model(S);
  const els=[],sw=G.N[S];
  els.push({group:'nodes',data:{id:S,type:'seowon',label:sw.label.replace(/\s*\(/,'\n('),ring:'#1D2A30',icon:swIcon(S),photo:swPhoto(S),seal:BLANK,size:104},position:G.pos[S]});
  G.acts.forEach(a=>{
    const [t,c,k]=AT[a.atype]||[a.atype,'#6B6458','found'];
    els.push({group:'nodes',data:{id:a.id,type:'act',label:`${t}\n${dot(a.date)}`,ring:c,icon:icon(k,c),seal:RS[a.result]?seal(a.result):BLANK,size:72},position:G.pos[a.id]});
  });
  const seen=new Set();
  [...G.swP,...G.acts.flatMap(a=>[...a.show.map(o=>o.p),...a.joint])].forEach(p=>{
    if(seen.has(p))return;seen.add(p);
    const n=G.N[p];
    els.push({group:'nodes',data:{id:p,type:'person',label:short(n.label).replace(/\(/,'\n('),ring:'#A07D5A',icon:psIcon(p),seal:BLANK,size:50},position:G.pos[p]});
  });
  G.acts.forEach((a,i)=>{
    const prev=i?G.acts[i-1]:null;
    let label='',kind='spine';
    if(!prev){kind='same'}
    else if(prev.ev===a.ev){label='이어서';kind='same'}
    else{const g=+yr(a.date)-+yr(prev.date);label=g>0?`${g}년 뒤`:'같은 해'}
    els.push({group:'edges',data:{id:'s'+i,source:prev?prev.id:S,target:a.id,label,kind,cpd:(i%2?1:-1)*22}});
  });
  let k=0;
  G.swP.forEach((p,j)=>els.push({group:'edges',data:{id:'p'+(k++),source:S,target:p,label:'',kind:'exist',cpd:(j%2?1:-1)*16}}));
  G.acts.forEach(a=>a.show.forEach(({p,r,item})=>els.push({group:'edges',data:{id:'p'+(k++),source:a.id,target:p,label:'',tl:item&&RS[r]?RS[r][0]:'',kind:'peti',res:item?r:'none',cpd:(k%2?1:-1)*16}})));
  G.acts.forEach(a=>a.joint.forEach(p=>els.push({group:'edges',data:{id:'p'+(k++),source:a.id,target:p,label:'합향',kind:'joint'}})));
  build(els);
}
function build(els){
  if(cy)cy.destroy();
  cy=cytoscape({container:document.getElementById('cy'),elements:els,layout:{name:'preset'},minZoom:.2,maxZoom:2.5,wheelSensitivity:.25,
    style:[
      {selector:'node',style:{'background-image-crossorigin':'null','shape':'ellipse','width':'data(size)','height':'data(size)','background-color':'#fff','background-image':'data(icon)','background-fit':'contain','background-width':'64%','background-height':'64%','border-width':3,'border-color':'data(ring)','label':'data(label)','font-family':'Noto Sans KR, sans-serif','font-size':12,'color':'#1D2A30','text-valign':'bottom','text-margin-y':7,'text-wrap':'wrap','text-max-width':130,'text-background-color':'#F4F0E6','text-background-opacity':.85,'text-background-padding':2,'min-zoomed-font-size':6,'line-height':1.25}},
      {selector:'node[type="seowon"]',style:{'font-size':17,'font-weight':700,'border-width':4,'font-family':'Noto Serif KR, serif','background-image':ele=>[ele.data('icon'),ele.data('seal')],'background-image-crossorigin':['null','null'],'background-fit':ele=>[ele.data('photo')?'cover':'contain','contain'],'background-width':ele=>[ele.data('photo')?'100%':'64%','40px'],'background-height':ele=>[ele.data('photo')?'100%':'64%','40px'],'background-position-x':['50%','62px'],'background-position-y':['50%','60px'],'background-clip':['node','none'],'background-image-containment':['inside','over'],'bounds-expansion':40,'text-valign':'top','text-margin-y':-10}},
      {selector:'node[type="act"]',style:{'background-image':ele=>[ele.data('icon'),ele.data('seal')],'background-fit':['contain','contain'],'background-width':['62%','40px'],'background-height':['62%','40px'],'background-position-x':['50%','50px'],'background-position-y':['50%','32px'],'background-clip':['node','none'],'background-image-containment':['inside','over'],'bounds-expansion':40,'font-size':13.5,'font-weight':700,'text-margin-y':12}},
      {selector:'node[type="person"]',style:{'font-size':13,'border-width':2.5,'min-zoomed-font-size':0}},
      {selector:'node[type="center"]',style:{'font-size':18,'font-weight':700,'font-family':'Noto Serif KR, serif','border-width':4,'text-valign':'top','text-margin-y':-10}},
      {selector:'edge',style:{'curve-style':'unbundled-bezier','control-point-distances':ele=>ele.data('cpd')??18,'control-point-weights':.5,'width':2,'line-color':'#9C9484','target-arrow-color':'#9C9484','target-arrow-shape':'triangle','arrow-scale':.9,'label':'data(label)','font-size':12,'color':'#6B6458','text-background-color':'#F4F0E6','text-background-opacity':1,'text-background-padding':3,'text-margin-y':-13,'min-zoomed-font-size':7}},
      {selector:'edge[kind="same"],edge[kind="spine"]',style:{'width':2.6,'line-color':'#1D2A30','target-arrow-color':'#1D2A30'}},
      {selector:'edge[kind="same"]',style:{'color':'#1D2A30','font-weight':700}},
      {selector:'edge[kind="enshrine"]',style:{'width':2.4,'line-color':'#5B4636','target-arrow-color':'#5B4636','font-size':12,'font-weight':700,'color':'#5B4636','text-rotation':'none','text-margin-y':0,'text-background-color':'#EAE3D3','text-background-shape':'roundrectangle'}},
      {selector:'edge[kind="ask"]',style:{'width':1.6,'line-color':'#B9AE9A','target-arrow-color':'#B9AE9A'}},
      {selector:'edge[kind="peti"],edge[kind="exist"]',style:{'width':1.6,'arrow-scale':.7,'line-color':'#A89C88','target-arrow-color':'#A89C88','text-rotation':'none','text-margin-y':0,'font-size':11,'font-weight':900,'font-family':'Noto Serif KR, serif','color':'#fff','text-background-opacity':1,'text-background-shape':'roundrectangle','text-background-padding':3,'min-zoomed-font-size':6}},
      {selector:'edge[kind="joint"]',style:{'width':1.6,'arrow-scale':.7,'line-color':'#A89C88','target-arrow-color':'#A89C88','font-size':12,'font-weight':700,'color':'#5B4636','text-rotation':'none','text-margin-y':0,'text-background-color':'#EAE3D3','text-background-opacity':1,'text-background-shape':'roundrectangle','text-background-padding':3}},
      {selector:'edge[kind="peti"][tl!=""]',style:{'target-label':'data(tl)','target-text-offset':40,'target-text-margin-y':-2}},
      {selector:'edge[kind="peti"][res="Approved"]',style:{'text-background-color':'#2E7D4F'}},
      {selector:'edge[kind="peti"][res="Rejected"]',style:{'text-background-color':'#B3261E'}},
      {selector:'edge[kind="peti"][res="Deferred"]',style:{'text-background-color':'#E0A800','color':'#1D2A30'}},
      /* 서원마실 관계그래프와 같은 모양: 연한 바탕의 둥근 노드, 종류별 얇은 테두리, 이름은 아래(흰 테두리 글씨), 가는 곡선과 작은 화살표 */
      {selector:'node',style:{'background-color':'#fffdf7','border-width':2,'color':'#2f2a24','text-background-opacity':0,'text-outline-color':'#fffcf3','text-outline-width':3,'text-valign':'bottom','text-margin-y':7}},
      {selector:'node[type="seowon"]',style:{'border-color':'#a8322d','border-width':2.4}},
      {selector:'node[type="person"],node[type="center"]',style:{'border-color':'#3b3a36','border-width':1.8}},
      {selector:'node[type="act"]',style:{'border-width':2}},
      {selector:'node[type="seowon"]',style:{'background-fit':ele=>[ele.data('photo')?'cover':'none','none'],'background-width':ele=>[ele.data('photo')?'100%':icW(ele),ele.data('size')*.4+'px'],'background-height':ele=>[ele.data('photo')?'100%':icH(ele),ele.data('size')*.4+'px'],'background-position-x':ele=>['50%',ele.data('size')*.6+'px'],'background-position-y':ele=>['50%',ele.data('size')*.58+'px']}},
      {selector:'node[type="act"]',style:{'background-fit':['none','none'],'background-width':ele=>['62%',ele.data('size')*.55+'px'],'background-height':ele=>['62%',ele.data('size')*.55+'px'],'background-position-x':ele=>['50%',ele.data('size')*.7+'px'],'background-position-y':ele=>['50%',ele.data('size')*.45+'px'],'text-margin-y':5}},
      {selector:'node[type="person"]',style:{'text-margin-y':6}},
      /* 그림은 원 지름의 65% 크기로 가운데에(서원마실과 같음). 사진만 원을 꽉 채움 */
      {selector:'node[type="person"],node[type="center"]',style:{'background-fit':'none','background-width':icW,'background-height':icH}},
      {selector:'node.focus',style:{'border-color':'#b5352b','border-width':4,'underlay-color':'#b5352b','underlay-opacity':.1,'underlay-padding':8,'underlay-shape':'ellipse','text-margin-y':10,'font-weight':700}},
      {selector:'.hid',style:{'display':'none'}},
      {selector:'.fade',style:{'opacity':.14}},
      {selector:'node:selected',style:{'overlay-color':'#B0362A','overlay-opacity':.14,'overlay-padding':7,'overlay-shape':'ellipse'}}
    ]});
  window._cy=cy;
  cy.on('tap','node',ev=>openDetail(ev.target.id()));
  cy.on('tap',ev=>{if(ev.target===cy)closeDetail()});
  cy.on('mouseover','node',ev=>{cy.elements().not(ev.target.closedNeighborhood()).addClass('fade');ev.target.connectedEdges().addClass('hl')});
  cy.on('mouseout','node',()=>{cy.elements().removeClass('fade');cy.edges().removeClass('hl')});
  cy.container().onmouseleave=()=>{cy.elements().removeClass('fade');cy.edges().removeClass('hl')};
  cy.getElementById(G.mode==='person'?G.C:G.S).addClass('focus');
  applyPeople();head();
  requestAnimationFrame(()=>fit());
  physics();
}
/* 살짝 움직이는 그래프: 각 노드는 제자리(앵커)로 당겨지고, 연결선은 용수철처럼 이웃을 끌며, 가까운 노드는 서로 밀어낸다.
   노드를 끌면 이웃이 따라오고, 놓은 자리가 새 제자리가 된다. */
let phys=null;
function physics(){
  if(phys)cancelAnimationFrame(phys.raf);
  const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ns=cy.nodes().map(n=>{const p=n.position();return {n,ax:p.x,ay:p.y,vx:0,vy:0}});
  const by={};ns.forEach(o=>by[o.n.id()]=o);
  const es=cy.edges().map(e=>{const a=by[e.source().id()],b=by[e.target().id()];return {e,a,b,len:Math.hypot(a.ax-b.ax,a.ay-b.ay)}});
  /* 선마다 휘는 방향과 정도를 다르게 */
  const bend=()=>{};
  bend();
  if(!still)ns.forEach(o=>{if(o.n.data('type')!==(G.mode==='person'?'center':'seowon')){const p=o.n.position();o.n.position({x:p.x+(Math.random()-.5)*36,y:p.y+(Math.random()-.5)*36})}});
  let quiet=0;
  function tick(){
    if(!cy||cy.destroyed())return;
    const vis=ns.filter(o=>o.n.visible());
    vis.forEach(o=>{const p=o.n.position();o.fx=(o.ax-p.x)*.012;o.fy=(o.ay-p.y)*.012});
    es.forEach(e=>{if(!e.a.n.visible()||!e.b.n.visible())return;const pa=e.a.n.position(),pb=e.b.n.position(),dx=pb.x-pa.x,dy=pb.y-pa.y,d=Math.hypot(dx,dy)||1,f=(d-e.len)*.01;e.a.fx+=f*dx/d;e.a.fy+=f*dy/d;e.b.fx-=f*dx/d;e.b.fy-=f*dy/d});
    for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++){const a=vis[i],b=vis[j],pa=a.n.position(),pb=b.n.position(),dx=pb.x-pa.x,dy=pb.y-pa.y,d2=dx*dx+dy*dy;if(d2>12000||d2<1)continue;const d=Math.sqrt(d2),f=(110-d)*.02;a.fx-=f*dx/d;a.fy-=f*dy/d;b.fx+=f*dx/d;b.fy+=f*dy/d}
    let mv=0;
    cy.batch(()=>vis.forEach(o=>{if(o.n.grabbed()||o.n.data('type')===(G.mode==='person'?'center':'seowon')){o.vx=o.vy=0;return}o.vx=(o.vx+o.fx)*.86;o.vy=(o.vy+o.fy)*.86;mv=Math.max(mv,Math.abs(o.vx)+Math.abs(o.vy));const p=o.n.position();o.n.position({x:p.x+o.vx,y:p.y+o.vy})}));
    bend();
    quiet=mv<.02?quiet+1:0;
    if(quiet>30){phys.raf=0;keepInView();return}
    phys.raf=requestAnimationFrame(tick);
  }
  phys={raf:0,wake(){if(!phys.raf){quiet=0;phys.raf=requestAnimationFrame(tick)}}};
  cy.on('grab drag',()=>phys.wake());
  cy.on('free','node',ev=>{const o=by[ev.target.id()];const p=ev.target.position();o.ax=p.x;o.ay=p.y;phys.wake()});
  if(still)return;
  phys.raf=requestAnimationFrame(tick);
}
/* 인물 중심 그래프 */
function personModel(d){
  const N={},C=d.person;
  N[C.id]={...C,type:'center'};
  d.seowons.forEach(s=>N[s.id]={id:s.id,type:'seowon',label:s.name,meta:{소재지:s.loc,지역:s.region,백과:s.백과,lat:s.lat,lon:s.lon},exist:s.exist});
  Object.entries(d.docs).forEach(([id,m])=>N[id]={id,type:'doc',meta:m});
  const bySw={},sig={};
  d.acts.forEach(a=>{
    const k=[a.seowon,a.atype,a.date,a.res,a.role].join('|');
    if(sig[k]){a.docs.forEach(x=>{if(!sig[k].docs.includes(x))sig[k].docs.push(x)});return}
    if(N[a.id]&&N[a.id].type==='act'){return}
    const n={id:a.id,type:'act',atype:a.atype,date:a.date,result:a.res,docs:[...a.docs],seowon:a.seowon,ev:a.ev,role:a.role};
    sig[k]=n;N[a.id]=n;(bySw[a.seowon]??=[]).push(n);
  });
  const sws=d.seowons.map(s=>N[s.id]);
  sws.forEach(s=>{const as=bySw[s.id]||[];s.acts=as.sort((x,y)=>(x.date||'').localeCompare(y.date||''));
    s.ok=s.exist||as.some(a=>a.result==='Approved'||a.role==='joint')});
  /* 배치: 인물 가운데, 서원은 둘레, 요청은 서원 바깥쪽으로 날짜순 */
  /* 화면 가로세로 비율에 맞춘 타원으로 펼쳐 넓은 화면을 고루 씀 */
  const box=document.getElementById('cy'),asp=Math.max(.8,Math.min(2.2,(box.clientWidth||800)/((box.clientHeight||600)-120||480)));
  const pos={},n=sws.length,two=n>8,R=Math.max(240,n*(two?62:110)/(Math.PI*(1+asp)));
  pos[C.id]={x:0,y:0};
  sws.forEach((s,i)=>{
    const ang=(-90+i*360/Math.max(n,1))*Math.PI/180,cx=Math.cos(ang)*asp,cy=Math.sin(ang),L=Math.hypot(cx,cy)||1,Ri=two&&i%2?R*1.45:R;
    pos[s.id]={x:cx*Ri,y:cy*Ri};
    s.acts.forEach((a,k)=>{const d=150*(k+1);pos[a.id]={x:cx*Ri+cx/L*d,y:cy*Ri+cy/L*d}});
  });
  return {mode:'person',C:C.id,N,sws,pos,all:sws.flatMap(s=>s.acts)};
}
function renderPerson(d){
  G=personModel(d);
  const els=[],C=G.N[G.C];
  els.push({group:'nodes',data:{id:C.id,type:'center',label:short(C.label).replace(/\(/,'\n('),ring:'#5B4636',icon:psIcon(C.id),seal:BLANK,size:96},position:G.pos[C.id]});
  G.sws.forEach((s,i)=>{
    els.push({group:'nodes',data:{id:s.id,type:'seowon',label:s.label.replace(/\s*\(/,'\n('),ring:'#1D2A30',icon:swIcon(s.id),photo:swPhoto(s.id),seal:BLANK,size:80},position:G.pos[s.id]});
    els.push({group:'edges',data:{id:'c'+i,source:C.id,target:s.id,label:s.ok?'제향':'',kind:s.ok?'enshrine':'ask',cpd:(i%2?1:-1)*20}});
    s.acts.forEach((a,k)=>{
      const [t,c,ic]=AT[a.atype]||[a.atype,'#6B6458','found'];
      els.push({group:'nodes',data:{id:a.id,type:'act',label:`${t}${a.role==='joint'?'(합향)':''}\n${dot(a.date)}`,ring:c,icon:icon(ic,c),seal:RS[a.result]?seal(a.result):BLANK,size:66},position:G.pos[a.id]});
      const prev=k?s.acts[k-1]:null;
      let label='';
      if(prev){if(prev.ev===a.ev)label='이어서';else{const g=+yr(a.date)-+yr(prev.date);label=g>0?`${g}년 뒤`:'같은 해'}}
      els.push({group:'edges',data:{id:'a'+i+'_'+k,source:prev?prev.id:s.id,target:a.id,label,kind:prev&&prev.ev===a.ev?'same':'spine',cpd:(k%2?1:-1)*14}});
    });
  });
  build(els);
}
function applyPeople(){if(cy)cy.nodes('[type="person"]').toggleClass('hid',!showPeople)}
function fit(anim){
  const left=detail.classList.contains('open')?detail.offsetWidth:0,pad=Math.round(Math.min(60,Math.max(14,cy.width()*.035)));
  const els=cy.nodes(':visible'),bb=els.boundingBox();
  const W=cy.width()-left-2*pad,H=cy.height()-2*pad-90;
  const z=Math.max(.25,Math.min(1.4,W/bb.w,H/bb.h));
  const pan={x:left+pad+(W-bb.w*z)/2-bb.x1*z,y:pad+40+(H-bb.h*z)/2-bb.y1*z};
  if(anim){cy.stop();cy.animate({zoom:z,pan},{duration:450,easing:'ease-out'})}else{cy.zoom(z);cy.pan(pan)}
}
/* 그래프 일부가 화면 밖으로 나가면 화면 안으로 다시 맞춤 */
function keepInView(){
  if(!cy||cy.destroyed())return;
  const left=detail.classList.contains('open')?detail.offsetWidth:0,bb=cy.nodes(':visible').renderedBoundingBox();
  if(bb.x1<left+4||bb.y1<4||bb.x2>cy.width()-4||bb.y2>cy.height()-80)fit(true);
}
function head(){
  if(G.mode==='person'){
    const c=G.N[G.C],m=c.meta||{};
    {const pm=pmeta(c);document.getElementById('swname').textContent=`${short(c.label).replace(/\(.*$/,'')}(${pm.한자?pm.한자+', ':''}${pm.생몰})`;}
    document.getElementById('swinfo').textContent='제향을 청한 서원과 청원의 흐름';
    const st=[`서원 ${G.sws.length}곳`,`청원 ${G.all.length}건`],ys=G.all.map(a=>yr(a.date)).filter(Boolean).sort();
    if(ys.length)st.unshift(`${ys[0]}–${ys[ys.length-1]}`);
    ['Approved','Rejected','Deferred'].forEach(r=>{const k=G.all.filter(a=>a.result===r).length;if(k)st.push(`${RS[r][0]} ${k}`)});
    document.getElementById('swstats').innerHTML='';
    legend();return;
  }
  const sw=G.N[G.S],m=sw.meta||{};
  document.getElementById('swname').textContent=sw.label;
  document.getElementById('swinfo').textContent=[m.소재지,m.지역].filter(Boolean).join(' · ');
  const st=[],ys=G.all.map(a=>yr(a.date));
  if(ys.length)st.push(`${ys[0]}–${ys[ys.length-1]}`);
  Object.entries(AT).forEach(([k,[t]])=>{const c=G.all.filter(a=>a.atype===k).length;if(c)st.push(`${t} ${c}`)});
  ['Approved','Rejected','Deferred'].forEach(r=>{const c=G.all.filter(a=>a.result===r).length;if(c)st.push(`${RS[r][0]} ${c}`)});
  const il=G.all.filter(a=>a.itemLevel).length;if(il)st.push(`인물별 결정 ${il}`);
  document.getElementById('swstats').innerHTML='';
  legend();
}
function legend(){
  const ks=[...new Set(G.all.map(a=>a.atype))].filter(k=>AT[k]);
  document.getElementById('legend').innerHTML=
  ks.map(k=>`<span><img src="${icon(AT[k][2],AT[k][1])}" alt="">${AT[k][0]}</span>`).join('')+
  ['Approved','Rejected','Deferred'].map(r=>`<span><img src="${seal(r)}" alt="">${RS[r][0]}</span>`).join('')+
  (G.mode==='person'?`<span>가운데: 인물 · 둘레: 제향을 청한 서원(「제향」은 실제 배향된 서원) · 바깥쪽: 그 인물에 대한 요청과 결정, 날짜순</span>`:`<span>서원 아래: 제향 인물 · 요청 아래: 그 요청에서 새로 배향을 청하거나 합향한 인물 · 선 끝의 허가/불허: 인물마다 따로 내린 결정</span>`);
}

/* 인물 지도 보기: 제향을 청한 서원을 지도 위에 놓고 인물과 잇는다 */
let VIEW='graph',MV=null;
const NS='http://www.w3.org/2000/svg';
const proj=(lat,lon)=>[lon*MAP.S*1.2,-(Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI)*MAP.S];
const swShort=l=>l.replace(/\s*\(.*$/,'');
function buildMap(){
  const el=document.createElement('div');el.className='sdmap';
  el.innerHTML=`<svg class="mapsvg" aria-label="제향을 청한 서원 지도"><g class="land"></g><g class="ov"></g></svg><div class="mapsum" id="mapsum"></div>`;
  ROOT.insertBefore(el,ROOT.querySelector('.info'));
  const svg=el.querySelector('svg'),land=svg.querySelector('.land'),ov=svg.querySelector('.ov');
  const reg={};
  G.sws.forEach(s=>{const r=s.meta.지역||'지역 미상',o=reg[r]??={sw:0,ok:0,n:0,ap:0,ids:[]};o.sw++;o.ids.push(s.id);if(s.ok)o.ok++;o.n+=s.acts.length;o.ap+=s.acts.filter(a=>a.result==='Approved').length});
  const mx=Math.max(1,...Object.values(reg).map(o=>o.sw));
  land.innerHTML=MAP.p.map(p=>{const o=reg[p.n];
    return `<path d="${p.d}" fill="#E4DACA" stroke="#fff" stroke-width="1.2" vector-effect="non-scaling-stroke" data-reg="${esc(p.n)}"/>`+
      (o?`<path d="${p.d}" fill="#B0362A" fill-opacity="${(.1+.42*o.sw/mx).toFixed(2)}" stroke="none" pointer-events="none"/>`:'')}).join('');
  const rb={};land.querySelectorAll('path[data-reg]').forEach(p=>{const b=p.getBBox();rb[p.dataset.reg]=b});
  const pts=G.sws.filter(s=>s.meta.lat!=null).map(s=>({s,u:proj(s.meta.lat,s.meta.lon)}));
  const [vx,vy,vw,vh]=MAP.vb;
  const ys=pts.map(p=>p.u[1]);
  /* 인물 이름표: 선 없이 동해 바다(강원도 앞)에 고정 */
  const hub=[vx+vw,proj(39.4,0)[1]];
  MV={el,svg,land,ov,reg,rb,pts,hub,T:{k:1,x:0,y:0},k0:1,sel:null};
  /* 지역별 요약 */
  const rows=Object.entries(reg).sort((a,b)=>b[1].sw-a[1].sw||b[1].ok-a[1].ok);
  document.getElementById('mapsum').innerHTML=`<h4>지역별 서원</h4>`+rows.map(([r,o])=>
    `<button type="button" class="mrow" data-reg="${esc(r)}"><b>${esc(r)}</b><span class="bar"><i style="width:${Math.max(4,100*o.sw/mx)}%"></i></span><small>서원 ${o.sw}곳${o.ok?` · 제향 ${o.ok}곳`:''}</small></button>`).join('')+
    `<p class="mnote">지역 색이 진할수록 그 인물의 제향을 청한 서원이 많은 곳입니다.</p>`;
  el.querySelector('#mapsum').addEventListener('click',e=>{const b=e.target.closest('[data-reg]');if(b)zoomRegion(b.dataset.reg)});
  /* 확대·이동 */
  svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,T=MV.T;
    const k=Math.min(MV.k0*14,Math.max(MV.k0*.8,T.k*Math.exp(-e.deltaY*.0016)));
    T.x=mx-(mx-T.x)*k/T.k;T.y=my-(my-T.y)*k/T.k;T.k=k;drawMap()},{passive:false});
  let drag=null;
  svg.addEventListener('pointerdown',e=>{if(e.target.closest('.sw,.hub'))return;drag={x:e.clientX,y:e.clientY,tx:MV.T.x,ty:MV.T.y};svg.setPointerCapture(e.pointerId);svg.classList.add('drag')});
  svg.addEventListener('pointermove',e=>{if(!drag)return;MV.T.x=drag.tx+e.clientX-drag.x;MV.T.y=drag.ty+e.clientY-drag.y;drawMap()});
  const up=()=>{drag=null;svg.classList.remove('drag')};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  ov.addEventListener('click',e=>{const g=e.target.closest('[data-id]');if(g)openDetail(g.dataset.id)});
  ov.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest('[data-id]');if(g){e.preventDefault();openDetail(g.dataset.id)}});
  }
function mapArea(){
  const W=MV.el.clientWidth,H=MV.el.clientHeight,L=detail.classList.contains('open')?detail.offsetWidth:0,R=W>900?270:20;
  return {x:L+30,y:120,w:Math.max(200,W-L-30-R),h:Math.max(200,H-120-70)};
}
function fitBox(x0,y0,w0,h0,maxk){
  const A=mapArea(),k=Math.min(A.w/w0,A.h/h0,maxk||1e9);
  MV.T={k,x:A.x+(A.w-w0*k)/2-x0*k,y:A.y+(A.h-h0*k)/2-y0*k};drawMap();
}
function fitMap(){const [vx,vy,vw,vh]=MAP.vb;const A=mapArea();MV.k0=Math.min(A.w/vw,A.h/vh);fitBox(vx,vy,vw,vh)}
function zoomRegion(r){const b=MV.rb[r];if(b)fitBox(b.x-2,b.y-2,b.width+4,b.height+4,MV.k0*6)}
function drawMap(){
  const {T,land,ov,pts,hub,reg,rb}=MV,S=([x,y])=>[x*T.k+T.x,y*T.k+T.y];
  land.setAttribute('transform',`translate(${T.x} ${T.y}) scale(${T.k})`);
  /* 같은 자리(겹치는 점)는 둥글게 벌린다 */
  const P=pts.map(p=>({...p,sp:S(p.u),n:p.s.acts.length}));
  const done=new Set();
  P.forEach((p,i)=>{if(done.has(i))return;const grp=[i];P.forEach((q,j)=>{if(j>i&&!done.has(j)&&Math.hypot(q.sp[0]-p.sp[0],q.sp[1]-p.sp[1])<14)grp.push(j)});
    grp.forEach(j=>done.add(j));if(grp.length<2)return;const cx=grp.reduce((a,j)=>a+P[j].sp[0],0)/grp.length,cy=grp.reduce((a,j)=>a+P[j].sp[1],0)/grp.length,rr=12+grp.length*3;
    grp.forEach((j,m)=>{const a=-Math.PI/2+m*2*Math.PI/grp.length;P[j].sp=[cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]})});
  const C=G.N[G.C],hw=Math.max(96,short(C.label).length*14+58),H=S(hub);H[0]-=hw/2+4;
    let h='';
  /* 지역 이름 */
  /* 서원 점 */
  const boxes=[[H[0]-hw/2,H[1]-26,H[0]+hw/2,H[1]+26]];
  P.forEach(p=>{const r=9;p.r=r;boxes.push([p.sp[0]-r,p.sp[1]-r,p.sp[0]+r,p.sp[1]+r])});
  const hit=b=>boxes.some(c=>b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1]);
  [...P].sort((a,b)=>(b.s.ok-a.s.ok)).forEach(p=>{
    const [x,y]=p.sp,r=p.r,nm=swShort(p.s.label),tw=nm.length*12.5+6,sel=MV.sel===p.s.id;
    let lab='';
    for(const [lx,ly,an] of [[x+r+5,y+4.5,'start'],[x-r-5,y+4.5,'end'],[x,y-r-7,'middle'],[x,y+r+15,'middle']]){
      const bx=an==='start'?lx:an==='end'?lx-tw:lx-tw/2,b=[bx,ly-13,bx+tw,ly+4];
      if(!hit(b)){boxes.push(b);lab=`<text class="lb" x="${lx}" y="${ly}" text-anchor="${an}">${esc(nm)}</text>`;break}
    }
    const ttl=`${p.s.label} · ${p.s.ok?'제향':'청원만'}`;
    h+=`<g class="sw${p.s.ok?' ok':''}${sel?' sel':''}" data-id="${p.s.id}" tabindex="0" role="button" aria-label="${esc(ttl)}"><title>${esc(ttl)}</title>`+
      (sel?`<circle class="halo" cx="${x}" cy="${y}" r="${r+7}"/>`:'')+
      `<circle cx="${x}" cy="${y}" r="${r}"/>`+lab+`</g>`;
  });
  /* 지역 이름: 점·이름과 겹치지 않을 때만 */
  let rg='';
  Object.entries(rb).forEach(([r,b])=>{const [x,y]=S([b.x+b.width/2,b.y+b.height/2]),tw=r.length*14+6,bx=[x-tw/2,y-12,x+tw/2,y+4];
    if(!hit(bx)){boxes.push(bx);rg+=`<text class="rg${reg[r]?' on':''}" x="${x}" y="${y}">${esc(r)}</text>`}});
  h=rg+h;
  /* 인물 */
  const nm=short(C.label),w=hw;
  h+=`<g class="hub${MV.sel===G.C?' sel':''}" data-id="${G.C}" tabindex="0" role="button" aria-label="${esc(nm)}"><rect x="${H[0]-w/2}" y="${H[1]-24}" width="${w}" height="48" rx="24"/>`+
    `<image href="${icon('person','#5B4636')}" x="${H[0]-w/2+8}" y="${H[1]-17}" width="34" height="34"/><text x="${H[0]-w/2+46}" y="${H[1]+5.5}">${esc(nm)}</text></g>`;
  ov.innerHTML=h;
}
function mapLegend(){
  const dotS=(f,s)=>svgURI(`<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26"><circle cx="13" cy="13" r="8" fill="${f}" stroke="${s}" stroke-width="2.5"/></svg>`);
  document.getElementById('legend').innerHTML=`<span><img src="${dotS('#B0362A','#fff')}" alt="">제향된 서원</span><span><img src="${dotS('#fff','#B0362A')}" alt="">청원만 한 서원</span>`;
}
function setView(v){
  VIEW=v;if(v==='map'&&!MV)buildMap();
  const m=v==='map';
  if(MV)MV.el.hidden=!m;
  document.getElementById('cy').style.visibility=m?'hidden':'';
  const b=document.getElementById('bMap');if(b){b.setAttribute('aria-pressed',m);b.textContent=m?'그래프로 보기':'지도로 보기'}
  document.getElementById('swinfo').textContent=m?'제향을 청한 서원의 분포':'제향을 청한 서원과 청원의 흐름';
  if(m){mapLegend();fitMap()}else{legend();fit()}
  const u=new URL(location.href);if(m)u.searchParams.delete('view');else u.searchParams.set('view','graph');history.replaceState(null,'',u);
}

/* 왼쪽 상세정보 */
const detail=document.getElementById('detail'),dBody=document.getElementById('dBody');
const row=(k,v)=>v?`<tr><th>${esc(k)}</th><td>${v}</td></tr>`:'';
const link=(u,t)=>u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:'';
const omeka=n=>n&&n.oid?link(`http://localhost:8080/s/seowondungrok/item/${n.oid}`,'Omeka에서 보기 (로컬)'):'';
const go=(id,t)=>`<button class="go" type="button" data-go="${esc(id)}">${esc(t)}</button>`;
const sealImg=r=>RS[r]?`<img src="${seal(r)}" alt="${esc(RS[r][0])}">`:'';
const actName=a=>`${(AT[a.atype]||[a.atype])[0]} ${dot(a.date)}`;
function mapSVG(m,name){
  if(m.lat==null)return '';
  const S=MAP.S,x=m.lon*S*1.2,y=-(Math.log(Math.tan(Math.PI/4+m.lat*Math.PI/360))*180/Math.PI)*S;
  const [vx,vy,vw,vh]=MAP.vb;
  const paths=MAP.p.map(p=>`<path d="${p.d}" fill="${p.n===m.지역?'#B0362A':'#D9CDB8'}" fill-opacity="${p.n===m.지역?.28:1}" stroke="#fff" stroke-width=".35"/>`).join('');
  const lx=x>vx+vw*.6?x-1.6:x+1.6,anc=x>vx+vw*.6?'end':'start';
  return `<svg class="map" viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="${esc(name)} 위치 지도">${paths}<circle cx="${x}" cy="${y}" r="2.6" fill="#B0362A" fill-opacity=".25"/><circle cx="${x}" cy="${y}" r="1.2" fill="#B0362A" stroke="#fff" stroke-width=".4"/><text x="${lx}" y="${y+1}" font-size="3.4" font-weight="700" text-anchor="${anc}" fill="#1D2A30" stroke="#fff" stroke-width=".8" paint-order="stroke" font-family="Noto Serif KR, serif">${esc(name.replace(/\s*\(.*$/,''))}</text></svg>`;
}
function docsHTML(a){
  return a.docs.map(did=>{
    const dm=(G.N[did]||XN[did]).meta||{};
    let h=`<h4>기록 문건 · ${esc(dm.날짜||dot(a.date))}</h4>`;
    if(dm.원문)h+=`<details open><summary>원문</summary><div class="text han">${esc(dm.원문)}</div></details>`;
    if(dm.번역문)h+=`<details><summary>번역문</summary><div class="text">${esc(dm.번역문)}</div><p class="src">출전: ${link(dm.출전,'한국고전종합DB')}</p></details>`;
    return h;
  }).join('');
}
const seowonURL=id=>ROOT.dataset.seowonUrl+'?id='+encodeURIComponent(id);
const personURL=id=>ROOT.dataset.seowonUrl+'?id='+encodeURIComponent(id);
/* 인물 정보: 비어 있으면 이름표에서 한자·생몰년을 채우고, 생몰년이 없으면 ?-? */
function pmeta(n){
  const m={...(n.meta||{})},t=String(n.label||'').match(/\(([^,)]+)(?:,\s*([^)]+))?\)/);
  if(!m.한자&&t)m.한자=t[1];
  m.생몰=String(m.생몰||(t&&t[2])||'').replace(/\s*~\s*/,'-')||'?-?';
  return m;
}
/* 인물 지도에서 서원을 열면 그 서원의 원래 청원 이야기를 불러온다 */
const XN={},SWX={};
function loadSw(S){
  if(SWX[S])return Promise.resolve(SWX[S]);
  return fetch(ROOT.dataset.graphs+S+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(g=>{
    g.nodes.forEach(n=>{if(n.type==='seowon'&&n.name)n.label=n.name});
    DATA[S]=g;const X=model(S);
    X.all.forEach(a=>{a.seowon=S});
    Object.entries(X.N).forEach(([k,v])=>{if(!G.N[k])XN[k]=v});
    X.all.forEach(a=>{if(G.N[a.id]&&G.N[a.id].type==='act')XN['x'+a.id]=a});
    return SWX[S]=X;
  });
}
function openDetail(id){
  const n=G.N[id]||XN[id],m=n.type==='person'||n.type==='center'?pmeta(n):(n.meta||{});
  detail.dataset.cur=id;
  let h='';
  if(G.mode==='person'&&n.type==='center'){
    h=`<div class="kind">인물</div><h3><img src="${psIcon(id)}" alt="">${esc(short(n.label))}</h3>`;
    h+=`<table>${row('한자명',esc(m.한자))}${row('생몰년',esc(m.생몰))}${row('백과사전',link(m.백과,'한국민족문화대백과사전'))}</table>`;
    h+=`<h4>제향을 청한 서원</h4><ul>${G.sws.map(s=>`<li>${go(s.id,s.label)}<span class="src">${s.ok?'제향':'청원만'}</span></li>`).join('')}</ul>`;
  }else if(G.mode==='person'&&n.type==='seowon'){
    h=`<div class="kind">서원</div><h3><img src="${swIcon(id)}" alt=""${swPhoto(id)?' style="border-radius:50%;object-fit:cover"':''}>${esc(n.label)}</h3>`;
    h+=`<table>${row('소재지역',esc([m.소재지,m.지역&&`(${m.지역})`].filter(Boolean).join(' ')))}${row('백과사전',link(m.백과,'한국민족문화대백과사전'))}</table>`;
    h+=mapSVG(m,n.label);
    h+=`<p><a class="more" href="${esc(seowonURL(id))}">이 서원의 청원 이야기 보기 →</a></p>`;
    const X=SWX[id];
    if(X)h+=`<h4>청원 이야기</h4><ul>${X.all.map(a=>`<li>${go(XN['x'+a.id]?'x'+a.id:a.id,actName(a))}${sealImg(a.result)}</li>`).join('')||'<li>청원 기록 없음</li>'}</ul>`;
    else{h+=`<p class="src">청원 이야기를 불러오는 중…</p>`;loadSw(id).then(()=>{if(detail.dataset.cur===id&&detail.classList.contains('open'))openDetail(id)}).catch(()=>{})}
  }else if(G.mode==='person'&&n.type==='act'){
    const [t,c,k]=AT[n.atype]||[n.atype,'#6B6458','found'];
    h=`<div class="kind">${esc(G.N[n.seowon].label)}</div><h3><img src="${icon(k,c)}" alt="">${esc(t)}${sealImg(n.result)}</h3>`;
    h+=`<table>${row('날짜',esc(dot(n.date)))}</table>`;
    h+=docsHTML(n);
  }else if(n.type==='seowon'){
    h=`<div class="kind">서원</div><h3><img src="${swIcon(id)}" alt=""${swPhoto(id)?' style="border-radius:50%;object-fit:cover"':''}>${esc(n.label)}</h3>`;
    h+=`<table>${row('소재지역',esc([m.소재지,m.지역&&`(${m.지역})`].filter(Boolean).join(' ')))}${row('백과사전',link(m.백과,'한국민족문화대백과사전'))}</table>`;
    h+=mapSVG(m,n.label);
    h+=`<h4>청원 이야기</h4><ul>${G.all.map(a=>`<li>${go(a.id,actName(a))}${sealImg(a.result)}</li>`).join('')}</ul>`;
  }else if(n.type==='act'){
    const [t,c,k]=AT[n.atype]||[n.atype,'#6B6458','found'];
    h=`<div class="kind">${esc(G.N[G.S].label)}</div><h3><img src="${icon(k,c)}" alt="">${esc(t)}${sealImg(n.result)}</h3>`;
    h+=`<table>${row('날짜',esc(dot(n.date)))}</table>`;
    h+=docsHTML(n);
  }else if(n.type==='person'){
    h=`<div class="kind">인물</div><h3><img src="${psIcon(id)}" alt="">${esc(short(n.label))}</h3>`;
    h+=`<table>${row('한자명',esc(m.한자))}${row('생몰년',esc(m.생몰))}${row('백과사전',link(m.백과,'한국민족문화대백과사전'))}</table>`;
    h+=`<p><a class="more" href="${esc(personURL(id))}">이 인물의 청원 그래프 보기 →</a></p>`;
  }
  dBody.innerHTML=h;dBody.scrollTop=0;
  detail.classList.add('open');
  cy.$(':selected').unselect();
  let node=cy.getElementById(id);if(node.empty())node=cy.getElementById(G.mode==='person'?G.C:G.S);
  node.select();
  if(VIEW==='map'&&MV){
    MV.sel=n.type==='act'?n.seowon:id;drawMap();
    const g=MV.ov.querySelector(`[data-id="${MV.sel}"]`);
    if(g){const b=g.getBoundingClientRect(),r=MV.el.getBoundingClientRect(),left=detail.offsetWidth;if(b.left-r.left<left+40){MV.T.x+=left+40-(b.left-r.left)+60;drawMap()}}
    return;
  }
  const rp=node.renderedPosition(),left=detail.offsetWidth;
  if(rp.x<left+70||rp.x>cy.width()-60)cy.animate({panBy:{x:(left+(cy.width()-left)/2)-rp.x,y:0}},{duration:280});
}
function closeDetail(){detail.classList.remove('open');cy&&cy.$(':selected').unselect();if(MV&&MV.sel){MV.sel=null;drawMap()}}
document.getElementById('dClose').onclick=closeDetail;
dBody.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;
  if(!showPeople&&G.N[b.dataset.go].type==='person'){showPeople=true;bp.setAttribute('aria-pressed','true');applyPeople()}
  openDetail(b.dataset.go)});

/* 도구와 시작 */
const bp=document.getElementById('bPeople');
bp.onclick=()=>{showPeople=!showPeople;bp.setAttribute('aria-pressed',showPeople);applyPeople();fit()};
document.getElementById('bFit').onclick=()=>VIEW==='map'?fitMap():fit();
window.addEventListener('resize',()=>{if(VIEW==='map'&&MV)fitMap();else if(cy)fit()});
const S=(new URLSearchParams(location.search).get('id')||'').toUpperCase();
const msg=document.getElementById('sd-msg');
if(ROOT.dataset.mode==='person'||/^P\d{4}$/.test(S)){
  bp.hidden=true;
  if(!/^P\d{4}$/.test(S)){msg.hidden=false;msg.textContent='서원 그래프에서 인물을 누른 뒤 「이 인물의 청원 그래프 보기」를 고르세요.';}
  else Promise.all([fetch(ROOT.dataset.people+S+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),fetch(ROOT.dataset.geo,{cache:'no-cache'}).then(r=>r.json()),SWIP])
    .then(([d,geo])=>{MAP=geo;document.title=short(d.person.label)+' · '+document.title;renderPerson(d);
      const b=document.createElement('button');b.id='bMap';b.type='button';b.setAttribute('aria-pressed','false');b.textContent='지도로 보기';
      document.querySelector('#sd-graph .tools').prepend(b);b.onclick=()=>setView(VIEW==='map'?'graph':'map');
      if(new URLSearchParams(location.search).get('view')!=='graph')setView('map');})
    .catch(()=>{msg.hidden=false;msg.textContent='이 인물의 청원 기록을 불러오지 못했습니다.';});
}
else if(!/^S\d{3}$/.test(S)){msg.hidden=false;msg.textContent='위쪽 검색창이나 홈 지도에서 서원을 고르세요.';}
else Promise.all([fetch(ROOT.dataset.graphs+S+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),fetch(ROOT.dataset.geo,{cache:'no-cache'}).then(r=>r.json()),SWIP])
  .then(([g,geo])=>{
    MAP=geo;
    g.nodes.forEach(n=>{if(n.type==='seowon'&&n.name)n.label=n.name});
    DATA[S]=g;
    document.title=g.nodes[0].label+' · '+document.title;
    render(S);
  }).catch(()=>{msg.hidden=false;msg.textContent='이 서원의 청원 기록을 불러오지 못했습니다.';});
}
