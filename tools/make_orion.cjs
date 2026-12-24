// Builds patches/orion.txt for the launcher: our Orion windows and the small changes inside OrionUO64.exe.
//   node make_orion.cjs "C:/Orion Launcher" <repo folder>
const fs=require('fs'),path=require('path');const[O,R]=process.argv.slice(2);const G=['Drag','Paperdoll','Question','Skill','Statusbar','StatusbarLarge','TargetSystemStatusbar'];
// name, bytes around (?? = any), position of the byte, new value
const T='40534883ec40488bd9488b898d0200004885c9744233c0c7442430',X=[['title lettering',T+'??00000066894424684c8d4c2430884424504c8bc2488d442468c6442460??',T.length/2+31-1,11],['title width',T+'??000000',T.length/2,180],['quit text','c6401300488945d8c645d1??',11,10],['delete text','c6401b00488945d8c645d0??',11,10]];
const out=G.map(n=>`ojs|${n}.ojs|${fs.readFileSync(path.join(O,'gumps',n+'.ojs')).toString('base64')}`);
const exe=fs.readFileSync(path.join(O,'OrionUO64.exe'));for(const[n,h,at,to]of X){const p=h.match(/../g).map(v=>v==='??'?-1:parseInt(v,16));if(p[at]!==-1)throw Error(n+' position');let c=0,w;for(let i=exe.indexOf(p[0]);i>=0;i=exe.indexOf(p[0],i+1)){let k=1;while(k<p.length&&(p[k]<0||exe[i+k]===p[k]))k++;if(k===p.length){c++;w=exe[i+at]}}if(c!==1||w!==to)throw Error(`${n}: found ${c}, value ${w}`);out.push(`exe|OrionUO64.exe|${n}|${h}|${at}|${to}`)}
fs.writeFileSync(path.join(R,'patches','orion.txt'),out.join('\n')+'\n');console.log('orion.txt',G.length,'windows',X.length,'exe changes');
