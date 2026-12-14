(function(){
const NS='http://www.w3.org/2000/svg';
function el(tag,a,p){const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
const C={mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],conj:a=>[a[0],-a[1]],add:(a,b)=>[a[0]+b[0],a[1]+b[1]],abs:a=>Math.hypot(a[0],a[1]),ph:a=>{const r=Math.hypot(a[0],a[1])||1;return[a[0]/r,a[1]/r];}};
const $=id=>document.getElementById(id);

/* ---------- 1. Sinkhorn–Knopp on 3x3 ---------- */
function setupSK(){
  const box=$('sk-grid'); if(!box)return;
  const A0=[[4,1,1],[2,2,1],[2,1,2]];
  let A, k, timer=null, last='';
  const fmt=x=>{ // show small fractions exactly when possible
    for(const d of [1,2,3,4,5,6,8,10,11,12,15,23,30]){const n=Math.round(x*d);if(Math.abs(n/d-x)<1e-9&&n!==0)return d===1?String(n):`${n}/${d}`;}
    return x.toFixed(4);};
  function render(){
    const n=3, rs=A.map(r=>r.reduce((a,b)=>a+b,0)), cs=[0,1,2].map(j=>A.reduce((a,r)=>a+r[j],0));
    box.innerHTML='';box.style.gridTemplateColumns=`repeat(${n+1},118px)`;
    for(let i=0;i<n;i++){for(let j=0;j<n;j++){const d=document.createElement('div');d.className='c cell';d.textContent=fmt(A[i][j]);
        if(last==='r')d.style.background='#E4EFE8';if(last==='c')d.style.background='#F2E8D9';box.appendChild(d);}
      const s=document.createElement('div');s.className='c sum'+(Math.abs(rs[i]-1)<1e-6?' ok':'');s.textContent=fmt(rs[i]);box.appendChild(s);}
    for(let j=0;j<n;j++){const s=document.createElement('div');s.className='c sum'+(Math.abs(cs[j]-1)<1e-6?' ok':'');s.textContent=fmt(cs[j]);box.appendChild(s);}
    const h=document.createElement('div');h.className='c hd2';h.textContent='← 列和 / 行和 ↑';box.appendChild(h);
    const dev=Math.max(...rs.concat(cs).map(x=>Math.abs(x-1)));
    $('sk-status').textContent=`已做 ${k} 次归一化 · 行列和偏离 1 的最大值 ${dev<1e-12?'< 1e-12':dev.toExponential(2)}`;
    return dev;
  }
  const rowN=()=>{A=A.map(r=>{const s=r.reduce((a,b)=>a+b,0);return r.map(x=>x/s);});k++;last='r';};
  const colN=()=>{const cs=[0,1,2].map(j=>A.reduce((a,r)=>a+r[j],0));A=A.map(r=>r.map((x,j)=>x/cs[j]));k++;last='c';};
  const reset=()=>{clearInterval(timer);timer=null;$('sk-auto').classList.remove('on');A=A0.map(r=>r.slice());k=0;last='';render();};
  $('sk-row').onclick=()=>{rowN();render();};
  $('sk-col').onclick=()=>{colN();render();};
  $('sk-reset').onclick=reset;
  $('sk-auto').onclick=e=>{if(timer){clearInterval(timer);timer=null;e.currentTarget.classList.remove('on');return;}
    e.currentTarget.classList.add('on');timer=setInterval(()=>{(k%2===0)?rowN():colN();if(render()<1e-10||k>60){clearInterval(timer);timer=null;$('sk-auto').classList.remove('on');}},420);};
  reset();
}

/* ---------- 2. Entropic OT heatmap ---------- */
function setupOT(){
  const svg=$('ot-svg'); if(!svg)return;
  const n=8, a=[], b=[];
  for(let i=0;i<n;i++){a.push(Math.exp(-((i-1.8)**2)/3)+0.35*Math.exp(-((i-6)**2)/1.2));b.push(Math.exp(-((i-4.6)**2)/2.2)+0.05);}
  const na=a.reduce((x,y)=>x+y),nb=b.reduce((x,y)=>x+y);for(let i=0;i<n;i++){a[i]/=na;b[i]/=nb;}
  const Cm=[...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>((i-j)/(n-1))**2));
  const S=64, ox=150, oy=150;
  svg.setAttribute('viewBox',`0 0 ${ox+n*S+20} ${oy+n*S+20}`);
  function solve(eps){
    const K=Cm.map(r=>r.map(c=>Math.exp(-c/eps)));let u=Array(n).fill(1),v=Array(n).fill(1);
    for(let it=0;it<3000;it++){for(let i=0;i<n;i++){let s=0;for(let j=0;j<n;j++)s+=K[i][j]*v[j];u[i]=a[i]/Math.max(s,1e-300);}for(let j=0;j<n;j++){let s=0;for(let i=0;i<n;i++)s+=K[i][j]*u[i];v[j]=b[j]/Math.max(s,1e-300);}}
    return K.map((r,i)=>r.map((x,j)=>u[i]*x*v[j]));}
  function render(){
    const eps=Math.pow(10,+$('ot-eps').value);$('ot-epsv').textContent=eps<0.1?eps.toFixed(3):eps.toFixed(2);
    const P=solve(eps);const mx=Math.max(...P.flat());let cost=0;
    svg.innerHTML='';
    const amax=Math.max(...a),bmax=Math.max(...b);
    for(let i=0;i<n;i++){const w=120*a[i]/amax;el('rect',{x:ox-14-w,y:oy+i*S+8,width:w,height:S-16,fill:'#006E64'},svg);}
    for(let j=0;j<n;j++){const h=120*b[j]/bmax;el('rect',{x:ox+j*S+8,y:oy-14-h,width:S-16,height:h,fill:'#9C4729'},svg);}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){cost+=P[i][j]*Cm[i][j];
      el('rect',{x:ox+j*S,y:oy+i*S,width:S,height:S,fill:'#FFFDF8',stroke:'#CCDAD4','stroke-width':1.5},svg);
      const t=Math.sqrt(P[i][j]/mx);el('rect',{x:ox+j*S+S*(1-t)/2,y:oy+i*S+S*(1-t)/2,width:S*t,height:S*t,fill:'#142C42'},svg);}
    $('ot-cost').textContent=cost.toFixed(4);
  }
  $('ot-eps').oninput=render;render();
}

