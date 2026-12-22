// Semillas: el mundo y su historia salen de un número. Con el mismo código nace el mismo planeta, con los mismos pueblos, y si nadie se mete les pasa lo mismo.
const SDA='0123456789ABCDEFGHJKMNPQRSTVWXYZ',SDN=[6,12,16,24],sdT=()=>Object.keys(WORLD_TYPES);
const sdMez=(a,b)=>{let h=(a^0x9E3779B9)|0;h=Math.imul(h^(b|0),0x85EBCA6B);h^=h>>>13;h=Math.imul(h,0xC2B2AE35);return(h^h>>>16)|0};
// mientras dura f, el azar sale de s
function sdCon(s,f){const m=Math.random;Math.random=rng(s|0);try{return f()}finally{Math.random=m}}
const sdPal=t=>{let h=7;for(const x of norm(t).trim())h=Math.imul(h,31)+x.charCodeAt(0)|0;return Math.abs(sdMez(h,4177))%1e9||1};
{const n0=newWorld;newWorld=function(o={}){const seed=(o.seed|0)||(Math.random()*1e9|0)||1,n=o.n||16,ty=o.type||'continentes';return sdCon(sdMez(seed,n*97+sdT().indexOf(ty)),()=>{const w=n0({...o,seed});w.opt.n=n;return w})};
 const t0=tick;tick=function(w){w._hb=null;return sdCon(sdMez(w.seed,(w.tk||0)+1),()=>t0(w))}}
// código: 7 letras con el número, el tipo de mundo y cuántos pueblos, y una más para darse cuenta de un error
const sdVer=s=>{let k=3;for(const x of s)k=(k*7+SDA.indexOf(x))%32;return SDA[k]};
function sdCod(w){const a=sdT().indexOf(w.opt&&w.opt.type||'continentes'),b=SDN.indexOf(w.opt&&w.opt.n);if(a<0||b<0||w.padre||w.col)return'';let v=w.seed*32+a*4+b,s='';for(let i=0;i<7;i++){s=SDA[v%32]+s;v=Math.floor(v/32)}s+=sdVer(s);return s.slice(0,4)+'-'+s.slice(4)}
function sdLee(t){const s=String(t||'').toUpperCase().replace(/[\s-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');if(!/^[0-9A-HJKMNP-TV-Z]{8}$/.test(s)||sdVer(s.slice(0,7))!==s[7])return null;let v=0;for(const x of s.slice(0,7))v=v*32+SDA.indexOf(x);const seed=Math.floor(v/32),a=Math.floor(v/4)%8,b=v%4;return seed>0&&seed<1e9&&sdT()[a]?{seed,type:sdT()[a],n:SDN[b]}:null}
//@exp sdCod,sdLee,sdCon,sdPal,newWorld
