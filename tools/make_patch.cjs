// Builds patches/ for the launcher from the live client.
//   node make_patch.cjs <live client> <repo folder>              uses tools/base.txt (hashes of the published client)
//   node make_patch.cjs --base <published client> <repo folder>  writes tools/base.txt (only when a new full client is published)
const fs=require('fs'),path=require('path'),c=require('crypto'),z=require('zlib'),BS=65536;const h8=b=>c.createHash('sha256').update(b).digest('base64').slice(0,16);
const USE=/\.(mul|idx|def|uop)$/i,SKIP=/^_|before_darkside/i;const list=d=>fs.readdirSync(d,{withFileTypes:true}).filter(e=>e.isFile()&&(USE.test(e.name)||/^mobtypes\.txt$/i.test(e.name))&&!SKIP.test(e.name)).map(e=>e.name).sort();
const each=(f,cb)=>{const y=fs.openSync(f),n=fs.fstatSync(y).size,b=Buffer.alloc(BS);for(let i=0;i*BS<n;i++){const r=fs.readSync(y,b,0,BS,i*BS);cb(i,b.subarray(0,r))}fs.closeSync(y);return n};
const a=process.argv.slice(2);
if(a[0]==='--base'){const o=[];for(const f of list(a[1])){const h=[];const n=each(path.join(a[1],f),(i,b)=>h.push(h8(b)));o.push(`${f}|${n}|${h.join('')}`)}fs.mkdirSync(path.join(a[2],'tools'),{recursive:true});fs.writeFileSync(path.join(a[2],'tools/base.txt'),o.join('\n')+'\n');console.log('base files',o.length);process.exit()}
const[B,R]=a,O=path.join(R,'patches');fs.mkdirSync(O,{recursive:true});const base=new Map(fs.readFileSync(path.join(R,'tools/base.txt'),'utf8').trim().split(/\r?\n/).map(l=>{const p=l.split('|');return[p[0].toLowerCase(),{name:p[0],size:+p[1],h:p[2]}]}));
// Blocks sent in earlier updates are always sent again, so undoing a change also reaches those who already had it.
const M=path.join(O,'manifest.txt'),before=new Map();if(fs.existsSync(M)){let cur;for(const l of fs.readFileSync(M,'utf8').split(/\r?\n/)){const p=l.split('|');if(p[0]==='file')before.set(p[1].toLowerCase(),cur=new Set());else if(p[0]==='b')cur.add(+p[1])}}
const out=[];
for(const f of list(B)){const o=base.get(f.toLowerCase()),h=c.createHash('sha256'),bl=[],pay=[],old=before.get(f.toLowerCase())||new Set();let off=0;const n=each(path.join(B,f),(i,b)=>{h.update(b);if(!o||old.has(i)||o.h.slice(i*16,i*16+16)!==h8(b)){bl.push(`b|${i}|${b.length}|${off}`);pay.push(Buffer.from(b));off+=b.length}});if((!bl.length&&!before.has(f.toLowerCase())&&o&&o.size===n)||!n)continue;
 const g=z.gzipSync(Buffer.concat(pay),{level:9}),s=c.createHash('sha256').update(g).digest('hex'),name=`${(o?o.name:f)}-${s.slice(0,12)}.gz`;if(g.length>95e6)throw Error(f+': too big for GitHub, publish a new full client');fs.writeFileSync(path.join(O,name),g);out.push(`file|${o?o.name:f}|${n}|${h.digest('hex')}|${name}|${s}`,...bl);console.log((o?'changed ':'NEW     ')+f,'blocks',bl.length,(g.length/1048576).toFixed(2)+' MB')}
// Older .gz files are left in place: a launcher may still have the previous list for a few minutes.
fs.writeFileSync(M,out.join('\n')+'\n');
