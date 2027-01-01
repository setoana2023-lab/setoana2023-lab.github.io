'use strict';
const sb=supabase.createClient(CONFIG.url,CONFIG.key);
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k){try{return localStorage.getItem('roofs2.'+k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('roofs2.'+k):localStorage.setItem('roofs2.'+k,v)}catch{}}};
const STAGES=['before','during','after'],STATES=['todo','doing','redo','sent','approved'],TZ='Asia/Riyadh';
const S={me:null,lang:ls.get('lang')==='bn'?'bn':'ar',setup:false,err:'',live:false,online:navigator.onLine,open:null,zoom:null,news:false,out:[],urls:{},rec:null,
 kind:'villa',tab:'live',f:{q:'',kind:'',status:'',team:'',worker:'',from:'',to:''},view:'list',max:60,rep:'day',date:'',shots:true,imp:null,names:{},perr:{},reading:null,
 d:{settings:[],teams:[],profiles:[],buildings:[],tasks:[],photos:[],comments:[],reads:[]}};
const field=()=>S.me?.role==='leader',is=(...r)=>r.includes(S.me?.role);
const t=k=>(TXT[k]||[k])[S.lang==='bn'&&(!S.me||field())?1:0];

/* ---------- أيقونات ---------- */
const IC={camera:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',gallery:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 18 5-6 4 4 3-3 4 5"/><circle cx="16" cy="9" r="1.5"/>',start:'<path d="M7 4v16l13-8z"/>',submit:'<path d="m4 13 5 5L20 6"/>',draft:'<path d="M5 3h11l3 3v15H5zM8 3v6h7V3M8 21v-7h8v7"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="1"/>',chat:'<path d="M4 4h16v12H10l-5 4v-4H4z"/>',problem:'<path d="M12 3 2 20h20zM12 10v4M12 17v.5"/>',back:'<path d="M5 12h14M13 6l6 6-6 6"/>',villa:'<path d="M3 11 12 4l9 7M6 9v11h12V9M10 20v-6h4v6"/>',building:'<path d="M5 21V3h14v18zM9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',redo:'<path d="M20 12a8 8 0 1 1-3-6M20 3v5h-5"/>',before:'<circle cx="12" cy="12" r="8"/><path d="M8 10h.5M14 9h.5M11 14h.5M15 15h.5"/>',during:'<path d="M14 3 9 13M7 13h7l2 8H4z"/>',after:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',locked:'<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',nowater:'<path d="M12 4c4 5 6 7 6 10a6 6 0 0 1-12 0c0-3 2-5 6-10zM4 4l16 17"/>',debris:'<path d="M3 20h18l-4-8-3 3-4-8z"/>',noaccess:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',logout:'<path d="M10 4H4v16h6M9 12h11M16 8l4 4-4 4"/>',news:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4"/>',lang:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',send:'<path d="M20 4 3 11l7 3 3 7z"/>'};
const ic=k=>IC[k]?`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`:'';
const it=k=>ic(k)+t(k);

/* ---------- وقت ---------- */
const fmt=(d,o)=>new Intl.DateTimeFormat(S.lang==='bn'&&field()?'bn-BD-u-nu-latn':'ar-SA-u-ca-gregory-nu-latn',{timeZone:TZ,...o}).format(new Date(d));
const time=d=>d?fmt(d,{hour:'numeric',minute:'2-digit'}):'—',when=d=>d?fmt(d,{day:'numeric',month:'short'})+'، '+time(d):'—',day=d=>fmt(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const iso=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date(d)),at=s=>new Date(s+'T00:00:00+03:00');

/* ---------- البيانات ---------- */
const COLS={profiles:'id,full_name,role,team_id,lang,active,created_at'};
let ix={};
function index(){ix={t:new Map,b:new Map,u:new Map,p:new Map,c:new Map,r:new Map};const D=S.d;D.tasks.forEach(x=>ix.t.set(x.id,x));D.buildings.forEach(x=>ix.b.set(x.id,x));D.profiles.forEach(x=>ix.u.set(x.id,x));D.reads.forEach(x=>ix.r.set(x.task_id,x.seen_at));
 const g=(m,x)=>m.has(x.task_id)?m.get(x.task_id).push(x):m.set(x.task_id,[x]);D.photos.sort((a,b)=>a.taken_at<b.taken_at?-1:1).forEach(x=>g(ix.p,x));D.comments.sort((a,b)=>a.created_at<b.created_at?-1:1).forEach(x=>g(ix.c,x))}
const team=id=>S.d.teams.find(x=>x.id===id),teamName=id=>team(id)?.name||'لأي فرقة',name=id=>ix.u.get(id)?.full_name||'—',set=()=>S.d.settings[0]||{};
const bOf=x=>ix.b.get(x.building_id)||{kind:'villa',number:'…'},title=x=>t(bOf(x).kind)+' '+bOf(x).number;
const photos=(id,s)=>(ix.p.get(id)||[]).filter(p=>!s||p.stage===s),talk=id=>ix.c.get(id)||[];
const sorted=a=>[...a].sort((x,y)=>{const p=bOf(x),q=bOf(y);return(p.kind<q.kind?1:p.kind>q.kind?-1:0)||p.number.localeCompare(q.number,'en',{numeric:true})});
const mine=o=>S.out.filter(x=>x.user===S.me?.id&&(!o||x.task===o));
const state=x=>{const o=mine(x.id);if(o.some(q=>q.type==='submit'&&!q.err))return'sent';if(x.status==='todo'&&o.some(q=>q.type==='start'&&!q.err))return'doing';return x.status};
async function all(tb){const out=[],o=tb==='reads'?'task_id':tb==='settings'||tb==='teams'?'id':'created_at';for(let i=0;;i+=1000){let q=sb.from(tb).select(COLS[tb]||'*').order(o);if(tb!=='reads'&&o!=='id')q=q.order('id');const{data,error}=await q.range(i,i+999);if(error)throw error;out.push(...data);if(data.length<1000)return out}}
let last=0;async function load(...a){const k=a.length?a:Object.keys(S.d),r=await Promise.all(k.map(all));k.forEach((x,i)=>S.d[x]=r[i]);index();if(!a.length)last=Date.now();cache()}
let ct;const cache=()=>{if(!field())return;clearTimeout(ct);ct=setTimeout(()=>kv.set('state',{me:S.me,d:S.d}).catch(()=>{}),800)};
const refresh=()=>load().then(render).catch(()=>{});
const up=(tb,row)=>{const a=S.d[tb],i=a.findIndex(x=>x.id===row.id);i<0?a.push(row):a[i]={...a[i],...row}};
let ch,rt;const soon=()=>{clearTimeout(rt);rt=setTimeout(()=>{index();cache();render()},150)};
function listen(){ch=sb.channel('live');
 for(const tb of['tasks','photos','comments','teams','settings'])ch.on('postgres_changes',{event:'*',schema:'public',table:tb},async e=>{
  if(e.eventType==='DELETE'){S.d[tb]=S.d[tb].filter(x=>x.id!==e.old.id);if(tb==='tasks'&&S.open===e.old.id)S.open=null;return soon()}
  const n=e.new,fresh=!S.d[tb].some(x=>x.id===n.id);up(tb,n);
  if(tb==='tasks'){const b=ix.b.get(n.building_id);if(!b||!b.official){const{data}=await sb.from('buildings').select('*').eq('id',n.building_id).maybeSingle();if(data)up('buildings',data)}
   if(fresh&&field())for(const x of['photos','comments']){const{data}=await sb.from(x).select('*').eq('task_id',n.id);data?.forEach(r=>up(x,r))}}
  if(tb==='comments'){if(!ix.u.has(n.user_id))S.d.profiles=await all('profiles').catch(()=>S.d.profiles);if(fresh&&n.user_id!==S.me?.id&&n.task_id!==S.open){index();const x=ix.t.get(n.task_id);if(x&&!(field()&&n.kind==='sent')){toast(`${title(x)}: ${said(n)}`);navigator.vibrate?.(150)}}}
  soon()});
 ch.subscribe(s=>{const on=s==='SUBSCRIBED';if(on&&!S.live&&Date.now()-last>5000)refresh();S.live=on;if(S.me)render()})}
setInterval(()=>{if(!S.me||document.hidden)return;if(Date.now()-last>(S.live?field()?12e4:6e5:6e4))refresh();pump()},20000);
document.addEventListener('visibilitychange',()=>{if(S.me&&!document.hidden){if(Date.now()-last>(S.live&&!field()?3e5:6e4))refresh();pump()}});
addEventListener('online',()=>{S.online=true;if(S.me){refresh();pump();render()}});addEventListener('offline',()=>{S.online=false;render()});

/* ---------- التنبيهات ---------- */
const body=c=>c.body?.[0]==='#'&&TXT[c.body.slice(1)]?t(c.body.slice(1)):c.body||'',said=c=>[c.kind==='comment'?'':t('k_'+c.kind),body(c)||(c.audio?t('voice'):'')].filter(Boolean).join('، ');
const unread=id=>{const l=ix.r.get(id)||S.me.created_at||'';return talk(id).filter(c=>c.user_id!==S.me.id&&c.created_at>l&&!(field()&&c.kind==='sent'))};
const newsList=()=>S.d.tasks.map(x=>[x,unread(x.id)]).filter(x=>x[1].length).sort((a,b)=>a[1].at(-1).created_at<b[1].at(-1).created_at?1:-1);
function seen(id){const u=unread(id);if(!u.length)return;const n=u.at(-1).created_at;S.d.reads=S.d.reads.filter(r=>r.task_id!==id).concat({task_id:id,seen_at:n});ix.r.set(id,n);sb.rpc('mark_seen',{p_task:id}).then(()=>{},()=>{})}

/* ---------- حفظ على الجهاز وصف الرفع ---------- */
let dbp;const idb=()=>dbp??=new Promise((r,x)=>{const q=indexedDB.open('roofs2',1);q.onupgradeneeded=()=>{q.result.createObjectStore('out',{keyPath:'id'});q.result.createObjectStore('kv')};q.onsuccess=()=>{const d=q.result;d.onclose=()=>{dbp=null};d.onversionchange=()=>{d.close();dbp=null};r(d)};q.onerror=()=>{dbp=null;x(q.error)}});
const tx=async(s,m,f,again=true)=>{const d=await idb();let T;try{T=d.transaction(s,m)}catch(e){if(!again)throw e;dbp=null;return tx(s,m,f,false)}return new Promise((r,x)=>{const q=f(T.objectStore(s));T.oncomplete=()=>r(q?.result);T.onerror=T.onabort=()=>x(T.error||Error('full'))})};
const kv={get:k=>tx('kv','readonly',s=>s.get(k)),set:(k,v)=>tx('kv','readwrite',s=>s.put(v,k)),del:k=>tx('kv','readwrite',s=>s.delete(k))};
// سفاري في التصفح الخاص يرفض حفظ Blob على الجهاز، فنحفظ بايتات الصورة نفسها
const pack=async o=>{const r={...o};for(const k of['blob','thumb'])if(r[k]instanceof Blob)r[k]={type:r[k].type,buf:await r[k].arrayBuffer()};return r};
const unpack=o=>{for(const k of['blob','thumb'])if(o[k]?.buf)o[k]=new Blob([o[k].buf],{type:o[k].type});return o};
const putOut=async o=>{const r=await pack(o);return tx('out','readwrite',s=>s.put(r))},delOut=id=>tx('out','readwrite',s=>s.delete(id));
async function queue(o){o={id:crypto.randomUUID(),user:S.me.id,at:new Date().toISOString(),n:Date.now()+performance.now()%1,...o};try{await putOut(o)}catch(e){console.error(e);logErr('save',e);S.volatile=true}S.out.push(o);render();pump();return o}
const logErr=(w,e)=>sb.rpc('report_error',{p_text:`${w}: ${e?.name||''} ${e?.message||e}`.slice(0,400)}).then(()=>{},()=>{});
async function drop(o){await delOut(o.id).catch(()=>{});S.out=S.out.filter(x=>x!==o)}
const permanent=e=>{const m=String(e?.message||'');if(/jwt|token/i.test(m))return false;const c=String(e?.code||''),s=+(e?.status||e?.statusCode||0);return c==='P0001'||/^(22|23|42)/.test(c)||(/storage/i.test(e?.name||'')&&s>=400&&s<500&&s!==401&&s!==429)};
async function rpc(f,a){const{data,error}=await sb.rpc(f,a);if(error)throw error;return data}
async function store(path,blob,type){const{error}=await sb.storage.from('roofs').upload(path,blob,{contentType:type,cacheControl:'31536000'});if(error&&!/exist|duplicate/i.test(error.message))throw error}
// صورة المرحلة في الدورة الحالية: واحدة فقط، والجديدة تحل محلها
const now1=(id,s)=>S.d.photos.filter(p=>p.task_id===id&&p.stage===s&&p.round===(ix.t.get(id)?.redo_count??0));
const SEND={
 start:o=>rpc('start_task',{p_kind:o.kind,p_number:o.number}),
 async photo(o){const p=`${o.task}/${o.stage}-${o.id}`;await Promise.all([store(p+'.jpg',o.blob,'image/jpeg'),store(p+'-t.jpg',o.thumb,'image/jpeg')]);await rpc('add_photo',{p_id:o.id,p_task:o.task,p_stage:o.stage,p_taken:o.at});
  const old=now1(o.task,o.stage).filter(x=>x.id!==o.id);if(old.length){S.d.photos=S.d.photos.filter(x=>!old.includes(x));sb.storage.from('roofs').remove(old.flatMap(x=>[x.path,small(x)])).then(()=>{},()=>{})}
  const u=url(o);S.urls[p+'.jpg']=S.urls[p+'-t.jpg']={u,until:Infinity};up('photos',{id:o.id,task_id:o.task,stage:o.stage,round:ix.t.get(o.task)?.redo_count??0,path:p+'.jpg',user_id:S.me.id,taken_at:o.at,created_at:o.at})},
 async comment(o){let a=null;if(o.blob){const ty=o.blob.type.split(';')[0];a=`${o.task}/voice-${o.id}.${ty==='audio/mp4'?'m4a':ty==='audio/ogg'?'ogg':'webm'}`;await store(a,o.blob,ty)}await rpc('add_comment',{p_id:o.id,p_task:o.task,p_kind:o.kind,p_body:o.body||null,p_audio:a});up('comments',{id:o.id,task_id:o.task,user_id:S.me.id,kind:o.kind,body:o.body||null,audio:a,created_at:new Date().toISOString()})},
 async submit(o){await rpc('submit_task',{p_task:o.task,p_note:o.note||null});ls.set('note.'+o.task,null)}};
let pumping=false,again=false;
async function pump(){if(!S.me)return;if(pumping){again=true;return}pumping=true;
 try{do{again=false;const stuck=new Set;for(const o of mine().sort((a,b)=>a.n-b.n)){if(!S.out.includes(o))continue;if(o.err||stuck.has(o.task)){stuck.add(o.task);continue}
  o.busy=true;render();try{await SEND[o.type](o);await drop(o);if(o.type==='start'||o.type==='submit')await load('tasks','comments','buildings');else index();o.busy=false;render()}
  catch(e){o.busy=false;console.warn(o.type,e?.message||e);if(permanent(e)&&o.type==='start'&&mine(o.task).length===1){await drop(o);if(S.open===o.task)S.open=null;toast(say(e));refresh()}else if(permanent(e)){o.err=ekey(e);await putOut({...o,busy:false}).catch(()=>{});stuck.add(o.task);render()}else{render();return}}}}while(again)}finally{pumping=false}}
const blobs=new Map,url=o=>{if(!blobs.has(o.id))blobs.set(o.id,URL.createObjectURL(o.thumb||o.blob));return blobs.get(o.id)};

/* ---------- الصور ---------- */
async function sign(){const need=[...new Set([...document.querySelectorAll('[data-p]')].map(i=>i.dataset.p))].filter(p=>!(S.urls[p]?.until>Date.now()));
 for(let i=0;i<need.length;i+=200){const{data}=await sb.storage.from('roofs').createSignedUrls(need.slice(i,i+200),7200);data?.forEach(d=>{if(d.signedUrl)S.urls[d.path]={u:d.signedUrl,until:Date.now()+6e6}})}
 document.querySelectorAll('[data-p]').forEach(i=>{const u=S.urls[i.dataset.p]?.u;if(u&&i.getAttribute('src')!==u)i.setAttribute('src',u)})}
const src=p=>S.urls[p]?.until>Date.now()?` src="${esc(S.urls[p].u)}"`:'',small=p=>p.path.replace(/\.jpg$/,'-t.jpg');
const img=(path,alt)=>`<img loading="lazy" alt="${esc(alt)}" data-p="${esc(path)}"${src(path)}>`;
const pic=p=>p?`<button type="button" class="pic" data-do="zoom" data-id="${p.id}" aria-label="${t(p.stage)}">${img(small(p),t(p.stage))}<span>${time(p.taken_at)}</span></button>`:'<div class="pic"></div>';
async function shrink(f){let b,w,h;const u=URL.createObjectURL(f);try{b=new Image;await new Promise((r,x)=>{b.onload=r;b.onerror=()=>x(Error('img'));b.src=u});w=b.naturalWidth;h=b.naturalHeight;if(!w)throw Error('img')}catch{b=await createImageBitmap(f,{imageOrientation:'from-image'});w=b.width;h=b.height}
 const make=(max,q)=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise((r,x)=>c.toBlob(o=>o?r(o):x(Error('badPhoto')),'image/jpeg',q))};
 const r=[await make(1440,.72),await make(480,.62)];b.close?.();URL.revokeObjectURL(u);return r}

