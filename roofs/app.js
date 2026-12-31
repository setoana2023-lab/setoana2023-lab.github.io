'use strict';
const URL_='https://gqaukxvgfzqmghtrwuqk.supabase.co',KEY='sb_publishable_kNFXSAjZYwzj4JPtYYYJoQ_3h8JQ0G7';
const sb=supabase.createClient(URL_,KEY);
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ls={get(k){try{return localStorage.getItem('roofs.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('roofs.'+k,v)}catch{}}};
const STAGES=['before','during','after'],TZ='Asia/Riyadh';
const S={me:null,view:'home',tab:'live',job:null,kind:'villa',lang:LANGS[ls.get('lang')]?ls.get('lang'):'ar',filter:'all',rep:'day',date:'',shots:true,up:[],b:[],j:[],p:[],m:[],u:[],urls:{},err:'',setup:false,live:false,zoom:null};
const t=k=>(TXT[k]||[k])[S.me?.role==='supervisor'?0:Object.keys(LANGS).indexOf(S.lang)];
const fmt=(d,o)=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:TZ,...o}).format(new Date(d));
const time=d=>d?fmt(d,{hour:'numeric',minute:'2-digit'}):'—',when=d=>d?fmt(d,{day:'numeric',month:'short'})+'، '+time(d):'—',day=d=>fmt(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const iso=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:TZ}).format(new Date(d)); // YYYY-MM-DD بتوقيت الرياض
const at=s=>new Date(s+'T00:00:00+03:00');
const by=(a,id)=>a.find(x=>x.id===id),name=id=>by(S.u,id)?.full_name||'—';
const bName=j=>{const b=by(S.b,j.building_id);return b?t(b.kind)+' '+b.number:'—'};
const st=j=>j.status==='done'&&j.approved?'approved':j.status;
const tag=s=>`<span class="tag ${s}">${t({open:'sOpen',returned:'sReturned',done:'sDone',approved:'sApproved'}[s])}</span>`;
const pics=(j,s)=>S.p.filter(p=>p.job_id===j&&p.stage===s);
const ERR={bad_username:'اسم المستخدم: 3 أحرف إنجليزية أو أرقام على الأقل دون مسافات.',bad_name:'اكتب الاسم كاملًا.',weak_password:'كلمة المرور 8 خانات على الأقل.',username_taken:'اسم المستخدم مستخدم من قبل.',bad_code:'رمز الإعداد غير صحيح أو استُخدم من قبل.',not_allowed:'ليست لديك صلاحية.',need_note:'اكتب سبب الإعادة ليعرفه العامل.',bad_range:'تحقق من الأرقام (من ثم إلى، وبحد أقصى 1000).',not_done:'تغيّرت حالة هذا العمل. راجع الشاشة.'};
const say=e=>{const k=String(e?.message||e||'');if(k.includes('busy'))return S.me?.role==='supervisor'?'بدأ عمل جديد على هذا السطح، فلا يمكن إعادة العمل القديم.':t('busy');if(k.includes('need_photos'))return t('needAll');for(const x in ERR)if(k.includes(x))return ERR[x];return t('net')};
let tt;const toast=s=>{$('toast').textContent=s;clearTimeout(tt);tt=setTimeout(()=>$('toast').textContent='',4500)};

/* ---------- البيانات ---------- */
async function all(table,order){const out=[];for(let i=0;;i+=1000){const{data,error}=await sb.from(table).select('*').order(order).order('id').range(i,i+999);if(error)throw error;out.push(...data);if(data.length<1000)return out}}
const SRC={buildings:['b','created_at'],jobs:['j','created_at'],photos:['p','taken_at'],messages:['m','created_at'],profiles:['u','created_at']};
async function load(...ts){await Promise.all((ts.length?ts:Object.keys(SRC)).map(async x=>{S[SRC[x][0]]=await all(x,SRC[x][1])}))}
const dirty=new Set;let dt;
function touch(x){dirty.add(x);clearTimeout(dt);dt=setTimeout(async()=>{const a=[...dirty];dirty.clear();try{await load(...a);render()}catch{}},250)}
let ch;function listen(){ch=sb.channel('live');for(const x of['jobs','photos','messages','buildings'])ch.on('postgres_changes',{event:'*',schema:'public',table:x},()=>{touch(x);if(x==='jobs')touch('buildings')});
ch.subscribe(s=>{const on=s==='SUBSCRIBED';if(on&&!S.live)Object.keys(SRC).forEach(touch);S.live=on;if(S.me)render()})}
setInterval(()=>{if(S.me&&!document.hidden)Object.keys(SRC).forEach(touch)},60000);
document.addEventListener('visibilitychange',()=>{if(S.me&&!document.hidden)Object.keys(SRC).forEach(touch)});
async function sign(){const need=[...new Set([...document.querySelectorAll('img[data-p]')].map(i=>i.dataset.p))].filter(p=>!(S.urls[p]?.until>Date.now()));
 if(need.length){const{data}=await sb.storage.from('roofs').createSignedUrls(need,7200);data?.forEach(d=>{if(d.signedUrl)S.urls[d.path]={u:d.signedUrl,until:Date.now()+6e6}})}
 document.querySelectorAll('img[data-p]').forEach(i=>{const u=S.urls[i.dataset.p]?.u;if(u&&i.getAttribute('src')!==u)i.src=u})}
const img=p=>{const u=S.urls[p.path]?.until>Date.now()?` src="${esc(S.urls[p.path].u)}"`:'';return`<img alt="${t(p.stage)}" data-p="${esc(p.path)}"${u}>`};
const pic=p=>p?`<button class="pic" data-do="zoom" data-id="${p.id}" aria-label="${t(p.stage)}">${img(p)}<span>${time(p.taken_at)}</span></button>`:'<div class="pic"></div>';

/* ---------- الرسم: يحافظ على ما يكتبه المستخدم ---------- */
function put(el,html){if(el._h===html)return;const f=document.activeElement?.id,keep={};el.querySelectorAll('input[id]:not([type=file]),textarea[id],select[id]').forEach(i=>{if(!i.dataset.ctl)keep[i.id]=[i.value,i.selectionStart]});
 const box=el.querySelector('.msgs'),low=!box||box.scrollTop+box.clientHeight>=box.scrollHeight-30,pos=box?.scrollTop;
 el.innerHTML=html;el._h=html;for(const k in keep){const i=$(k);if(i){i.value=keep[k][0];if(f===k){i.focus();try{i.setSelectionRange(keep[k][1],keep[k][1])}catch{}}}}
 if(f&&!keep[f])$(f)?.focus();const nb=el.querySelector('.msgs');if(nb)nb.scrollTop=low?nb.scrollHeight:pos}
const clear=(...i)=>i.forEach(x=>{if($(x))$(x).value=''});
function render(){const ar=!S.me||S.me.role==='supervisor'?'ar':S.lang;document.documentElement.lang=ar;document.documentElement.dir=ar==='ar'||ar==='ur'?'rtl':'ltr';
 put($('app'),!S.me?login():S.me.role==='worker'?worker():boss());
 put($('layer'),S.zoom?zoom():S.me?.role==='supervisor'&&S.job?dialog():'');document.body.style.overflow=$('layer').innerHTML?'hidden':'';if(S.me&&S.job)seen(S.job);sign().catch(()=>{})}

const login=()=>`<div class="login"><form class="card" data-form="${S.setup?'setup':'login'}"><h1>تنظيف أسطح الإسكان</h1>
<p class="mut">${S.setup?'إنشاء حساب المشرف الأول، ويلزم رمز الإعداد.':'اسم المستخدم وكلمة المرور من الجهة الإشرافية.'}</p>
${S.setup?`<label>رمز الإعداد<input id="code" dir="ltr" autocomplete="off" required></label><label>الاسم الكامل<input id="fn" required></label>`:''}
<label>اسم المستخدم / Username<input id="un" dir="ltr" autocapitalize="none" autocomplete="username" required></label>
<label>كلمة المرور / Password<input id="pw" type="password" dir="ltr" autocomplete="${S.setup?'new-password':'current-password'}" required></label>
${S.err?`<p class="err" role="alert">${esc(S.err)}</p>`:''}<button class="wide">${S.setup?'إنشاء الحساب':'دخول / Log in'}</button>
<button type="button" class="alt" data-do="setup">${S.setup?'لدي حساب':'إعداد التطبيق لأول مرة'}</button></form></div>`;

const unread=j=>{const l=ls.get('seen.'+j)||'';return S.m.filter(m=>m.job_id===j&&m.sender_id!==S.me.id&&m.created_at>l).length};
function seen(j){const l=S.m.filter(m=>m.job_id===j).at(-1);if(l)ls.set('seen.'+j,l.created_at)}
const chat=j=>`<div class="card"><h3>${S.me.role==='worker'?t('chat'):'التواصل مع العامل'}</h3><div class="msgs">${S.m.filter(m=>m.job_id===j).map(m=>`<div class="msg ${m.sender_id===S.me.id?'me':''}" dir="auto">${esc(m.body)}<small>${esc(name(m.sender_id))}، ${when(m.created_at)}</small></div>`).join('')}</div>
<form class="row" data-form="msg"><input class="grow" style="width:auto" id="msg" maxlength="1000" placeholder="${t('write')}" aria-label="${t('write')}" required><button>${t('send')}</button></form></div>`;

/* ---------- العامل ---------- */
const jobRow=j=>`<button class="item" data-do="job" data-id="${j.id}"><span><b>${esc(bName(j))}</b><br><span class="mut">${when(j.finished_at||j.started_at)}</span></span><span class="row">${unread(j.id)?`<span class="dot">${unread(j.id)}</span>`:''}${tag(st(j))}</span></button>`;
function worker(){const j=S.job&&by(S.j,S.job),head=`<header class="top"><h1>${j?esc(bName(j)):esc(S.me.full_name)}</h1>${j?`<button data-do="close">${t('back')}</button>`:`<select id="lang" data-ctl="lang" aria-label="Language">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}" ${k===S.lang?'selected':''}>${v}</option>`).join('')}</select><button data-do="logout">${t('logout')}</button>`}</header>`;
 if(j)return head+`<main class="narrow">${wJob(j)}</main>`;
 const mine=S.j.filter(x=>x.worker_id===S.me.id).reverse(),o=mine.filter(x=>x.status!=='done'),d=mine.filter(x=>x.status==='done');
 return head+`<main class="narrow"><form class="card" data-form="start"><h2>${t('newJob')}</h2><div class="seg">${['villa','building'].map(k=>`<button type="button" class="${S.kind===k?'':'alt'}" aria-pressed="${S.kind===k}" data-do="kind" data-id="${k}">${t(k)}</button>`).join('')}</div>
<input id="num" class="big" inputmode="numeric" maxlength="20" autocomplete="off" placeholder="${t('number')}" aria-label="${t('number')}" required><button class="wide">${t('start')}</button></form>
<h2>${t('open')}</h2>${o.map(jobRow).join('')||`<p class="mut">${t('none')}</p>`}${d.length?`<h2>${t('doneList')} (${d.length})</h2>${d.slice(0,30).map(jobRow).join('')}`:''}</main>`}
function wJob(j){const edit=j.status!=='done',has=s=>pics(j.id,s).length>0;
 return(j.status==='returned'?`<p class="note">${t('returned')}</p>`:'')+(edit?'':`<p>${tag(st(j))}</p>`)+STAGES.map((s,i)=>{const ok=!i||has(STAGES[i-1]),ups=S.up.filter(u=>u.job===j.id&&u.stage===s);
 return`<section class="card"><h2>${t(s)}</h2>${has(s)||ups.length?`<div class="pics">${pics(j.id,s).map(pic).join('')}${ups.map(u=>`<button class="pic" data-do="retry" data-id="${u.id}"><img alt="" src="${u.url}"><span>${t(u.fail?'retry':'uploading')}</span></button>`).join('')}</div>`:''}
${edit?`<label class="cam ${ok?'':'off'}">${t('photo')}<input type="file" accept="image/*" capture="environment" id="f-${s}" data-stage="${s}" aria-label="${t('photo')}: ${t(s)}" ${ok?'':'disabled'}></label>`:''}</section>`}).join('')+
 (edit?`<div class="card">${STAGES.every(has)?'':`<p class="mut">${t('needAll')}</p>`}<button class="wide sun" data-do="finish" ${STAGES.every(has)&&!S.up.some(u=>u.job===j.id)?'':'disabled'}>${t('finish')}</button></div>`:'')+chat(j.id)}
