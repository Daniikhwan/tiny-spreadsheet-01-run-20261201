import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
let m;
const E=v=>v&&v[0]==='#';
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const EP=Date.UTC(1899,11,30);
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src){
 const ts=[];let i=0;TOK.lastIndex=0;
 while(m=TOK.exec(src))ts.push(m);
 const op=v=>ts[i]?.[5]===v;
 const bin=(n,ops)=>()=>{let a=n();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
 const prim=()=>{const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return['g',[p[0],p[1],q[0],q[1]],p===q]}
  if(t[4]){const w=t[4].toUpperCase(),a=[];
   if(!op('('))return['l',w==='TRUE'?true:w==='FALSE'?false:'#NAME?'];
   for(i++;!op(')');op(',')&&i++)a.push(cmp());
   i++;return['f',w,a]}
  const e=cmp();i++;return e};
 const pct=()=>{let a=op('-')||op('+')?['n',ts[i++][5],pct()]:prim();for(;op('%');i++)a=['p',a];return a};
 const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
 return cmp();
}
for(const id of readdirSync(I)){
 const C=new Map(),d=[];
 for(const line of readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
  if(s[0]==='=')(x.ast=parse(s.slice(1))),d.push([ref,c,r]);
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:+s||s;
  C.set(r*32+c,x);
 }
 const nm=(n,o)=>{if(!Array.isArray(n))return;
  if(n[0]==='g'){const q=n[1];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const k=r*32+c;if(C.get(k)?.ast)o.add(k)}}
  else for(const x of n)nm(x,o)};
 const dp=new Map();
 for(const[k,x]of C)if(x.ast){const s=new Set();nm(x.ast,s);dp.set(k,s)}
 const Y=new Set();
 for(const k of dp.keys()){const s=new Set(dp.get(k));for(const y of s){if(y===k){Y.add(k);break}for(const z of dp.get(y))s.add(z)}}
 const G=(c,r)=>{const k=r*32+c,x=C.get(k);if(!x)return null;if(!x.ast)return x.v;if(Y.has(k))return'#CIRC!';if(x.v===undefined)x.v=V(x.ast)??0;return x.v};
 const K=x=>isFinite(x)?x:'#NUM!';
 const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
 const N=v=>typeof v==='number'?v:v===null?0:E(v)?v:typeof v==='boolean'?+v:(m=NR.exec(v))?m[2]?+m[1]/100:+m[1]:'#VALUE!';
 const T=v=>typeof v==='string'?v:v===null?'':E(v)?v:typeof v==='boolean'?v?'TRUE':'FALSE':v===0?'0':String(+v.toPrecision(15));
 const B=v=>typeof v==='boolean'?v:E(v)?v:v===null?false:typeof v==='number'?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:'#VALUE!')(v.toUpperCase());
 const j=v=>typeof v==='number'?0:typeof v==='string'?1:2;
 const ord=(a,b)=>{
  if(a===null)a=[0,'',false][j(b)];
  if(b===null)b=[0,'',false][j(a)];
  const x=j(a),y=j(b);
  if(x!==y)return x<y?-1:1;
  if(x===1)a=a.toLowerCase(),b=b.toLowerCase();
  return a<b?-1:a>b?1:0};
 const R=n=>n[0]==='g'?n[1]:null;
 const A=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(G(c,r));return o};
 const U=a=>{const o=[];for(const n of a){const q=R(n);for(const v of q?A(q):[N(V(n))]){if(E(v))return v;if(!q||typeof v==='number')o.push(v)}}return o};
 const H=v=>E(v)?v:Math.trunc(v);
 const W=x=>H(N(V(x)));
 const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];
  if(x===null||E(x)||j(x)!==j(v))continue;
  const o=ord(x,v);
  if(t?o*t<=0:o===0){if(!t)return k;f=k}else if(t)break}return f};
 const sm=x=>x.reduce((s,y)=>s+y,0);
 const Z=(a,f)=>{const x=U(a);return E(x)?x:f(x)};
 const P=(a,k)=>{let n=N(V(a[0]));if(E(n))return n;n=Math.floor(n);if(n<61||n>2958465)return'#NUM!';const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const D=(a,l)=>{const t=T(V(a[0]));if(E(t))return t;const n=a.length===2?W(a[1]):1;if(E(n))return n;if(n<0)return'#VALUE!';return l?t.slice(0,n):n?t.slice(-n):''};
 const F={
  SUM:a=>Z(a,x=>K(sm(x))),
  AVERAGE:a=>Z(a,x=>x.length?K(sm(x)/x.length):'#DIV/0!'),
  MIN:a=>Z(a,x=>x.length?Math.min(...x):0),
  MAX:a=>Z(a,x=>x.length?Math.max(...x):0),
  COUNT:a=>{let n=0;for(const x of a){const q=R(x);
   if(q){for(const v of A(q))if(typeof v==='number')n++;continue}
   const v=V(x);
   if(typeof v==='number'||typeof v==='boolean')n++;
   else if(typeof v==='string'&&!E(N(v)))n++}return n},
  IF:a=>{const c=B(V(a[0]));if(E(c))return c;return c?V(a[1]):V(a[2])},
  VLOOKUP:a=>{const v=V(a[0]);if(E(v))return v;if(v===null)return'#N/A';
   const q=R(a[1]);if(!q)return'#VALUE!';
   const col=W(a[2]);if(E(col))return col;
   const ap=a.length===4?B(V(a[3])):true;if(E(ap))return ap;
   if(col<1)return'#VALUE!';
   if(col>q[2]-q[0]+1)return'#REF!';
   const k=L(v,A([q[0],q[1],q[0],q[3]]),ap?1:0);
   return k<0?'#N/A':G(q[0]+col-1,q[1]+k)},
  INDEX:a=>{const q=R(a[0]);if(!q)return'#VALUE!';
   let r=W(a[1]);if(E(r))return r;
   let c=1;
   if(a.length===3){c=W(a[2]);if(E(c))return c}
   if(r<1||c<1)return'#VALUE!';
   if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return'#REF!';
   return G(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{const v=V(a[0]);if(E(v))return v;if(v===null)return'#N/A';
   const q=R(a[1]);if(!q)return'#VALUE!';
   let t=1;
   if(a.length===3){t=W(a[2]);if(E(t))return t;t=Math.sign(t)}
   if(q[1]!==q[3]&&q[0]!==q[2])return'#N/A';
   const k=L(v,A(q),t);
   return k<0?'#N/A':k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=R(x);
   for(const v of q?A(q):[V(x)]){const t=T(v);if(E(t))return t;s+=t}}return s},
  LEFT:a=>D(a,1),RIGHT:a=>D(a,0),
  LEN:a=>{const t=T(V(a[0]));return E(t)?t:t.length},
  DATE:a=>{const p=a.map(W);for(const v of p)if(E(v))return v;const[y,mo,da]=p;
   if(y<1900||y>9999)return'#NUM!';
   const s=Math.round((Date.UTC(y,mo-1,da)-EP)/864e5);
   return s<61||s>2958465?'#NUM!':s},
  YEAR:a=>P(a,0),MONTH:a=>P(a,1),DAY:a=>P(a,2),
 };
 function V(n){
  const k=n[0];
  if(k==='l')return n[1];
  if(k==='g')return n[2]?G(n[1][0],n[1][1]):'#VALUE!';
  if(k==='n'){const v=V(n[2]),x=N(v);return n[1]==='+'?v:E(x)?x:x===0?0:-x}
  if(k==='p'){const x=N(V(n[1]));return E(x)?x:x/100}
  if(k==='f'){const f=F[n[1]];return f?f(n[2]):'#NAME?'}
  const op=n[1],a=V(n[2]),b=V(n[3]);
  if(op==='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}
  if('<=>'.includes(op[0])){
   if(E(a))return a;if(E(b))return b;
   const o=ord(a,b);
   return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
  const x=N(a);if(E(x))return x;
  const y=N(b);if(E(y))return y;
  if(op==='/')return y?K(x/y):'#DIV/0!';
  if(op==='^'){if(x===0&&y<=0)return y?'#DIV/0!':'#NUM!';const p=x**y;return p!==p?'#NUM!':K(p)}
  return K(op==='+'?x+y:op==='-'?x-y:x*y);
 }
 const fmt=v=>E(v)?v:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v);
 mkdirSync(O+'/'+id,{recursive:!0});
 writeFileSync(O+'/'+id+'/values.txt',d.map(([f,c,r])=>`${f}\t${fmt(G(c,r))}\n`).join(''));
}