/* ---------- الرسم ---------- */
let tt;const toast=s=>{$('toast').textContent=s;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',5000)};
const AR={bad_username:'اسم المستخدم: رقم جوال، أو 3 أحرف إنجليزية على الأقل دون مسافات.',bad_name:'اكتب الاسم كاملًا.',weak_password:'الرمز 6 خانات على الأقل لقائد الفرقة، و8 لغيره.',username_taken:'اسم المستخدم مستخدم من قبل.',bad_code:'رمز الإعداد غير صحيح أو استُخدم من قبل.',need_team:'اختر الفرقة.',need_password:'هذا الدور يرى كل الصور، فاكتب له كلمة مرور جديدة من 8 خانات.',self:'لا يمكنك إيقاف حسابك أو تغيير دورك.',need_reason:'اكتب سبب الطلب ليعرفه قائد الفرقة.',changed:'تغيّرت حالة المهمة. راجع الشاشة.',target_busy:'على هذا الرقم عمل مسجل، فلا يمكن حذفه أو الربط به.',not_in_list:'هذا الرقم غير موجود في القائمة الرسمية.',bad_file:'تعذّرت قراءة الملف. استخدم Excel بصيغة xlsx أو ملف CSV.',no_rows:'لم أجد أرقامًا في الملف. تأكد من وجود عمود للرقم.'};
const ekey=e=>{const m=String(e?.message||e||'');for(const k of['other_team','already_done','closed','need_photos','need_new_photo','too_many','badPhoto','pendingOut','full'])if(m===k)return k;for(const k in AR)if(m===k)return k;return m==='not_allowed'||/row-level/.test(m)?'not_allowed':'net'};
const say=e=>{const k=ekey(e);return!field()&&AR[k]||t('e_'+k)};
const opt={onBeforeElUpdated(a,b){if(a.isEqualNode(b))return false;if(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id&&!a.dataset.ctl){if(a.type==='checkbox')b.checked=a.checked;else if(a.type!=='file')b.value=a.value;if(a===document.activeElement&&a.type!=='file')return false}if(a.tagName==='DETAILS')b.open=a.open;return true}};
const put=(el,h)=>{if(el._h===h)return;el._h=h;const n=el.cloneNode(false);n.innerHTML=h;morphdom(el,n,opt)};
const clear=(...i)=>i.forEach(x=>{if($(x))$(x).value=''});let was='';
function render(){const bn=S.lang==='bn'&&(!S.me||field());document.documentElement.lang=bn?'bn':'ar';document.documentElement.dir=bn?'ltr':'rtl';
 if(S.me&&S.open){if(ix.t.has(S.open))seen(S.open);else S.open=null}
 put($('app'),!S.me?login():field()?fieldView():bossView());
 put($('layer'),!S.me?'':S.zoom?zoomView():S.news?newsView():!field()&&S.open?taskDialog():'');document.body.style.overflow=$('layer').firstChild?'hidden':'';
 const k=S.open+'/'+(S.open?talk(S.open).length+mine(S.open).length:0);if(k!==was){was=k;document.querySelectorAll('.msgs').forEach(m=>m.scrollTop=m.scrollHeight)}
 sign().catch(()=>{})}
const login=()=>`<div class="login"><form class="card" data-form="${S.setup?'setup':'login'}"><div class="row"><h1 class="grow">${S.lang==='bn'&&!S.setup?'ছাদ পরিষ্কার':'تنظيف أسطح الإسكان'}</h1><button type="button" class="alt" data-do="lang">${ic('lang')}${S.lang==='bn'?'العربية':'বাংলা'}</button></div>
${S.setup?`<p class="mut">إنشاء حساب المدير الأول، ويلزم رمز الإعداد.</p><label>رمز الإعداد<input id="code" dir="ltr" autocomplete="off" required></label><label>الاسم الكامل<input id="fn" required></label>`:''}
<label>${S.lang==='bn'?'মোবাইল বা ইউজারনেম':'رقم الجوال أو اسم المستخدم'}<input id="un" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" required></label>
<label>${S.lang==='bn'?'কোড বা পাসওয়ার্ড':'الرمز أو كلمة المرور'}<span class="eye"><input id="pw" type="${S.eye?'text':'password'}" dir="ltr" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="${S.setup?'new-password':'current-password'}" required><button type="button" class="alt" data-do="eye">${S.lang==='bn'?(S.eye?'লুকান':'দেখান'):S.eye?'إخفاء':'إظهار'}</button></span></label>
${S.err?`<p class="err" role="alert">${esc(S.err)}</p>`:''}<button class="wide">${S.setup?'إنشاء الحساب':S.lang==='bn'?'লগ ইন':'دخول'}</button>
${S.lang==='bn'?'':`<button type="button" class="link" data-do="setup">${S.setup?'لدي حساب':'إعداد التطبيق لأول مرة'}</button>`}</form></div>`;
const zoomView=()=>{const p=S.d.photos.find(x=>x.id===S.zoom),o=!p&&S.out.find(x=>x.id===S.zoom);if(!p&&!o)return'';const x=ix.t.get(p?p.task_id:o.task),can=field()&&x&&(o?!o.busy:['doing','redo'].includes(state(x))&&p.round===x.redo_count);
 return`<div class="zoom">${p?img(p.path,t(p.stage)):`<img alt="" src="${url(o)}">`}<p>${x?esc(title(x)):''}، ${t(p?p.stage:o.stage)}، ${when(p?p.taken_at:o.at)}${p&&!field()?'، '+esc(name(p.user_id)):''}${o?.err?'<br>'+esc(say(o.err)):''}</p><div class="row"><button data-do="unzoom">${it('back')}</button>${o?.err?`<button class="sun" data-do="retry" data-id="${o.id}">${ic('redo')}${t('retry')}</button>`:''}${can?`<button class="bad" data-do="del" data-id="${S.zoom}">${ic('trash')}${t('del')}</button>`:''}</div></div>`};
const newsView=()=>{const n=newsList();return`<div class="dlg" role="dialog" aria-modal="true"><div class="row"><h2 class="grow">${t('news')}</h2><button class="alt" data-do="news">${it('back')}</button></div>${n.slice(0,40).map(([x,u])=>`<button class="item" data-do="open" data-id="${x.id}"><span><b>${esc(title(x))}</b>، <span class="mut">${when(u.at(-1).created_at)}</span><br><span dir="auto">${esc(name(u.at(-1).user_id))}: ${esc(said(u.at(-1)))}</span></span><span class="dot">${u.length}</span></button>`).join('')||`<p>${t('noNews')}</p>`}</div>`};
const bell=()=>{if(is('authority'))return'';const n=newsList().length;return`<button data-do="news" aria-label="${t('news')} ${n}">${ic('bell')}${n?`<span class="dot">${n}</span>`:''}</button>`};
const tag=s=>`<span class="tag ${s}">${t(s)}</span>`;
function chat(id){const o=mine(id).filter(x=>x.type==='comment');return`<section class="card"><h3 class="ich">${it('chat')}</h3><div class="msgs">${talk(id).map(c=>`<div class="msg ${c.user_id===S.me.id?'me':''} ${c.kind}" dir="auto">${c.kind==='comment'?'':`<b>${t('k_'+c.kind)}</b> `}${esc(body(c))}${c.audio?`<audio controls preload="none" data-p="${esc(c.audio)}"${src(c.audio)}></audio>`:''}<small>${esc(name(c.user_id))}، ${when(c.created_at)}</small></div>`).join('')}${o.map(x=>`<div class="msg me" dir="auto">${esc(body(x))||t('voice')}<small>${x.err?esc(say(x.err)):t('waiting')}</small></div>`).join('')}</div>
${field()?`<p class="mut">${t('problem')}</p><div class="chips">${PROBLEMS.map(k=>`<button type="button" class="alt" data-do="problem" data-id="${k}">${it(k)}</button>`).join('')}</div>`:''}
${is('authority')?'':`<form class="row" data-form="msg"><input class="grow" id="msg" maxlength="1000" placeholder="${t('write')}" aria-label="${t('write')}" required><button>${it('send')}</button><button type="button" class="${S.rec?'bad':'alt'}" data-do="voice">${S.rec?it('stop'):ic('mic')+t('voice')}</button></form>`}</section>`}