const zoom=()=>{const p=by(S.p,S.zoom);if(!p)return'';const j=by(S.j,p.job_id),del=S.me.role==='worker'&&j?.status!=='done';return`<div class="zoom">${img(p)}<p>${j?esc(bName(j)):''}، ${t(p.stage)}، ${when(p.taken_at)}</p><div class="row"><button data-do="unzoom">${t('back')}</button>${del?`<button class="bad" data-do="del" data-id="${p.id}">${t('del')}</button>`:''}</div></div>`};
async function shrink(f){let b;try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{const i=new Image;i.src=URL.createObjectURL(f);await i.decode();b=i;b.w=i.naturalWidth;b.h=i.naturalHeight}
 const w=b.w||b.width,h=b.h||b.height,k=Math.min(1,1280/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
 return new Promise((r,x)=>c.toBlob(o=>o?r(o):x(Error('blob')),'image/jpeg',.72))}
async function send(u){u.fail=false;render();try{const path=`${u.job}/${u.stage}-${u.id}.jpg`;const{error}=await sb.storage.from('roofs').upload(path,u.blob,{contentType:'image/jpeg'});
 if(error&&!/exist|duplicate/i.test(error.message))throw error;
 const r=await sb.from('photos').insert({id:u.id,job_id:u.job,stage:u.stage,path});if(r.error&&r.error.code!=='23505')throw r.error;
 await load('photos','jobs');S.up=S.up.filter(x=>x!==u);URL.revokeObjectURL(u.url)}catch(e){console.error(e);if(!by(S.p,u.id))u.fail=true;else S.up=S.up.filter(x=>x!==u)}render()}
addEventListener('beforeunload',e=>{if(S.up.length)e.preventDefault()});

/* ---------- الجهة الإشرافية ---------- */
const TABS={live:'المتابعة',rep:'التقارير',places:'الفلل والعمارات',users:'المستخدمون'};
const latest=()=>{const m={};for(const j of S.j)m[j.building_id]=j;return m};
const sortB=(a,b)=>(a.kind<b.kind?1:a.kind>b.kind?-1:0)||a.number.localeCompare(b.number,'en',{numeric:true});
function boss(){return`<header class="top"><h1>تنظيف أسطح الإسكان<small>${esc(S.me.full_name)}، ${S.live?'متصل، التحديث لحظي':'جارٍ إعادة الاتصال، التحديث كل دقيقة'}</small></h1><button data-do="logout">خروج</button></header>
<nav>${Object.entries(TABS).map(([k,v])=>`<button data-do="tab" data-id="${k}" ${S.tab===k?'aria-current="page"':''}>${v}</button>`).join('')}</nav><main>${{live,rep:report,places,users}[S.tab]()}</main>`}
function live(){const L=latest(),B=[...S.b].sort(sortB),state=b=>L[b.id]?st(L[b.id]):'none',n=(...s)=>B.filter(b=>s.includes(state(b))).length,today=S.j.filter(j=>j.finished_at&&iso(j.finished_at)===iso()).length;
 if(!B.length)return`<div class="card"><h2>لم تُسجّل أي فيلا أو عمارة بعد</h2><p>أضف حسابات العمال من «المستخدمون»، وأدخل أرقام الفلل والعمارات من «الفلل والعمارات» لتظهر نسبة الإنجاز والمتبقي. ويمكن للعامل أيضًا أن يكتب الرقم بنفسه عند البدء.</p></div>`;
 const bar=k=>{const a=B.filter(b=>b.kind===k);if(!a.length)return'';const d=a.filter(b=>['done','approved'].includes(state(b))).length,o=a.filter(b=>['open','returned'].includes(state(b))).length;return`<div><div class="row" style="justify-content:space-between"><b>${k==='villa'?'الفلل':'العمارات'}</b><span>${d} من ${a.length} منتهية</span></div><div class="bar"><i style="width:${d/a.length*100}%"></i><i style="width:${o/a.length*100}%"></i></div></div>`};
 const F={all:'الكل',none:'لم يبدأ',open:'جارٍ',returned:'مُعاد',done:'بانتظار المراجعة',approved:'معتمد'};
 const roofs=k=>{const a=B.filter(b=>b.kind===k&&(S.filter==='all'||state(b)===S.filter));return a.length?`<h3>${k==='villa'?'الفلل':'العمارات'}</h3><div class="map">${a.map(b=>`<button class="roof ${state(b)}" ${L[b.id]?`data-do="job" data-id="${L[b.id].id}"`:'disabled'} aria-label="${t(k)} ${esc(b.number)}، ${F[state(b)]}">${esc(b.number)}</button>`).join('')}</div>`:''};
 const act=j=>[j.finished_at,j.reviewed_at,j.during_at,j.started_at].filter(Boolean).sort().at(-1),feed=[...S.j].sort((a,b)=>act(b)<act(a)?-1:1),msgs=S.j.filter(j=>unread(j.id));
 return`<section class="kpis"><div><b>${n('done','approved')}</b>منتهية من ${B.length}</div><div><b>${today}</b>أُنهيت اليوم</div><div><b>${n('open','returned')}</b>جارية الآن</div><div class="${n('done')?'hot':''}"><b>${n('done')}</b>بانتظار مراجعتك</div><div><b>${n('none')}</b>لم تبدأ</div></section>
${msgs.length?`<section class="card"><h2>رسائل جديدة من العمال</h2>${msgs.map(jobRow).join('')}</section>`:''}
<div class="two"><section class="card"><h2>حالة الأسطح</h2>${bar('villa')}${bar('building')}<div class="key">${Object.entries(F).map(([k,v])=>`<button class="${S.filter===k?'':'alt'}" aria-pressed="${S.filter===k}" data-do="filter" data-id="${k}">${v} ${k==='all'?B.length:n(k)}</button>`).join('')}</div>${roofs('villa')+roofs('building')||'<p class="mut">لا يوجد شيء بهذه الحالة.</p>'}</section>
<section class="card"><h2>آخر الأعمال</h2>${feed.slice(0,6).map(j=>`<div><div class="row" style="justify-content:space-between"><b>${esc(bName(j))}</b>${tag(st(j))}</div><p class="mut">${esc(name(j.worker_id))}، ${when(act(j))}</p><div class="ba">${pic(pics(j.id,'before')[0])}${pic(pics(j.id,'after').at(-1)||pics(j.id,'during').at(-1))}</div><button class="alt" style="margin-top:6px" data-do="job" data-id="${j.id}">التفاصيل</button></div>`).join('')||'<p class="mut">لم يبدأ أي عمل بعد.</p>'}</section></div>`}
function dialog(){const j=by(S.j,S.job);if(!j)return'';return`<div class="dlg" role="dialog" aria-modal="true" aria-label="${esc(bName(j))}"><div class="row"><h2 class="grow">${esc(bName(j))}</h2>${tag(st(j))}<button class="alt" data-do="close">إغلاق</button></div>
<p class="mut">العامل: ${esc(name(j.worker_id))}. بدأ ${when(j.started_at)}. انتهى ${when(j.finished_at)}.${j.return_count?` أُعيد ${j.return_count} مرة.`:''}${j.approved?` اعتمده ${esc(name(j.reviewed_by))}.`:''}</p>
${STAGES.map(s=>`<section class="card"><h3>${t(s)}</h3>${pics(j.id,s).length?`<div class="pics">${pics(j.id,s).map(pic).join('')}</div>`:'<p class="mut">لا توجد صور بعد.</p>'}</section>`).join('')}
${j.status==='done'?`<form class="card" data-form="return"><h3>المراجعة</h3><div class="row">${j.approved?'':`<button type="button" class="grow" data-do="approve">اعتماد العمل</button>`}</div><label>سبب الإعادة<input id="why" maxlength="1000"></label><button class="alt">إعادة العمل للتصحيح</button></form>`:''}${chat(j.id)}</div>`}

function range(){const d=S.date||iso(),a=at(d),D=864e5;if(S.rep==='day')return[a,new Date(+a+D)];if(S.rep==='week'){const s=new Date(+a-new Date(d+'T00:00Z').getUTCDay()*D);return[s,new Date(+s+7*D)]}return[new Date(S.j[0]?.started_at||Date.now()),new Date]}
function repRows(){const[a,z]=range();return S.j.filter(j=>j.status==='done'&&new Date(j.finished_at)>=a&&(S.rep==='final'||new Date(j.finished_at)<z)).sort((x,y)=>x.finished_at<y.finished_at?-1:1)}
const mins=j=>Math.max(0,Math.round((new Date(j.finished_at)-new Date(j.started_at))/6e4)),dur=m=>m<60?m+' د':Math.floor(m/60)+' س '+(m%60?m%60+' د':'');
function report(){const[a,z]=range(),R=repRows(),L=latest(),k=x=>new Set(R.filter(j=>by(S.b,j.building_id)?.kind===x).map(j=>j.building_id)).size,W={};R.forEach(j=>(W[j.worker_id]??=[]).push(j));
 const left=S.b.filter(b=>L[b.id]?.status!=='done').sort(sortB),title={day:'التقرير اليومي',week:'التقرير الأسبوعي',final:'التقرير النهائي'}[S.rep],span=S.rep==='day'?day(a):`من ${day(a)} إلى ${day(S.rep==='week'?+z-1:z)}`;
 return`<section class="card noprint"><div class="seg" style="grid-template-columns:repeat(3,1fr)">${[['day','يومي'],['week','أسبوعي'],['final','نهائي']].map(([i,v])=>`<button class="${S.rep===i?'':'alt'}" aria-pressed="${S.rep===i}" data-do="rep" data-id="${i}">${v}</button>`).join('')}</div>
<div class="row end">${S.rep==='final'?'':`<label class="grow">${S.rep==='day'?'اليوم':'أي يوم من الأسبوع'}<input type="date" id="date" data-ctl="date" value="${S.date||iso()}" max="${iso()}"></label>`}<button data-do="shots" class="alt" aria-pressed="${S.shots}">${S.shots?'إخفاء الصور':'إظهار الصور'}</button><button data-do="print">طباعة أو حفظ PDF</button><button class="alt" data-do="csv">تنزيل Excel (CSV)</button></div></section>
<article class="rep"><div><h1>${title} لتنظيف الأسطح</h1><p>إسكان أعضاء هيئة التدريس. ${span}</p></div>
<div class="figs"><div><b>${k('villa')}</b>فيلا منتهية</div><div><b>${k('building')}</b>عمارة منتهية</div><div><b>${R.filter(j=>j.approved).length}</b>معتمدة</div><div><b>${R.filter(j=>!j.approved).length}</b>بانتظار الاعتماد</div>${S.rep==='final'?`<div><b>${left.length}</b>متبقية من ${S.b.length}</div>`:''}</div>
${R.length?`<div class="scroll"><table><thead><tr><th>الموقع</th><th>العامل</th><th>البدء</th><th>الانتهاء</th><th>المدة</th><th>الحالة</th></tr></thead><tbody>${R.map(j=>`<tr><td class="n"><b>${esc(bName(j))}</b></td><td>${esc(name(j.worker_id))}</td><td class="n">${when(j.started_at)}</td><td class="n">${when(j.finished_at)}</td><td class="n">${dur(mins(j))}</td><td class="n">${j.approved?'معتمد':'بانتظار الاعتماد'}</td></tr>`).join('')}</tbody></table></div>
<div><h2>حسب العامل</h2>${Object.entries(W).map(([w,x])=>`<p>${esc(name(w))}: ${x.length} ${x.length>10||x.length<3?'سطح':'أسطح'}</p>`).join('')}</div>`:'<p>لا توجد أعمال منتهية في هذه الفترة.</p>'}
${S.rep==='final'&&left.length?`<div><h2>المتبقي</h2><p>${left.map(b=>esc(t(b.kind)+' '+b.number)+(L[b.id]?' (جارٍ)':'')).join('، ')}</p></div>`:''}
${S.shots&&R.length?`<div><h2>صور قبل وبعد</h2></div><div class="shots">${R.map(j=>`<figure><b>${esc(bName(j))}</b><div class="ba">${pic(pics(j.id,'before')[0])}${pic(pics(j.id,'after').at(-1))}</div></figure>`).join('')}</div>`:''}</article>`}
function csv(){const q=v=>{v=String(v);if(/^[=+\-@\t]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'},R=repRows().map(j=>{const b=by(S.b,j.building_id);return[t(b.kind),b.number,name(j.worker_id),when(j.started_at),when(j.finished_at),mins(j),j.approved?'معتمد':'بانتظار الاعتماد',j.return_count]});
 const s='\ufeff'+[['النوع','الرقم','العامل','البدء','الانتهاء','المدة بالدقائق','الحالة','مرات الإعادة'],...R].map(r=>r.map(q).join(',')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/csv'}));a.download=`roofs-${S.rep}-${S.date||iso()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function places(){const used=new Set(S.j.map(j=>j.building_id)),B=[...S.b].sort(sortB);return`<form class="card" data-form="places"><h2>إضافة أرقام</h2><p class="mut">مثال: فلل من 1 إلى 120. الأرقام المسجلة من قبل لا تتكرر.</p><div class="row end"><label class="grow">النوع<select id="pk"><option value="villa">فلل</option><option value="building">عمارات</option></select></label><label class="grow">من<input id="pf" type="number" min="1" required></label><label class="grow">إلى<input id="pt" type="number" min="1" required></label><button>إضافة</button></div></form>
<section class="card"><h2>المسجل: ${B.filter(b=>b.kind==='villa').length} فيلا، ${B.filter(b=>b.kind==='building').length} عمارة</h2><p class="mut">يمكن حذف الرقم ما دام لم يبدأ عليه عمل.</p><div class="scroll"><table><tbody>${B.map(b=>`<tr><td>${t(b.kind)} ${esc(b.number)}</td><td style="text-align:end">${used.has(b.id)?'<span class="mut">عليه عمل</span>':`<button class="alt" data-do="rmb" data-id="${b.id}" aria-label="حذف ${t(b.kind)} ${esc(b.number)}">حذف</button>`}</td></tr>`).join('')}</tbody></table></div></section>`}
function users(){return`<form class="card" data-form="user"><h2>حساب جديد</h2><div class="row end"><label class="grow">الاسم<input id="nn" required></label><label class="grow">اسم المستخدم (إنجليزي)<input id="nu" dir="ltr" autocapitalize="none" autocomplete="off" required></label><label class="grow">كلمة المرور<input id="np" dir="ltr" autocomplete="off" minlength="8" required></label><label class="grow">الدور<select id="nr"><option value="worker">عامل نظافة</option><option value="supervisor">مشرف</option></select></label><button>إنشاء</button></div></form>
<section class="card"><h2>الحسابات</h2>${S.u.map(u=>`<div class="row" style="border-top:1px solid var(--line);padding-top:10px"><span class="grow"><b>${esc(u.full_name)}</b><br><span class="mut"><bdi>${esc(u.username)}</bdi>، ${u.role==='worker'?'عامل':'مشرف'}${u.active?'':'، موقوف'}</span></span><form class="row" data-form="pass" data-id="${u.id}"><input style="width:170px" id="p-${u.id}" dir="ltr" minlength="8" autocomplete="off" placeholder="كلمة مرور جديدة" aria-label="كلمة مرور جديدة لـ ${esc(u.full_name)}" required><button class="alt">تغيير</button></form>${u.id===S.me.id?'':`<button class="${u.active?'bad':''}" data-do="active" data-id="${u.id}">${u.active?'إيقاف':'تفعيل'}</button>`}</div>`).join('')}</section>`}

/* ---------- الأفعال ---------- */
async function rpc(f,a){const{data,error}=await sb.rpc(f,a);if(error)throw error;return data}
async function acc(b){const{error}=await sb.functions.invoke('accounts',{body:b});if(error){let k='';try{k=(await error.context.json()).error}catch{}throw Error(k||'net')}}
async function enter(){const{data:{user}}=await sb.auth.getUser();if(!user)return false;const{data,error}=await sb.from('profiles').select('*').eq('id',user.id).maybeSingle();if(error)throw error;
 if(!data?.active){await sb.auth.signOut();S.err='هذا الحساب موقوف. راجع الجهة الإشرافية.';return false}S.me=data;S.err='';await load();listen();return true}
async function signin(u,p){const{error}=await sb.auth.signInWithPassword({email:u.trim().toLowerCase()+'@roofs.example.com',password:p});if(error){S.err=/invalid/i.test(error.message)?'اسم المستخدم أو كلمة المرور غير صحيحة.':t('net');return}await enter()}
const DO={
 setup(){S.setup=!S.setup;S.err=''},
 async logout(){if(S.up.length&&!S.up.every(u=>u.fail))return;if(ch)sb.removeChannel(ch);await sb.auth.signOut({scope:'local'});Object.assign(S,{me:null,job:null,zoom:null,tab:'live',up:[],b:[],j:[],p:[],m:[],u:[],urls:{},live:false})},
 kind(i){S.kind=i},job(i){S.job=i;scrollTo(0,0)},close(){S.job=null},zoom(i){S.zoom=i},unzoom(){S.zoom=null},tab(i){S.tab=i},filter(i){S.filter=i},shots(){S.shots=!S.shots},
 rep(i){S.rep=i;S.shots=i==='day'},csv,
 retry(i){const u=S.up.find(x=>x.id===i);if(u?.fail)send(u)},
 async print(){await sign();await Promise.all([...document.querySelectorAll('.rep img[src]')].map(i=>i.decode().catch(()=>{})));print()},
 async del(i){const p=by(S.p,i);const r=await sb.storage.from('roofs').remove([p.path]);if(r.error)throw r.error;const{error}=await sb.from('photos').delete().eq('id',i);if(error)throw error;S.zoom=null;await load('photos')},
 async finish(){await rpc('finish_job',{p_job:S.job});S.job=null;await load('jobs');toast(t('finished'))},
 async approve(){await rpc('review_job',{p_job:S.job,p_ok:true});await load('jobs');toast('تم اعتماد العمل.')},
 async rmb(i){const{error}=await sb.from('buildings').delete().eq('id',i);if(error)throw error;await load('buildings')},
 async active(i){const u=by(S.u,i);await acc({action:'active',id:i,active:!u.active});await load('profiles')}};
const FORM={
 login:()=>signin($('un').value,$('pw').value),
 async setup(){const u=$('un').value,p=$('pw').value;await acc({action:'setup',code:$('code').value,full_name:$('fn').value,username:u,password:p});S.setup=false;await signin(u,p)},
 async start(){const id=await rpc('start_job',{p_kind:S.kind,p_number:$('num').value});clear('num');await load('buildings','jobs');S.job=id;scrollTo(0,0)},
 async msg(){const{error}=await sb.from('messages').insert({job_id:S.job,body:$('msg').value.trim(),sender_id:S.me.id});if(error)throw error;clear('msg');await load('messages')},
 async return(){await rpc('review_job',{p_job:S.job,p_ok:false,p_note:$('why').value});clear('why');await load('jobs','messages');toast('أُعيد العمل إلى العامل مع ملاحظتك.')},
 async places(){const n=await rpc('add_buildings',{p_kind:$('pk').value,p_from:+$('pf').value,p_to:+$('pt').value});clear('pf','pt');await load('buildings');toast('أُضيف '+n+' رقمًا.')},
 async user(){await acc({action:'create',full_name:$('nn').value,username:$('nu').value,password:$('np').value,role:$('nr').value});clear('nn','nu','np');await load('profiles');toast('أُنشئ الحساب. سلّم العامل اسم المستخدم وكلمة المرور.')},
 async pass(f){const i='p-'+f.dataset.id;await acc({action:'password',id:f.dataset.id,password:$(i).value});clear(i);toast('تغيّرت كلمة المرور.')}};
let busy=false;
async function run(f,...a){if(busy)return;busy=true;try{await f(...a)}catch(e){console.error(e);if(S.me)toast(say(e));else S.err=say(e)}finally{busy=false;render()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)run(DO[b.dataset.do],b.dataset.id)});
document.addEventListener('submit',e=>{e.preventDefault();run(FORM[e.target.dataset.form],e.target)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(S.zoom||S.job)){S.zoom?S.zoom=null:S.job=null;render()}});
document.addEventListener('change',async e=>{const x=e.target;if(x.id==='lang'){S.lang=x.value;ls.set('lang',x.value);render()}if(x.id==='date'){S.date=x.value;render()}
 if(x.dataset.stage&&x.files[0]){const f=x.files[0],job=S.job,stage=x.dataset.stage;x.value='';try{const blob=await shrink(f),u={id:crypto.randomUUID(),job,stage,blob,url:URL.createObjectURL(blob)};S.up.push(u);send(u)}catch(err){console.error(err);toast(t('badPhoto'))}}});
(async()=>{try{await enter()}catch(e){S.err=t('net')}render()})();
