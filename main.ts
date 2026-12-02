import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',D0=Date.UTC(1899,11,30);
const X=c=>{throw{e:c}},isE=v=>v&&typeof v==='object'&&'e'in v;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let C=new Map();
function parse(src){
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;const op=v=>ts[i]&&ts[i][5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5])){const o=ts[i++][5];a=['b',o,a,nx()];}return a;};
const prim=()=>{const t=ts[i++];if(!t)X('#VALUE!');
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const p=t[3].replaceAll('$','').split(':'),a=at(p[0]),b=p[1]?at(p[1]):a;return['g',{c1:Math.min(a[0],b[0]),r1:Math.min(a[1],b[1]),c2:Math.max(a[0],b[0]),r2:Math.max(a[1],b[1])},p.length===1];}
if(t[4]){const w=t[4].toUpperCase();
if(op('(')){const a=[];for(i++;!op(')');){a.push(cmp());if(op(','))i++;}i++;return['f',w,a];}
return['l',w==='TRUE'?true:w==='FALSE'?false:{e:'#NAME?'}];}
if(t[5]==='('){const a=cmp();i++;return a;}
X('#VALUE!');};
const un=()=>{let a=(op('-')||op('+'))?['n',ts[i++][5],un()]:prim();while(op('%')){i++;a=['p',a];}return a;};
const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();}
const N=v=>{
if(v==null)return 0;if(typeof v==='number')return v;if(typeof v==='boolean')return v?1:0;
let s=v.trim(),p=s.endsWith('%');if(p)s=s.slice(0,-1).trim();
if(!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/.test(s))X('#VALUE!');
return parseFloat(s)/(p?100:1);};
const T=v=>v==null?'':typeof v==='string'?v:v===true?'TRUE':v===false?'FALSE':String(Number(v.toPrecision(15)));
const B=v=>{
if(v==null)return false;if(typeof v==='boolean')return v;if(typeof v==='number')return v!==0;
const s=v.trim().toLowerCase();return s==='true'?true:s==='false'?false:X('#VALUE!');};
const cv=(a,b)=>{if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const R=n=>n[0]==='g'?n[1]:null;
const G=(c,r)=>{
const x=C.get(r*32+c);if(!x)return null;
if('v'in x)return x.v;if(x.b)return{e:'#CIRC!'};
x.b=1;try{x.v=ev(x.a)}catch(e){x.v=e;}x.b=0;return x.v;};
const all=q=>{const o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(G(c,r));return o;};
const look=(v,l,t)=>{let f=-1;
for(let k=0;k<l.length;k++){const x=l[k];
if(x==null||isE(x)||typeof x!==typeof v)continue;
const c=cv(x,v);
if(!t){if(!c)return k;}
else if(t>0?c>0:c<0)break;
else f=k;}
return f;};
const S=vs=>{let s=0;for(const x of vs){s+=x;if(!Number.isFinite(s))X('#NUM!');}return s;};
function F(w,a){
if(w==='SUM'||w==='AVERAGE'||w==='MIN'||w==='MAX'){
if(!a.length)X('#VALUE!');const v=[];for(const n of a){const q=R(n);if(q){for(const x of all(q)){if(isE(x))X(x.e);else if(typeof x==='number')v.push(x);}}else v.push(N(ev(n)));}
if(w==='SUM')return S(v);
if(w==='AVERAGE')return v.length?S(v)/v.length:X('#DIV/0!');
return v.length?(w==='MIN'?Math.min(...v):Math.max(...v)):0;}
if(w==='COUNT'){if(!a.length)X('#VALUE!');let n=0;
for(const x of a){const q=R(x);
if(q){for(const v of all(q))if(typeof v==='number')n++;}
else{let v;try{v=ev(x)}catch(e){v=e;}if(typeof v==='number'||typeof v==='boolean')n++;else if(typeof v==='string'){try{N(v);n++;}catch{}}}}
return n;}
if(w==='IF'){if(a.length<2||a.length>3)X('#VALUE!');return B(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false;}
if(w==='VLOOKUP'){if(a.length<3||a.length>4)X('#VALUE!');
const v=ev(a[0]);if(v==null)X('#N/A');
const q=R(a[1]);if(!q)X('#VALUE!');
const col=Math.trunc(N(ev(a[2])));let ap=true;
if(a[3])ap=B(ev(a[3]));
if(col<1)X('#VALUE!');if(col>q.c2-q.c1+1)X('#REF!');
const k=look(v,all({...q,c2:q.c1}),ap?1:0);
if(k<0)X('#N/A');const z=G(q.c1+col-1,q.r1+k);if(isE(z))X(z.e);return z;}
if(w==='INDEX'){if(a.length<2||a.length>3)X('#VALUE!');
const q=R(a[0]);if(!q)X('#VALUE!');
const an=N(ev(a[1]));let r,c2;
if(a[2]){const bn=N(ev(a[2]));r=Math.trunc(an);c2=Math.trunc(bn);}
else if(q.r1===q.r2&&q.c2>q.c1){r=1;c2=Math.trunc(an);}
else{r=Math.trunc(an);c2=1;}
if(r<1||c2<1)X('#VALUE!');
if(r>q.r2-q.r1+1||c2>q.c2-q.c1+1)X('#REF!');
const z=G(q.c1+c2-1,q.r1+r-1);if(isE(z))X(z.e);return z;}
if(w==='MATCH'){if(a.length<2||a.length>3)X('#VALUE!');
const v=ev(a[0]);if(v==null)X('#N/A');
const q=R(a[1]);if(!q)X('#VALUE!');
let t=1;if(a[2])t=Math.sign(Math.trunc(N(ev(a[2]))));
if((q.r2-q.r1)*(q.c2-q.c1))X('#N/A');
const k=look(v,all(q),t);return k<0?X('#N/A'):k+1;}
if(w==='CONCAT'){if(!a.length)X('#VALUE!');let s='';
for(const x of a){const q=R(x);
if(q){for(const v of all(q)){if(isE(v))X(v.e);s+=T(v);}}
else{const v=ev(x);s+=T(v);}}
return s;}
if(w==='LEFT'||w==='RIGHT'){if(a.length<1||a.length>2)X('#VALUE!');
const s=T(ev(a[0]));let n=1;
if(a[1])n=Math.trunc(N(ev(a[1])));
if(n<0)X('#VALUE!');
return w==='LEFT'?s.slice(0,n):n?s.slice(-n):'';}
if(w==='LEN'){if(a.length!==1)X('#VALUE!');return T(ev(a[0])).length;}
if(w==='DATE'){if(a.length!==3)X('#VALUE!');const[y,m,d]=a.map(x=>Math.trunc(N(ev(x))));if(y<1900||y>9999)X('#NUM!');
const s=Math.round((Date.UTC(y,m-1,d)-D0)/864e5);
return s<61||s>2958465?X('#NUM!'):s;}
if(w==='YEAR'||w==='MONTH'||w==='DAY'){if(a.length!==1)X('#VALUE!');
const s=Math.floor(N(ev(a[0])));if(s<61||s>2958465)X('#NUM!');
const t=new Date(D0+s*864e5);
return w==='YEAR'?t.getUTCFullYear():w==='MONTH'?t.getUTCMonth()+1:t.getUTCDate();}
return X('#NAME?');}
function ev(n){const k=n[0];
if(k==='l'){if(isE(n[1]))X(n[1].e);return n[1];}
if(k==='g'){if(!n[2])X('#VALUE!');const v=G(n[1].c1,n[1].r1);if(isE(v))X(v.e);return v;}
if(k==='n'){const v=ev(n[2]);return n[1]==='+'?v:-N(v)||0;}
if(k==='p')return N(ev(n[1]))/100;
if(k==='f')return F(n[1],n[2]);
let a=ev(n[2]),b=ev(n[3]),o=n[1];
if(o==='&')return T(a)+T(b);
if(o==='='||o==='<>'||o==='<'||o==='>'||o==='<='||o==='>='){
if(a==null&&b==null)return o==='='||o==='<='||o==='>=';
if(a==null)a=typeof b==='number'?0:typeof b==='string'?'':false;
if(b==null)b=typeof a==='number'?0:typeof a==='string'?'':false;
const t=typeof a==='number'?0:typeof a==='string'?1:2,u=typeof b==='number'?0:typeof b==='string'?1:2;
if(t!==u){const d=t-u;return o==='='?false:o==='<>'?true:o==='<'?d<0:o==='>'?d>0:o==='<='?d<=0:d>=0;}
const c=cv(a,b);return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0;}
a=N(a);b=N(b);let r;
if(o==='+')r=a+b;else if(o==='-')r=a-b;else if(o==='*')r=a*b;
else if(o==='/'){if(b===0)X('#DIV/0!');r=a/b;}
else{if(a===0&&b===0)X('#NUM!');if(a===0&&b<0)X('#DIV/0!');r=Math.pow(a,b);if(Number.isNaN(r))X('#NUM!');}
if(!Number.isFinite(r))X('#NUM!');return r;}
const fmt=v=>v==null?'0':isE(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v||0);
function workbook(text){
C=new Map();
const order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
if(s[0]==='='){x.a=parse(s.slice(1));order.push(ref);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(r*32+c,x);}
return order.map(ref=>{const[c,r]=at(ref);return`${ref}\t${fmt(G(c,r))}\n`;}).join('');}
for(const id of fs.readdirSync(I).sort()){
fs.mkdirSync(O+'/'+id,{recursive:true});
fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
