'use strict';
/* ---------- الدخول والأفعال ---------- */
async function acc(b){const{error}=await sb.functions.invoke('accounts',{body:b});if(error){let k='';try{k=(await error.context.json()).error}catch{}throw Error(k||'net')}}
const pass=s=>west(s).replace(/^[`*]+|[`*]+$/g,'');
const uname=s=>{s=west(s).toLowerCase().replace(/[\s`*]/g,'').replace(/@.*/,'');if(/^(\+|00)?966\d{9}$/.test(s))s='0'+s.replace(/^(\+|00)?966/,'');return s};
async function names(){if(is('admin')){S.names=Object.fromEntries((await rpc('admin_users')).map(x=>[x.id,x.username]));await space()}}
const space=async()=>{S.used=await rpc('storage_used').catch(()=>S.used)};
const netErr=e=>/fetch|network|load failed|timeout/i.test(e?.message||'')||e?.name==='AuthRetryableFetchError';
async function offlineStart(){const c=await kv.get('state').catch(()=>null);if(c?.me?.role!=='leader')return false;S.me=c.me;S.d=c.d;S.lang=c.me.lang;index();return true}
async function enter(){const{data:{session},error}=await sb.auth.getSession();if(!session){if(error&&netErr(error)&&await offlineStart()){resume();return}return}
 const r=await sb.from('profiles').select(COLS.profiles).eq('id',session.user.id).maybeSingle();
 if(r.error){const c=await kv.get('state').catch(()=>null);if(c?.me?.id===session.user.id&&await offlineStart()){resume();return}throw r.error}
 if(!r.data?.active){await sb.auth.signOut({scope:'local'});await kv.del('state').catch(()=>{});S.err='هذا الحساب موقوف. راجع المدير. / অ্যাকাউন্ট বন্ধ।';return}
 S.me=r.data;S.err='';if(field())S.lang=S.me.lang;await load();await names();resume()}
async function resume(){listen();S.out=(await tx('out','readonly',s=>s.getAll()).catch(()=>[]))||[];S.out.forEach(unpack);S.out.forEach(o=>o.busy=false);route();render();pump()}
async function signin(u,p){const{error}=await sb.auth.signInWithPassword({email:uname(u)+'@roofs.example.com',password:pass(p)});if(error){S.err=/invalid/i.test(error.message)?(S.lang==='bn'?'নাম বা কোড ভুল।':'اسم المستخدم أو كلمة المرور غير صحيح. اضغط «إظهار» وتأكد من المكتوب، فقد يملأ المتصفح كلمة مرور محفوظة لموقع آخر.'):t('e_net');return}S.tab='live';await enter()}
const route=()=>{const m=location.hash.match(/^#task-([0-9a-f-]{36})$/);if(m&&ix.t?.has(m[1])){S.open=m[1];history.replaceState(null,'',location.pathname+location.search)}};
addEventListener('hashchange',()=>{if(S.me){route();render()}});
const setLang=l=>{S.lang=l;ls.set('lang',l);if(field()){S.me.lang=l;cache();sb.rpc('set_lang',{p_lang:l}).then(()=>{},()=>{})}};
async function begin(id){const x=ix.t.get(id);S.open=id;scrollTo(0,0);if(state(x)==='todo')await queue({type:'start',task:id,kind:bOf(x).kind,number:bOf(x).number})}
const DO={
 eye(){S.eye=!S.eye;if($('pw'))$('pw').type=S.eye?'text':'password'},
 lang(){setLang(S.lang==='bn'?'ar':'bn')},setup(){S.setup=!S.setup;S.err=''},
 async logout(){if(mine().length)throw Error('pendingOut');if(ch)sb.removeChannel(ch);await sb.auth.signOut({scope:'local'});await kv.del('state').catch(()=>{});location.reload()},
 kind(i){S.kind=i},open(i){S.news=false;S.open=i;if(field())scrollTo(0,0)},close(){S.open=null},zoom(i){S.zoom=i},unzoom(){S.zoom=null},news(){S.news=!S.news},
 tab(i){S.tab=i;scrollTo(0,0);if(i==='conf')space().then(render)},view(i){S.view=i},more(){S.max+=100},reset(){for(const k in S.f)S.f[k]=''},team(i){S.f.team=S.f.team===i?'':i},
 rep(i){S.rep=i},shots(){S.shots=!S.shots},excel,archive(i){archive(+i)},
 async print(){const all=()=>[...document.querySelectorAll('.rep img[data-p]')],ready=i=>i.complete&&i.naturalWidth;if(all().some(i=>!ready(i)))toast('يجري تجهيز الصور للطباعة…');await sign();await Promise.race([Promise.all(all().map(i=>{i.loading='eager';return ready(i)||!i.getAttribute('src')?0:new Promise(r=>{i.onload=i.onerror=r})})),new Promise(r=>setTimeout(r,90000))]);const miss=all().filter(i=>!ready(i)).length;toast('');print();if(miss)toast(`لم تُحمّل ${miss} صورة في هذه النسخة. راجع الإنترنت ثم أعد الطباعة.`)},
 begin,async retry(i){const o=S.out.find(x=>x.id===i);if(o){delete o.err;await putOut(o);S.zoom=null;pump()}},
 async del(i){const o=S.out.find(x=>x.id===i);if(o){if(o.busy)return;await drop(o);S.zoom=null;return}
  const p=S.d.photos.find(x=>x.id===i);const r=await sb.storage.from('roofs').remove([p.path,small(p)]);if(r.error)throw r.error;await rpc('remove_photo',{p_id:i});S.d.photos=S.d.photos.filter(x=>x.id!==i);index();S.zoom=null},
 draft(){toast(t('draftOk'));S.open=null},
 async release(){const id=S.open,q=mine(id);if(q.some(o=>o.busy))return;const st=q.find(o=>o.type==='start');if(!st)await rpc('release_task',{p_task:id});for(const o of q)await drop(o);S.open=null;toast(t('released'));await load('tasks','buildings').catch(()=>{})},
 async forget(i){for(const o of mine(i))if(!o.busy)await drop(o)},
 async submit(){const id=S.open,note=$('note-'+id)?.value||'';ls.set('note.'+id,note);await queue({type:'submit',task:id,note});S.open=null;toast(t(S.online?'submitted':'submitLater'))},
 async problem(i){await queue({type:'comment',task:S.open,kind:'problem',body:'#'+i})},
 async voice(){if(S.rec){S.rec.stop();return}const task=S.open;let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{toast(t('noMic'));return}
  const r=new MediaRecorder(st,{audioBitsPerSecond:32000}),c=[];r.ondataavailable=e=>e.data.size&&c.push(e.data);r.onstop=()=>{st.getTracks().forEach(x=>x.stop());S.rec=null;const b=new Blob(c,{type:(r.mimeType||'audio/webm').split(';')[0]});if(b.size)run(sendVoice,task,b);else render()};r.start();S.rec=r;setTimeout(()=>{if(r.state==='recording')r.stop()},60000)},
 async approve(){await rpc('review_task',{p_task:S.open,p_action:'approve'});await load('tasks','comments');toast('اعتُمدت المهمة.')},
 async even(){const T=sorted(S.d.tasks.filter(x=>!x.team_id&&x.status==='todo')),g=S.d.teams;let c=0;for(const k of['villa','building']){const a=T.filter(x=>bOf(x).kind===k);for(let i=0;i<g.length;i++){const p=a.slice(Math.round(i*a.length/g.length),Math.round((i+1)*a.length/g.length));if(p.length)c+=await rpc('assign_tasks',{p_ids:p.map(x=>x.id),p_team:g[i].id})}}await load('tasks');toast(`وُزّعت ${c} مهمة على الفرق.`)},
 async doimport(){const r=await rpc('import_buildings',{p_rows:S.imp.rows});S.imp=null;await load('buildings','tasks');toast(`أُضيف ${r.fresh} رقمًا جديدًا، وارتبط ${r.linked} من المُدخل يدويًا.`)},noimport(){S.imp=null},
 async rmb(){const k=$('ak').value,v=west($('an').value),b=S.d.buildings.find(x=>x.kind===k&&x.number===(/^\d+$/.test(v)?String(+v):v.toUpperCase()));if(!b)throw Error('not_in_list');await rpc('delete_building',{p_id:b.id});clear('an');await load('buildings','tasks');toast('حُذف الرقم.')},
 async manual(){const{error}=await sb.from('settings').update({allow_manual:!set().allow_manual}).eq('id',1);if(error)throw error;await load('settings')}};
async function sendVoice(task,blob){if(field())await queue({type:'comment',task,kind:'comment',blob});else{const id=crypto.randomUUID();await SEND.comment({id,task,kind:'comment',blob});index()}}
const FORM={
 login:()=>signin($('un').value,$('pw').value),
 async setup(){const u=$('un').value,p=pass($('pw').value);await acc({action:'setup',code:$('code').value,full_name:$('fn').value,username:uname(u),password:p});S.setup=false;await signin(u,p)},
 async start(){const v=west($('num').value),b=S.d.buildings.find(x=>x.kind===S.kind&&x.number===(/^\d+$/.test(v)?String(+v):v.toUpperCase())),x=b&&S.d.tasks.find(y=>y.building_id===b.id);
  if(x){if(['sent','approved'].includes(state(x)))throw Error('already_done');clear('num');return begin(x.id)}const id=await rpc('start_task',{p_kind:S.kind,p_number:v});clear('num');await load('tasks','buildings','comments');S.open=id;scrollTo(0,0)},
 async msg(){const v=$('msg').value.trim();if(!v)return;if(field())await queue({type:'comment',task:S.open,kind:'comment',body:v});else{await SEND.comment({id:crypto.randomUUID(),task:S.open,kind:'comment',body:v});index()}clear('msg')},
 async redo(f,b){await rpc('review_task',{p_task:S.open,p_action:b||'photo',p_reason:$('why').value});clear('why');await load('tasks','comments');toast('أُعيدت المهمة إلى قائد الفرقة مع السبب.')},
 async one(){const v=$('one-'+S.open).value;if(!v&&ix.t.get(S.open).status!=='todo')return;await rpc('assign_tasks',{p_ids:[S.open],p_team:v?+v:null});await load('tasks');toast('تغيّرت الفرقة.')},
 async range(){const k=$('rk').value,a=+$('ra').value,z=+$('rz').value,ids=S.d.tasks.filter(x=>{const b=bOf(x),m=parseInt(b.number,10);return b.kind===k&&m>=a&&m<=z}).map(x=>x.id);const c=ids.length?await rpc('assign_tasks',{p_ids:ids,p_team:+$('rt').value}):0;await load('tasks');if(c)clear('ra','rz');toast(c?`أُسندت ${c} مهمة.`:'لا توجد مهام قابلة للإسناد في هذا المدى.')},
 async relink(f){const i=f.dataset.id;await rpc('relink_building',{p_from:i,p_kind:$('lk-'+i).value,p_number:$('ln-'+i).value});await load('buildings','tasks');toast('ارتبط الرقم بالقائمة الرسمية.')},
 async add(){const r=await rpc('import_buildings',{p_rows:[{kind:$('ak').value,number:west($('an').value)}]});clear('an');await load('buildings','tasks');toast(r.fresh?'أُضيف الرقم.':'الرقم مسجل من قبل.')},
 async user(){await acc({action:'create',full_name:$('nn').value,username:uname($('nu').value),password:pass($('np').value),role:$('nr').value,team_id:$('nt').value});clear('nn','nu','np');await load('profiles');await names();toast('أُنشئ الحساب.')},
 async edit(f){const i=f.dataset.id;await acc({action:'update',id:i,full_name:$('en-'+i).value,role:$('er-'+i).value,team_id:$('et-'+i).value,password:pass($('ep-'+i).value),active:$('ea-'+i).value==='1'});clear('ep-'+i);await load('profiles');toast('حُفظ التعديل.')},
 async conf(){const{error}=await sb.from('settings').update({start_date:$('cs').value||null,end_date:$('ce').value||null}).eq('id',1);if(error)throw error;await load('settings');toast('حُفظت المدة.')},
 async team(f){const{error}=await sb.from('teams').update({name:$('tn-'+f.dataset.id).value.trim()}).eq('id',+f.dataset.id);if(error)throw error;await load('teams');toast('حُفظ الاسم.')},
 async wipe(){if($('ww').value.trim()!=='مسح'){toast('اكتب كلمة «مسح» للتأكيد.');return}await acc({action:'wipe_demo',password:pass($('wp').value)});location.reload()},
 async pass(){const{error}=await sb.auth.updateUser({password:pass($('mp').value)});if(error)throw error;clear('mp');toast('تغيّرت كلمة المرور.')}};
let busy=false;async function run(f,...a){if(busy||!f)return;busy=true;document.body.classList.add('busy');try{await f(...a)}catch(e){console.warn(e?.message||e);if(S.me)toast(say(e));else S.err=AR[ekey(e)]||say(e)}finally{busy=false;document.body.classList.remove('busy');render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)run(DO[b.dataset.do],b.dataset.id)});
document.addEventListener('submit',e=>{e.preventDefault();run(FORM[e.target.dataset.form],e.target,e.submitter?.value)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.me){if(S.zoom)S.zoom=null;else if(S.news)S.news=false;else if(S.open)S.open=null;else return;render()}});
document.addEventListener('input',e=>{const x=e.target;if(x.dataset.note)ls.set('note.'+x.dataset.note,x.value);if(x.dataset.ctl==='q'){S.f.q=x.value;render()}});
document.addEventListener('change',async e=>{const x=e.target,c=x.dataset.ctl;if(c&&c!=='q'){if(c==='date')S.date=x.value;else S.f[c]=x.value;render()}
 if(x.dataset.import!==undefined&&x.files[0]){const f=x.files[0];x.value='';run(async()=>{S.imp=await readFile(f,$('ik').value)})}
 if(x.dataset.stage&&x.files.length){const f=x.files[0],task=S.open,stage=x.dataset.stage,k=task+stage;if(S.reading===k)return;S.reading=k;delete S.perr[k];render();
  try{const[blob,thumb]=await shrink(f).catch(e=>{logErr('photo '+f.type+' '+f.size,e);throw Error('badPhoto')});for(const o of mine(task).filter(o=>o.type==='photo'&&o.stage===stage&&!o.busy))await drop(o);await queue({type:'photo',task,stage,blob,thumb})}
  catch(err){logErr('pick',err);S.perr[k]=ekey(err)}finally{S.reading=null;x.value='';render()}}});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
render();enter().catch(e=>{console.warn(e?.message||e);S.err=t('e_net')}).finally(render);
