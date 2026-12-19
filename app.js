'use strict'
const $=s=>document.querySelector(s), app=$('#app'),sheet=$('#sheet')
const types={coffee:['Caffeine','#ffb369'],study:['Study','#82b9ff'],exercise:['Exercise','#68dfbd'],game:['Gaming','#bd9aff'],work:['Work','#ff8e9b']}
const ratings={mood:'Mood',energy:'Energy',focus:'Productivity',social:'Social activity',overall:'Overall day'}
const other={sleep:'Sleep',screen:'Screen time',spent:'Money spent',note:'Highlight of the day'}
const keys=Object.keys(types),daily={...other,...ratings},all=[...keys,...Object.keys(daily)]
const metrics={score:'Life Score',...Object.fromEntries(keys.map(k=>[k,types[k][0]])),pay:'Gross earnings',...daily}
delete metrics.note
const names={...metrics,note:other.note}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const pad=n=>String(n).padStart(2,'0'),dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),today=()=>dateKey(new Date()),asDate=d=>new Date(d+'T12:00:00'),add=(d,n)=>{let t=asDate(d);t.setDate(t.getDate()+n);return dateKey(t)},nice=(d,o={month:'short',day:'numeric'})=>asDate(d).toLocaleDateString('en-US',o),long=d=>nice(d,{weekday:'long',month:'long',day:'numeric'}),monthLabel=m=>nice(m+'-01',{month:'long',year:'numeric'}),time=()=>new Date().toTimeString().slice(0,5)
const times=m=>Math.floor(m/60)+'h '+Math.round(m%60)+'m',num=n=>Number(n.toFixed(2)).toLocaleString('en-US'),usd=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'}),sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:null
const fmt=(k,v)=>v==null?'—':k==='coffee'?num(v)+' mg':k==='exercise'?num(v)+' min':keys.includes(k)?times(Math.round(v)):['pay','spent'].includes(k)?usd(v):['sleep','screen'].includes(k)?num(v)+' hr':num(v)+(k in ratings?' / 10':'')
let page='Today',day=today(),month=day.slice(0,7),range='Week',metric='score',recap=month,recapType='Month',toastTimer
const storage='lifestats.local.v1',blank=()=>({version:1,name:'J',wage:0,hide:[],logs:[],checks:{},clock:null})
let db=blank(),damaged=false
function validDate(d,limit=today()){return typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&dateKey(asDate(d))===d&&d>='1900-01-01'&&d<=limit}
function validate(d){
 const number=(n,m)=>Number.isFinite(n)&&n>=0&&n<=m
 if(d?.version!==1||typeof d.name!=='string'||!number(d.wage,99999)||!Array.isArray(d.hide)||!d.hide.every(k=>all.includes(k))||!Array.isArray(d.logs)||!d.checks||Array.isArray(d.checks)||typeof d.checks!=='object'||!(d.clock===null||number(d.clock,Date.now()+86400000)))return false
 for(let x of d.logs)if(!validDate(x.d,add(today(),2))||!keys.includes(x.k)||!number(x.v,x.k==='coffee'?9999:1440)||!x.v||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)||typeof x.name!=='string'||!number(x.rate,99999)||!number(x.w,9999)||!number(x.l,9999)||typeof x.rank!=='string')return false
 return Object.entries(d.checks).every(([d,c])=>validDate(d,add(today(),2))&&c&&typeof c==='object'&&!Array.isArray(c)&&Object.entries(c).every(([k,v])=>Object.hasOwn(daily,k)&&(k==='note'?typeof v==='string':k in ratings?Number.isInteger(v)&&v>=1&&v<=10:number(v,k==='spent'?99999999:24))))
}
try{const cached=localStorage.getItem(storage);if(cached){let parsed=JSON.parse(cached);if(!validate(parsed))throw Error();db=parsed}}catch{damaged=true}
const on=k=>!db.hide.includes(k)
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').className='active';toastTimer=setTimeout(()=>$('#toast').className='',2600)}
function save(msg,next=db){
 try{if(damaged||!validate(next))throw Error();localStorage.setItem(storage,JSON.stringify(next));db=next}
 catch{alert('Could not save. Check browser storage, the date and your entries. Your last saved data is unchanged.');location.reload();return}
 sheet.close();render();toast(msg)
}
let byDate={}
function organize(){byDate={};db.logs.forEach((x,i)=>(byDate[x.d]??=[]).push({...x,i}))}
const logs=d=>byDate[d]||[],dates=()=>[...new Set([...Object.keys(db.checks),...Object.keys(byDate)])].sort()
function value(k,d){
 const c=db.checks[d]||{}
 if(k==='score'){const a=Object.keys(ratings).map(t=>c[t]).filter(Number.isFinite);return a.length?Math.round(avg(a)*10):null}
 if(keys.includes(k)||k==='pay'){const a=logs(d).filter(x=>x.k===(k==='pay'?'work':k));return a.length?sum(a.map(x=>k==='pay'?x.rate*x.v/60:x.v)):null}
 return c[k]??null
}
function streak(best=false){
 let n=0,max=0,last=''
 for(let d of dates()){n=last&&add(last,1)===d?n+1:1;max=Math.max(max,n);last=d}
 return best?max:last>=add(today(),-1)?n:0
}
function go(p){page=p;if(p==='Today')day=today();if(p==='History')month=day.slice(0,7);render();scrollTo(0,0)}
function selectDay(d){if(!validDate(d))return;day=d;month=d.slice(0,7);render()}
function render(){
 organize()
 $('#nav').innerHTML=['Today','Trends','History','Awards','Wrapped'].map(k=>`<button class="${page===k?'on':''}" onclick="go('${k}')">${ico(k)}${k}</button>`).join('')
 $('.gear').innerHTML=ico('gear',22);$('#avatar').textContent=db.name.charAt(0).toUpperCase()||'J'
 app.innerHTML=(damaged?'<p role="alert">Unable to read local data. Saving is paused to protect existing entries. Check browser storage.</p>':'')+({Today:home,History:historyPage,Trends:trends,Awards:awards,Wrapped:wrapped})[page]()
 if(page==='Wrapped'&&$('#recap'))paint()
}
function heading(title,right=''){return `<div class="row head"><h1>${title}</h1>${right}</div>`}
const dateButton=()=>`<label class="date">${ico('History',17)}${long(day)}<input aria-label="Choose date" type="date" min="1900-01-01" max="${today()}" value="${day}" onclick="try{this.showPicker()}catch{}" onchange="selectDay(this.value)"></label>`
function home(){
 let score=value('score',day),list=keys.filter(on),checked=db.checks[day],now=day===today()
 return `<div class="row head"><div class="line"><h1>${now?'Today':nice(day)}</h1>${dateButton()}</div>${now?`<button class="badge" onclick="go('Awards')">${ico('flame',21)}${streak()}-day streak</button>`:'<button class="pill" onclick="go(\'Today\')">Today</button>'}</div>
 <section class="hero"><div class="eyebrow">${ico('moon',18)}Nightly check-in</div>
 <h2>${score!==null?'Life Score <span class="score">'+score+'<span style="font-size:.57em"> / 100</span></span>':checked?'Day logged':'How was your day?'}</h2>
 <p>${score!==null?'Based on your check-in ratings.':checked?'Your check-in is saved.':Object.keys(ratings).some(on)?'Rate your day to see your Life Score.':'Record the details you want to remember.'}</p>
 <button class="primary" onclick="checkIn()">${ico(checked?'pencil':'moon',18)}${checked?'Edit check-in':'Start check-in'}</button></section>
 ${db.clock?`<div class="panel row"><div><h3>On the clock</h3><small id="timer">${elapsed()}</small></div><button class="primary" onclick="clockOut()">Clock out</button></div>`:''}
 <div class="row section"><h2>Quick log</h2><button class="sub" onclick="settings()">${ico('sliders',17)}Customize</button></div>
 <div class="tiles" data-n="${list.length}" style="--count:${list.length}">${list.map(k=>`<button class="tile" style="--t:${types[k][1]}" onclick="logForm('${k}')"><span class="plus">${ico('plus',19)}</span>${art(k)}<b>${names[k]}</b><span class="value">${fmt(k,value(k,day)??0)}</span></button>`).join('')||'<button class="secondary" onclick="settings()">Choose activities</button>'}</div>
 <div class="split">${week()} ${activities()}</div>`
}
function week(){
 const start=add(day,-((asDate(day).getDay()+6)%7)),days=Array.from({length:7},(_,i)=>add(start,i)),vals=days.map(d=>value('score',d)).filter(Number.isFinite)
 return `<section class="panel"><div class="row"><h2>${today()>=start&&today()<=days[6]?'This week':'Week of '+nice(start)}</h2><button class="sub" onclick="go('Trends')">${ico('Trends',16)}Trends</button></div><div class="week">${days.map(d=>{let n=value('score',d);return `<button aria-label="${long(d)}" ${d>today()?'disabled':''} class="${day===d?'sel':''}" onclick="selectDay('${d}')"><div class="ring" style="--n:${n??0}%"><span>${n??'–'}</span></div>${nice(d,{weekday:'short'})}</button>`}).join('')}</div><div class="weekFooter row"><small>Average Life Score</small><b>${vals.length?Math.round(avg(vals)):'—'} / 100</b></div></section>`
}
function activities(){
 const c=db.checks[day],a=logs(day).sort((x,y)=>y.time.localeCompare(x.time)||y.i-x.i)
 return `<section class="panel"><div class="row"><h2>${day===today()?'Today’s activity':nice(day)+' activity'}</h2><button class="sub" onclick="${page==='History'?'openDay()':"go('History')"}">${page==='History'?'Open day':'View history'}</button></div>
 ${a.map(x=>`<button class="entry" onclick="logForm('${x.k}',${x.i})">${art(x.k)}<div>${esc(x.name||names[x.k])}<small>${new Date(day+'T'+x.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}${x.k==='work'?' · '+usd(x.v*x.rate/60):x.k==='game'?((x.w+x.l?' · '+x.w+'W '+x.l+'L':'')+(x.rank?' · '+esc(x.rank):'')):''}</small></div><strong>${fmt(x.k,x.v)}</strong>${ico('pencil',15)}</button>`).join('')}
 ${c?`<button class="entry" onclick="checkIn()">${ico('moon',24)}<div>Nightly check-in<small>${esc(c.note||'Saved')}</small></div>${fmt('score',value('score',day))}${ico('pencil',15)}</button>`:''}
 ${!a.length&&!c?`<div class="empty">${ico('pulse',33)}<h3>No activity yet</h3><small>${page==='History'?'Open this day to add an entry.':'Use Quick log to add your first activity.'}</small></div>`:''}</section>`
}
function openDay(){page='Today';render();scrollTo(0,0)}
function modal(title,body,submit){
 sheet.innerHTML=`<div class="row"><h2 id="sheetTitle">${title}</h2><button class="circle" aria-label="Close" onclick="sheet.close()">${ico('x')}</button></div>`+body
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 if(submit)sheet.querySelector('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
}
function input(k,label,v='',type='number',attrs=''){return `<label>${label}<input name="${k}" type="${type}" value="${esc(v)}" ${type==='number'?'min="0" inputmode="decimal"':''} ${attrs}></label>`}
const when=x=>`<div class="two">${input('d','Date',x?.d||day,'date','required min="1900-01-01" max="'+today()+'"')}${input('time','Time',x?.time||time(),'time','required')}</div>`
const elapsed=()=>times(Math.floor((Date.now()-db.clock)/60000))
function clockOut(){logForm('work',-1,true)}
function clockIn(){if(!db.clock){db.clock=Date.now();save('Clocked in')}}
function removeLog(i){if(confirm('Delete this entry?')){db.logs.splice(i,1);save('Entry deleted')}}
function logForm(k,i=-1,stop=false){
 const edit=i>=0,x=edit?db.logs[i]:stop?{d:dateKey(new Date(db.clock)),time:new Date(db.clock).toTimeString().slice(0,5),v:Math.max(1,Math.round((Date.now()-db.clock)/60000))}:null
 const title=stop?'Clock out':(edit?'Edit ':'Log ')+names[k].toLowerCase()
 const preset=[['Coffee',95],['Espresso',63],['Tea',40],['Energy drink',160]]
 const clock=k==='work'&&!edit&&!stop&&day===today()?`<button type="button" class="secondary" onclick="${db.clock?'clockOut':'clockIn'}()">${ico('clock')}${db.clock?'Clock out · '+elapsed():'Clock in now'}</button><small>Or enter a shift manually</small>`:''
 const prev=[...new Set(['Rocket League','Raft',...db.logs.filter(a=>a.k==='game').map(a=>a.name)])]
 modal(title,`<form>${clock}${when(x)}
 ${k==='coffee'?`<div class="strip">${preset.map(([a,b])=>`<button type="button" class="pill" onclick="this.form.elements.namedItem('name').value='${a}';this.form.v.value=${b}">${a} · ${b} mg</button>`).join('')}</div><small>Presets are estimates. Adjust to match your drink label.</small>${input('name','Drink or brand',x?.name,'text','required maxlength="65" placeholder="e.g. Iced coffee"')}${input('v','Caffeine (mg)',x?.v,'number','required max="9999" step="any"')}`:
 `${k==='game'?input('name','Game',x?.name,'text','required list="games" maxlength="65" placeholder="e.g. Rocket League"')+'<datalist id="games">'+prev.map(s=>'<option value="'+esc(s)+'"></option>').join('')+'</datalist>':''}
 <div class="two">${input('h','Hours',x?Math.floor(x.v/60):'','number','max="24" placeholder="0"')}${input('m','Minutes',x?x.v%60:'','number','max="59" placeholder="0"')}</div>
 ${k==='game'?'<div class="two">'+input('w','Wins (optional)',x?.w,'number','max="9999"')+input('l','Losses (optional)',x?.l,'number','max="9999"')+'</div>'+input('rank','Rank (optional)',x?.rank,'text','maxlength="40" placeholder="e.g. Diamond 2"'):''}
 ${k==='work'?input('rate','Hourly wage ($)',x?.rate??db.wage,'number','step=".01" max="99999" required')+'<small id="pay"></small>':''}`}
 <button class="primary">${stop?'Save shift & clock out':edit?'Save changes':'Save activity'}</button>${edit?`<button type="button" class="danger" onclick="removeLog(${i})">Delete entry</button>`:''}</form>`,f=>{
 const v=k==='coffee'?+f.v:+f.h*60+ +f.m
 if(k!=='coffee'&&(!v||v>1440))return alert('Enter a duration between 1 minute and 24 hours.')
 if(f.name!==undefined&&!f.name.trim())return alert('Enter a name.')
 let record={k,d:f.d,time:f.time,v,name:f.name?.trim()||'',rate:+f.rate||0,w:+f.w||0,l:+f.l||0,rank:f.rank?.trim()||''}
 if(stop)db.clock=null
 if(k==='work'&&!edit)db.wage=record.rate
 if(edit)db.logs[i]=record;else db.logs.push(record)
 day=f.d;month=day.slice(0,7);save(edit?'Changes saved':names[k]+' logged')
 })
 if(k==='work'){const form=sheet.querySelector('form');form.oninput=()=>$('#pay').textContent='Gross earnings · '+usd((+form.h.value+form.m.value/60)*form.rate.value);form.oninput()}
}
function rate(btn,v){const clear=btn.classList.contains('on');if(clear)v='';btn.parentNode.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',!clear&&b===btn);b.setAttribute('aria-pressed',String(!clear&&b===btn))});btn.parentNode.previousElementSibling.value=v}
function removeCheck(){if(confirm('Delete this check-in?')){delete db.checks[day];save('Check-in deleted')}}
function checkIn(){
 const c=db.checks[day]||{}
 modal('Nightly check-in',`<p>${long(day)}</p><form>
 <small>Your Life Score is the average of the ratings you enter, multiplied by 10. Tap a rating again to clear it.</small>
 ${Object.keys(ratings).filter(on).map(k=>`<div class="field">${ratings[k]}<input type="hidden" name="${k}" value="${c[k]||''}"><div class="rating" role="group" aria-label="${ratings[k]}">${Array.from({length:10},(_,i)=>`<button type="button" class="${c[k]===i+1?'on':''}" aria-pressed="${c[k]===i+1}" onclick="rate(this,${i+1})">${i+1}</button>`).join('')}</div></div>`).join('')}
 ${['sleep','screen','spent'].filter(on).map(k=>input(k,other[k]+(k==='spent'?' ($)':k==='sleep'?' last night (hours)':' (hours)'),c[k],'number','step=".01" max="'+(k==='spent'?99999999:24)+'"')).join('')}
 ${on('note')?`<label>Highlight of the day<textarea name="note" rows="2" maxlength="500" placeholder="Something worth remembering…">${esc(c.note)}</textarea></label>`:''}
 <button class="primary">Save check-in</button>${db.checks[day]?'<button type="button" class="danger" onclick="removeCheck()">Delete check-in</button>':''}</form>`,f=>{
 let next={...c}
 for(let [k,v] of Object.entries(f)){if(!v.trim())delete next[k];else next[k]=k==='note'?v.trim():+v}
 if(!Object.keys(next).length)return alert('Choose at least one rating or enter a detail.')
 db.checks[day]=next;save('Check-in saved')
 })
}
function settings(){
 const group=list=>list.map(k=>`<label class="toggle">${names[k]}<input type="checkbox" name="${k}" ${on(k)?'checked':''}></label>`).join('')
 modal('Settings',`<small>LifeStats 1.0 · Customize your dashboard</small><form>
 <div class="two">${input('name','First name',db.name,'text','maxlength="30" required')}${input('wage','Hourly wage ($)',db.wage,'number','step=".01" max="99999" required')}</div>
 <div><h3>Quick log</h3>${group(keys)}</div>
 <div><h3>Nightly check-in</h3>${group(Object.keys(daily))}</div>
 <small>Hidden items stay in history. Existing ratings still count toward past scores.</small>
 <button class="primary">Save settings</button></form>
 <div class="col rule"><h3>Your data</h3><small>Saved only in this browser on this device. Export a backup before switching browsers, changing sites or clearing storage.</small>
 <div class="two"><button class="secondary" onclick="backup()">Export backup</button><button class="secondary" onclick="document.querySelector('#file').click()">Import backup</button></div>
 <input type="file" accept=".json,application/json" id="file" hidden onchange="restore(this)"></div>`,f=>{
 if(!Object.keys(daily).some(k=>f[k]))return alert('Keep at least one nightly check-in item enabled.')
 db.name=f.name.trim()||'J';db.wage=+f.wage;db.hide=all.filter(k=>!f[k]);save('Settings updated')
 })
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)}
function backup(){download(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),'LifeStats-'+today()+'.json')}
async function restore(input){
 const file=input.files[0];if(!file)return
 try{const parsed=JSON.parse(await file.text());if(!validate(parsed))throw Error()
 if(confirm('Replace the data in this browser with '+parsed.logs.length+' activities and '+Object.keys(parsed.checks).length+' check-ins? Export your current backup first if needed.')){damaged=false;save('Backup restored',parsed)}
 }catch{alert('Choose a valid LifeStats JSON backup. No changes were made.')}finally{input.value=''}
}
function moveMonth(n,m){const t=asDate(m+'-01');t.setMonth(t.getMonth()+n);return dateKey(t).slice(0,7)}
function chooser(m,fn,year=false){
 const current=today().slice(0,year?4:7)
 return `<div class="row"><button aria-label="Previous period" class="circle" onclick="${fn}(-1)" ${m<=(year?'1900':'1900-01')?'disabled':''}>${ico('prev')}</button><h3>${year?m:monthLabel(m)}</h3><button aria-label="Next period" class="circle" onclick="${fn}(1)" ${m>=current?'disabled':''}>${ico('next')}</button></div>`
}
function historyMove(n){month=moveMonth(n,month);day=month===today().slice(0,7)?today():month+'-01';render()}
function historyPage(){
 const start=month+'-01',len=asDate(add(moveMonth(1,month)+'-01',-1)).getDate()
 return heading('History',dateButton())+`<div class="split"><section class="panel">${chooser(month,'historyMove')}<div class="calendar">
 ${'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(s=>'<small>'+s+'</small>').join('')}
 ${'<span></span>'.repeat((asDate(start).getDay()+6)%7)}
 ${Array.from({length:len},(_,i)=>{let d=add(start,i),v=value('score',d);return `<button aria-label="${long(d)}" class="${d===day?'sel':''}" ${d>today()?'disabled':''} style="background:${v?'rgba(211,98,87,'+(.15+v*.006)+')':db.checks[d]||logs(d).length?'#50446b':''}" onclick="selectDay('${d}')">${i+1}</button>`}).join('')}</div>
 <small class="row rule">Peach intensity shows Life Score. Purple marks entries without a score.</small></section><div class="col">${activities()}<button class="primary" onclick="openDay()">Log for ${nice(day)}</button></div></div>`
}
function tabs(opts,current,fn){return `<div class="tabs">${opts.map(o=>`<button class="${o===current?'on':''}" onclick="${fn}('${o}')">${o}</button>`).join('')}</div>`}
function setRange(v){range=v;render()}
function setRecap(v){recapType=v;recap=today().slice(0,v==='Year'?4:7);render()}
function moveRecap(n){recap=recapType==='Year'?String(+recap+n):moveMonth(n,recap);render()}
const numbers=rows=>`<div class="nums">${rows.map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>`
function chartPoint(key){$('#point').textContent=key}
function insights(ds){
 const facts=[]
 for(let [a,b,limit,label] of [['sleep','focus',8,'at least 8 hours of sleep'],['coffee','energy',150,'at least 150 mg of caffeine'],['game','focus',60,'at least an hour of gaming'],['exercise','mood',30,'at least 30 minutes of exercise'],['work','energy',300,'at least 5 hours of work']]){
 const groups=[[],[]]
 for(const d of ds){const x=value(a,d),y=value(b,d);if(x!==null&&y!==null)groups[+(x>=limit)].push(y)}
 if(groups.every(g=>g.length>=3))facts.push(`${names[b]} averaged ${num(avg(groups[1]))}/10 on ${groups[1].length} days with ${label}, compared with ${num(avg(groups[0]))}/10 on ${groups[0].length} days below that amount.`)
 }
 return `<div class="panel col"><h2 class="line accent">${ico('Wrapped')}LifeStats Intelligence</h2>${facts.length?facts.map(s=>'<p>'+s+'</p>').join('')+'<small>These comparisons describe your logs. Other factors might explain a difference.</small>':'<p>Log sleep and productivity together to compare your ratings after shorter and longer nights. Comparisons appear after at least 3 days in each group.</p>'}</div>`
}
function trends(){
 const now=today(),first=dates()[0]||now,start=range==='Week'?add(now,-6):range==='Month'?add(now,-29):range==='Year'?now.slice(0,4)+'-01-01':first,ds=dates().filter(d=>d>=start),k=metric
 const pairs=ds.map(d=>[d,value(k,d)]).filter(p=>p[1]!==null),vs=pairs.map(p=>p[1]),isSum=keys.includes(k)||['pay','spent'].includes(k)
 let points=[]
 if(range==='Week'||range==='Month')points=Array.from({length:range==='Week'?7:30},(_,i)=>{const d=add(start,i);return [nice(d),value(k,d)]})
 else{let groups={};const yearly=+now.slice(0,4)- +start.slice(0,4)>=4
 for(let [d,v] of pairs)(groups[d.slice(0,yearly?4:7)]??=[]).push(v)
 points=Object.entries(groups).map(([s,vs])=>[yearly?s:monthLabel(s),isSum?sum(vs):avg(vs)])}
 const high=Math.max(1,...points.map(p=>p[1]||0)),best=pairs.reduce((a,b)=>!a||b[1]>a[1]?b:a,null)
 const chart=vs.length?`<div><div class="chart">${points.map(([label,v])=>{const tip=label+' · '+fmt(k,v);return `<button title="${tip}" aria-label="${tip}" onclick="chartPoint(this.title)"><span class="${v===null?'gap':''}" style="height:${95*v/high}%"></span></button>`}).join('')}</div><div class="row"><small>${points[0][0]}</small><small>${points.at(-1)[0]}</small></div></div><p class="accent" id="point">Tap a bar for details</p>
 ${numbers([...(isSum?[['Total',fmt(k,sum(vs))]]:[]),['Daily average',fmt(k,avg(vs))],['Highest · '+nice(best[0]),fmt(k,best[1])],['Days recorded',vs.length]])}<small>Averages include only recorded days. ${range==='Year'||range==='All time'?'Bars show '+(isSum?'totals':'averages')+' for recorded periods.':'Gray dashes indicate missing data.'}</small>`:`<div class="empty">${ico('Trends',34)}<h3>No ${names[k].toLowerCase()} data yet</h3><small>Choose another metric or log a day to see your chart.</small></div>`
 let details=''
 if(['game','coffee'].includes(k)&&vs.length){
 let groups=new Map()
 for(let d of ds)for(let x of logs(d).filter(x=>x.k===k).sort((a,b)=>a.time.localeCompare(b.time))){
 const t=groups.get(x.name)||{v:0,w:0,l:0,n:0,rank:''};t.v+=x.v;t.w+=x.w;t.l+=x.l;t.n++;if(x.rank)t.rank=x.rank;groups.set(x.name,t)}
 details=`<div class="panel"><h2>${k==='coffee'?'Drinks':'Games'}</h2>${[...groups].sort((a,b)=>b[1].v-a[1].v).map(([n,t])=>`<div class="row rule"><div><h3>${esc(n)}</h3><small>${t.n} logs ${t.w+t.l?' · '+t.w+'W '+t.l+'L · '+Math.round(t.w/(t.w+t.l)*100)+'% wins':''} ${esc(t.rank)}</small></div><strong>${fmt(k,t.v)}</strong></div>`).join('')}</div>`
 }
 return heading('Trends')+`<div class="col"><div class="panel col"><div class="row wrap"><label><select style="margin:0" aria-label="Metric" onchange="metric=this.value;render()">${Object.entries(metrics).map(([id,s])=>`<option value="${id}" ${k===id?'selected':''}>${s}</option>`).join('')}</select></label>${tabs(['Week','Month','Year','All time'],range,'setRange')}</div><small>${nice(start,{month:'short',day:'numeric',year:'numeric'})} – ${nice(now,{month:'short',day:'numeric',year:'numeric'})}</small>${chart}</div>${details}${insights(ds)}</div>`
}
function awards(){
 const ds=dates(),a=[['First check-in',Object.keys(db.checks).length,1,'night logged'],['On a roll',streak(true),30,'consecutive days'],['Study club',Math.floor(sum(ds.map(d=>value('study',d)))/60),100,'study hours'],['In motion',db.logs.filter(x=>x.k==='exercise').length,100,'workouts'],['Perfect day',ds.filter(d=>value('score',d)===100).length,1,'day at 100'],['A year in numbers',ds.length,365,'days logged']]
 return heading('Awards',`<div class="badge">${ico('flame')}${streak()}-day streak</div>`)+`<div class="awards">${a.map(([title,n,t,u])=>`<section class="panel ${n<t?'locked':''}"><div class="row"><h2>${title}</h2>${ico(n<t?'lock':'Awards',25)}</div><progress value="${n}" max="${t}"></progress><small>${n>=t?'Unlocked · ':''}${n} / ${t} ${u}</small></section>`).join('')}</div>`
}
function wrapped(){
 const year=recapType==='Year',locked=year&&today()<recap+'-12-01',ds=dates().filter(d=>d.startsWith(recap))
 return heading('Wrapped')+`<div class="col" style="max-width:540px;margin:auto">${tabs(['Month','Year'],recapType,'setRecap')}${chooser(recap,'moveRecap',year)}
 ${locked||!ds.length?`<div class="panel empty">${ico(locked?'lock':'Wrapped',35)}<h2>${locked?'Unlocks December 1':'No entries this period'}</h2><small>${locked?'Explore your monthly recaps while you wait.':'Choose another period or log your first day.'}</small></div>`:'<canvas width="960" height="1200" id="recap" aria-label="LifeStats recap"></canvas><button class="primary" onclick="exportRecap()">Save recap image</button>'}</div>`
}
function paint(){
 const ds=dates().filter(d=>d.startsWith(recap)),scored=ds.filter(d=>value('score',d)!==null),best=scored.slice().sort((a,b)=>value('score',b)-value('score',a))[0]
 const canvas=$('#recap'),ctx=canvas.getContext('2d'),im=new Image()
 const rows=[['Days logged',ds.length],...(best?[['Average Life Score',Math.round(avg(scored.map(d=>value('score',d))))+' / 100'],['Best day',long(best)]]:[]),...keys.filter(k=>ds.some(d=>value(k,d)!==null)).map(k=>[names[k],fmt(k,sum(ds.map(d=>value(k,d))))])]
 canvas.setAttribute('aria-label',rows.map(row=>row.join(' ')).join(', '))
 const draw=()=>{ctx.fillStyle='#262039';ctx.fillRect(0,0,960,1200);if(im.naturalWidth)ctx.drawImage(im,-404,0,1364,390)
 const shade=ctx.createLinearGradient(0,0,0,390);shade.addColorStop(0,'#23193299');shade.addColorStop(.5,'#26203920');shade.addColorStop(1,'#262039');ctx.fillStyle=shade;ctx.fillRect(0,0,960,390)
 ctx.textAlign='left';ctx.fillStyle='#fff';ctx.font='bold 36px sans-serif';ctx.fillText('LifeStats  /  Wrapped',58,80);ctx.font='bold 73px sans-serif';ctx.fillText(recap.length===4?recap:monthLabel(recap),58,360)
 rows.forEach(([label,v],i)=>{let y=468+i*89;ctx.textAlign='left';ctx.fillStyle='#ddd5ed';ctx.font='36px sans-serif';ctx.fillText(label,58,y);ctx.textAlign='right';ctx.fillStyle='#ffb49f';ctx.font='bold 40px sans-serif';ctx.fillText(String(v),902,y,490)})}
 im.onload=draw;im.src='dusk.svg';draw()
}
function exportRecap(){$('#recap').toBlob(b=>download(b,'LifeStats-Wrapped-'+recap+'.png'))}
let lastDay=today()
function tick(){if(lastDay!==today()&&!sheet.open){if(day===lastDay)day=today();lastDay=today();month=day.slice(0,7);render()}if($('#timer'))$('#timer').textContent=elapsed()}
setInterval(tick,15000);window.addEventListener('focus',tick)
window.addEventListener('storage',e=>{if(e.key===storage&&e.newValue){try{const fresh=JSON.parse(e.newValue);if(validate(fresh)){db=fresh;sheet.close();render();toast('Updated from another tab')}}catch{}}})
render()
