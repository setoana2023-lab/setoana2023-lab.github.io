'use strict';
/* ---------- الأرشيف النهائي: ملف ZIP لكل فرقة، فيه الصور الأصلية والرسائل وصفحة تُفتح دون إنترنت ---------- */
const CRC=(()=>{const T=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[i]=c}return b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return~c>>>0}})();
function zipper(){const parts=[],dir=[];let off=0,n=0;
 return{async add(name,blob,date){const nm=new TextEncoder().encode(name),crc=CRC(new Uint8Array(await blob.arrayBuffer())),d=new Date(+new Date(date||Date.now())+108e5),
   tm=d.getUTCHours()<<11|d.getUTCMinutes()<<5|d.getUTCSeconds()>>1,dt=d.getUTCFullYear()-1980<<9|d.getUTCMonth()+1<<5|d.getUTCDate();
   const head=(central)=>{const v=new DataView(new ArrayBuffer(central?46:30));let p=0;const w=(x,s)=>{s===4?v.setUint32(p,x,true):v.setUint16(p,x,true);p+=s};
    w(central?0x02014b50:0x04034b50,4);if(central)w(20,2);w(20,2);w(0x800,2);w(0,2);w(tm,2);w(dt,2);w(crc,4);w(blob.size,4);w(blob.size,4);w(nm.length,2);w(0,2);if(central){w(0,2);w(0,2);w(0,2);w(0,4);w(off,4)}return v.buffer};
   dir.push(head(true),nm);parts.push(head(false),nm,blob);off+=30+nm.length+blob.size;n++},
  done(){const size=dir.reduce((a,x)=>a+x.byteLength,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,true);v.setUint16(8,n,true);v.setUint16(10,n,true);v.setUint32(12,size,true);v.setUint32(16,off,true);return new Blob([...parts,...dir,v.buffer],{type:'application/zip'})}}}
async function grab(path){for(let i=0;;i++){const{data,error}=await sb.storage.from('roofs').download(path);if(data)return data;if(i===3)throw error||Error('net');await new Promise(r=>setTimeout(r,800*2**i))}}
const arcTasks=g=>sorted(S.d.tasks.filter(x=>(x.team_id??0)===g&&(photos(x.id).length||talk(x.id).length)));
const safe=s=>s.replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim();
async function archive(g){if(S.arc)return;S.arc={g,n:0,all:0};render();
 try{await load();const T=arcTasks(g),z=zipper(),files=[],used=new Set;
  const html=T.map(x=>{let f=safe(title(x));while(used.has(f))f+='_';used.add(f);const put=(path,nm,at)=>{files.push({path,name:f+'/'+nm,at});return encodeURI(f+'/'+nm).replace(/#/g,'%23')};
   return`<section><h2>${esc(title(x))} <small>${t(x.status)}</small></h2><p>قائد الفرقة: ${esc(who(x))}. البدء: ${when(x.started_at)}. الانتهاء: ${when(x.sent_at)}.${x.approved_at?` الاعتماد: ${when(x.approved_at)}.`:''}${x.redo_count?` مرات الإعادة: ${x.redo_count}.`:''}</p>
<div class="c">${STAGES.map((s,i)=>`<div><h3>${t(s)}</h3>${photos(x.id,s).map((p,j)=>{const u=put(p.path,`${i+1}-${t(s)}-${j+1}.jpg`,p.taken_at);return`<a href="${u}"><img loading="lazy" src="${u}" alt=""><small>${when(p.taken_at)}${p.round?'، بعد الإعادة '+p.round:''}</small></a>`}).join('')||'—'}</div>`).join('')}</div>
${talk(x.id).map((c,j)=>`<p><b>${esc(name(c.user_id))}</b> <small>${when(c.created_at)}</small>: <span dir="auto">${esc(said(c))}</span>${c.audio?`<br><audio controls preload="none" src="${put(c.audio,`صوت-${j+1}.${c.audio.split('.').pop()}`,c.created_at)}"></audio>`:''}</p>`).join('')}</section>`}).join('');
  S.arc.all=files.length;render();
  let i=0,bad=null;let lock=Promise.resolve();
  await Promise.all(Array.from({length:6},async()=>{while(!bad&&i<files.length){const k=i++;try{const f=files[k],b=await grab(f.path);await(lock=lock.then(()=>z.add(f.name,b,f.at)));S.arc.n++;render()}catch(e){bad=e}}}));
  if(bad)throw bad;
  await z.add('index.html',new Blob([`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(g?teamName(g):'غير موزعة')}</title><style>body{font:16px/1.7 Tahoma,Arial,sans-serif;max-width:1100px;margin:auto;padding:16px;color:#14292b}section{border-top:2px solid #0d4f55;padding:12px 0}small{color:#566b6d;font-weight:400}.c{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}a{display:block;margin-bottom:8px;color:inherit}img{width:100%;border-radius:8px;display:block}p,h2,h3{margin:6px 0}</style><h1>تنظيف أسطح الإسكان: ${esc(g?teamName(g):'غير موزعة')}</h1><p>عدد المواقع ${T.length}، وعدد الملفات ${files.length}. تاريخ الحفظ: ${when(new Date)}.</p>${html}`],{type:'text/html'}));
  saveAs(z.done(),`roofs-${g?'team-'+g:'other'}-${iso()}.zip`);ls.set('arc.'+g,new Date().toISOString());toast('اكتمل الملف. افتحه وتأكد من الصور قبل إيقاف الخدمة.')
 }catch(e){console.warn(e?.message||e);toast('لم يكتمل تنزيل الصور، ولم يُحفظ ملف ناقص. راجع الإنترنت ثم أعد المحاولة.')}finally{S.arc=null;render()}}
function archiveCard(){const G=S.d.teams.map(g=>[g.id,g.name]);if(arcTasks(0).length)G.push([0,'غير موزعة']);
 return`<section class="card noprint"><h2>أرشيف الصور الأصلية</h2><p class="mut">ملف لكل فرقة فيه كل الصور بحجمها المحفوظ والرسائل الصوتية والمكتوبة، وصفحة index.html لتصفحها دون إنترنت بعد فك الضغط. نزّل ملفات الفرق كلها والتقرير النهائي (PDF وExcel) قبل إيقاف الخدمة.</p>${G.map(([i,nm])=>{const T=arcTasks(i),c=T.reduce((a,x)=>a+photos(x.id).length,0),d=ls.get('arc.'+i),on=S.arc?.g===i;return`<div class="row"><span class="grow"><b>${esc(nm)}</b>، <span class="mut">المواقع: ${T.length}، الصور: ${c}${d?'. آخر تنزيل: '+when(d):''}</span></span><button class="alt" data-do="archive" data-id="${i}" ${S.arc||!T.length?'disabled':''}>${on?`جارٍ التنزيل ${S.arc.n} من ${S.arc.all}`:'تنزيل'}</button></div>`}).join('')}</section>`}
addEventListener('beforeunload',e=>{if(S.arc)e.preventDefault()});