/* ---------- 3. unitary phase iteration ---------- */
function randn(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function randU(n){const cols=[];for(let j=0;j<n;j++){let v=[...Array(n)].map(()=>[randn(),randn()]);for(const q of cols){let d=[0,0];for(let i=0;i<n;i++)d=C.add(d,C.mul(C.conj(q[i]),v[i]));for(let i=0;i<n;i++){const p=C.mul(d,q[i]);v[i]=[v[i][0]-p[0],v[i][1]-p[1]];}}const r=Math.sqrt(v.reduce((s,z)=>s+z[0]**2+z[1]**2,0));cols.push(v.map(z=>[z[0]/r,z[1]/r]));}return [...Array(n)].map((_,i)=>[...Array(n)].map((_,j)=>cols[j][i]));}
function app(U,v,adj){const n=U.length;return [...Array(n)].map((_,i)=>{let s=[0,0];for(let j=0;j<n;j++)s=C.add(s,C.mul(adj?C.conj(U[j][i]):U[i][j],v[j]));return s;});}
function drawClocks(svg,A,fill){
  const n=A.length,cell=150,rad=cell*.38;svg.innerHTML='';svg.setAttribute('viewBox',`0 0 ${n*cell} ${n*cell}`);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=j*cell+cell/2,cy=i*cell+cell/2,z=A[i][j],m=C.abs(z);
    el('circle',{cx,cy,r:rad,fill:'#FFFDF8',stroke:'#CCDAD4','stroke-width':2},svg);
    el('circle',{cx,cy,r:rad*m,fill:fill||'rgba(0,110,100,.16)'},svg);
    el('line',{x1:cx,y1:cy,x2:cx+rad*m*z[0],y2:cy-rad*m*z[1],stroke:'#142C42','stroke-width':5,'stroke-linecap':'round'},svg);
    el('circle',{cx,cy,r:5,fill:'#142C42'},svg);}
}
function drawPlane(svg,R,Cs){
  const W=560,cx=280,cy=280,sc=140;svg.innerHTML='';svg.setAttribute('viewBox',`0 0 ${W} ${W}`);
  el('line',{x1:20,y1:cy,x2:W-20,y2:cy,stroke:'#CCDAD4','stroke-width':2},svg);el('line',{x1:cx,y1:20,x2:cx,y2:W-20,stroke:'#CCDAD4','stroke-width':2},svg);
  el('circle',{cx,cy,r:sc,fill:'none',stroke:'#CCDAD4','stroke-width':2,'stroke-dasharray':'6 8'},svg);
  el('circle',{cx:cx+sc,cy,r:17,fill:'none',stroke:'#142C42','stroke-width':3},svg);
  const t=el('text',{x:cx+sc-6,y:cy+52,'font-size':26,'font-family':'JetBrains Mono',fill:'#415D69'},svg);t.textContent='1';
  const dr=(z,c)=>{const x=cx+sc*z[0],y=cy-sc*z[1];el('line',{x1:cx,y1:cy,x2:x,y2:y,stroke:c,'stroke-width':4,'stroke-linecap':'round',opacity:.85},svg);el('circle',{cx:x,cy:y,r:9,fill:c},svg);};
  Cs.forEach(z=>dr(z,'#9C4729'));R.forEach(z=>dr(z,'#006E64'));
}
function setupUnitary(){
  const ck=$('u-clocks'); if(!ck)return;
  let U,v,k=0,timer=null;
  const scaled=()=>{const w=app(U,v).map(C.ph);return U.map((r,i)=>r.map((z,j)=>C.mul(C.mul(C.conj(w[i]),z),v[j])));};
  function render(A){drawClocks(ck,A);const n=A.length;const R=A.map(r=>r.reduce(C.add,[0,0]));const Cs=[...Array(n)].map((_,j)=>A.reduce((s,r)=>C.add(s,r[j]),[0,0]));drawPlane($('u-plane'),R,Cs);
    const dev=Math.max(...R.concat(Cs).map(z=>C.abs([z[0]-1,z[1]])));$('u-status').textContent=`${n}×${n} · 第 ${k} 轮 · 行和/列和与 1 的最大偏差 ${dev.toFixed(4)}`;return dev;}
  const stop=()=>{clearInterval(timer);timer=null;$('u-run').classList.remove('on');};
  const load=M=>{stop();U=M;v=U.map(()=>[1,0]);k=0;render(U);};
  const step=()=>{const w=app(U,v).map(C.ph);v=app(U,w,true).map(C.ph);k++;};
  $('u-new').onclick=()=>load(randU(3));
  $('u-stuck').onclick=()=>{const t=Math.PI/8,c=Math.cos(t),s=Math.sin(t);load([[[c,0],[-s,0]],[[s,0],[c,0]]]);};
  $('u-kick').onclick=()=>{v=U.map(()=>C.ph([randn(),randn()]));render(scaled());};
  $('u-run').onclick=e=>{if(timer){stop();return;}e.currentTarget.classList.add('on');let still=0,prev=9;
    timer=setInterval(()=>{const reps=k<20?1:k<80?3:12;for(let i=0;i<reps;i++)step();const d=render(scaled());
      still=Math.abs(prev-d)<1e-9?still+1:0;prev=d;if(d<1e-4||k>4000||still>12){stop();if(still>12&&d>1e-3)$('u-status').textContent+=' · 迭代停住了（不是解）';}},80);};
  load(randU(3));
}

/* ---------- 4. sphere: two equal-area curves ---------- */
function setupSphere(){
  const svg=$('sph'); if(!svg)return;
  const R=230,cx=260,cy=260,phi=0.32,up=[0,Math.sin(phi),Math.cos(phi)],view=[0,-Math.cos(phi),Math.sin(phi)];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const rot=(p,al,be)=>{let [x,y,z]=p;let y1=y*Math.cos(al)-z*Math.sin(al),z1=y*Math.sin(al)+z*Math.cos(al);y=y1;z=z1;const x2=x*Math.cos(be)-y*Math.sin(be),y2=x*Math.sin(be)+y*Math.cos(be);return [x2,y2,z];};
  const proj=p=>[cx+R*p[0],cy-R*dot(p,up)];
  function curve(pts,color,w){let seg=[],vis=null;const flush=()=>{if(seg.length>1)el('polyline',{points:seg.map(q=>q.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':w,'stroke-dasharray':vis?'':'10 10','stroke-linecap':'round',opacity:vis?1:.75},svg);};
    for(const p of pts){const v=dot(p,view)>=0;if(vis===null)vis=v;if(v!==vis){seg.push(proj(p));flush();seg=[proj(p)];vis=v;}else seg.push(proj(p));}flush();}
  function render(){
    const al=+$('sph-a').value*Math.PI/180,be=+$('sph-b').value*Math.PI/180,small=$('sph-small').classList.contains('on');
    svg.innerHTML='';svg.setAttribute('viewBox','0 0 520 520');
    el('circle',{cx,cy,r:R,fill:'#E4EFE8',stroke:'#CCDAD4','stroke-width':2},svg);
    const N=360,L=[],M=[];const z0=small?0.6:0,r0=Math.sqrt(1-z0*z0);
    for(let i=0;i<=N;i++){const t=2*Math.PI*i/N;const c=[r0*Math.cos(t),r0*Math.sin(t),z0];L.push(c);M.push(rot(c,al,be));}
    curve(L,'#006E64',6);curve(M,'#9C4729',6);
    const f=p=>p[2]-z0;
    const same=Math.max(...M.map(p=>Math.abs(f(p))))<1e-6;
    let cnt=0;
    if(!same){for(let i=0;i<N;i++){const a=f(M[i]),b=f(M[i+1]);if((a<=0&&b>0)||(a>0&&b<=0)){cnt++;const s=a/(a-b);const p=[M[i][0]+(M[i+1][0]-M[i][0])*s,M[i][1]+(M[i+1][1]-M[i][1])*s,z0];const q=proj(p);el('circle',{cx:q[0],cy:q[1],r:11,fill:'#F2AB80',stroke:'#142C42','stroke-width':2,opacity:dot(p,view)>=0?1:.55},svg);}}}
    $('sph-n').textContent=same?'重合':cnt;
    $('sph-cap').textContent=small?'小圆不平分面积：转得足够远，就能和原来的自己完全分开':'赤道平分面积：无论怎么转，都和原来的自己交于 2 点';
  }
  ['sph-a','sph-b'].forEach(id=>$(id).oninput=render);
  $('sph-small').onclick=e=>{e.currentTarget.classList.toggle('on');render();};
  render();
}

/* ---------- static figures ---------- */
function sine(x0,x1,y0,amp,cyc,N=200){let d='';for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;d+=(i?'L':'M')+x.toFixed(1)+' '+(y0-amp*Math.sin(2*Math.PI*cyc*(x-x0)/(x1-x0))).toFixed(1);}return d;}
function setupFigures(){
  document.querySelectorAll('.f-floer').forEach(p=>p.setAttribute('d',sine(40,960,220,120,1.5)));
  document.querySelectorAll('.f-strip').forEach(p=>{const a=40+920/3,b=40+2*920/3;let d='M'+a+' 220';for(let i=0;i<=100;i++){const x=a+(b-a)*i/100;d+='L'+x.toFixed(1)+' '+(220-120*Math.sin(2*Math.PI*1.5*(x-40)/920)).toFixed(1);}p.setAttribute('d',d+'Z');});
  document.querySelectorAll('.f-df').forEach(p=>p.setAttribute('d',sine(40,960,170,55,2)));
  const s3=1/Math.sqrt(3);
  const H=[[[.5,-.5],[.5,.5]],[[.5,.5],[.5,-.5]]];
  document.querySelectorAll('.f-hclocks').forEach(s=>drawClocks(s,H));
  const Mg=[[[1/3,0],[1/3,-s3],[1/3,s3]],[[1/3,s3],[1/3,0],[1/3,-s3]],[[1/3,-s3],[1/3,s3],[1/3,0]]];
  document.querySelectorAll('.f-dark-clocks').forEach(svg=>{const n=3,cell=150,rad=cell*.4;svg.innerHTML='';
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=j*cell+cell/2,cy=i*cell+cell/2,z=Mg[i][j],m=C.abs(z);
      el('circle',{cx,cy,r:rad,fill:'none',stroke:'#39566A','stroke-width':2},svg);
      el('circle',{cx,cy,r:rad*m,fill:'rgba(123,212,191,.22)'},svg);
      el('line',{x1:cx,y1:cy,x2:cx+rad*m*z[0],y2:cy-rad*m*z[1],stroke:'#7BD4BF','stroke-width':5,'stroke-linecap':'round'},svg);
      el('circle',{cx,cy,r:5,fill:'#F2AB80'},svg);}});
}

window.addEventListener('DOMContentLoaded',()=>{setupFigures();setupSK();setupOT();setupUnitary();setupSphere();});
})();
