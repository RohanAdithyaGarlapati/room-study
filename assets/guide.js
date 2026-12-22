const styles = {
  linen:{name:'Linen & Oak',caption:'Quiet, warm and full of texture.',texture:'Light oak',finish:'Soft brass',accent:'#b69759',short:'a pale oak vanity',tones:[['Limestone','#d9cbb7'],['Pale oak','#bb9167'],['Linen','#f3ead8']],idea:'Pale oak and warm limestone give the room a soft backdrop. Keep the grain visible so the space feels warm even with very little on the counter.',ad:'Would a calmer morning start with lighter wood and soft stone?'},
  jade:{name:'Jade & Brass',caption:'Deep color and a little ceremony.',texture:'Glazed jade',finish:'Aged brass',accent:'#a5763d',short:'a deep green tile wall',tones:[['Jade tile','#215044'],['Walnut','#6a402b'],['Warm marble','#e4dac7']],idea:'Use glossy green tile to draw the eye to one wall. Let the warmth of walnut and a quiet marble surface balance the saturated color.',ad:'Would you go all in on a green bathroom?'},
  tide:{name:'Coastal Blue',caption:'Open, breezy and softly colored.',texture:'Powder blue',finish:'Polished nickel',accent:'#abaead',short:'a muted blue vanity',tones:[['Sea glass','#bdd3d8'],['Harbor blue','#577487'],['Chalk','#f7f4eb']],idea:'Pair a blue vanity with pale handmade tile. A clean white surface keeps the room bright, while a woven detail softens the hard finishes.',ad:'What if your morning felt a little more like a day by the water?'},
  ink:{name:'Ink & Stone',caption:'Crisp lines and generous contrast.',texture:'Dark oak',finish:'Matte black',accent:'#272625',short:'a dark floating vanity',tones:[['Charcoal','#403f42'],['Veined stone','#d6d2ca'],['Porcelain','#f1f0ec']],idea:'Let a dark vanity anchor the room and keep the surrounding stone pale. A few precise lines carry the contrast without crowding the space.',ad:'A dark vanity, bright stone and a little more breathing room?'}
};
const issues={
 storage:{name:'Better storage',example:'Both our sinks disappear under toiletries and hair tools.',idea:'Give each person a drawer at the sink. Bring the tallest bottle and the widest hair tool to the design meeting so the storage fits what you use.',question:'Which daily items need to stay within reach, and what could move into a tall cabinet?',ask:'Could a pair of organized vanity drawers do more for your mornings than another shelf?'},
 flow:{name:'Room to move',example:'Two of us try to get ready at the same time and we bump into each other.',idea:'Map the two paths you take every morning. Mark door swings and open drawers, then compare a shared counter with two separate getting-ready zones.',question:'Where do two people cross paths, and would moving a door or a vanity free up that spot?',ask:'When two of you get ready, where do your paths cross?'},
 shower:{name:'A better shower',example:'We never use our tub. I would love to replace it with a big walk-in shower.',idea:'Compare a bath with a separate tub against a larger shower footprint. Ask the designer to check drainage, entry, spray direction and towel access.',question:'How would the shower entry, drain and towel location change if the tub came out?',ask:'Would you use a larger shower more often than your tub?'},
 care:{name:'Easier cleaning',example:'I spend every weekend scrubbing grout and wiping water spots off the glass.',idea:'Compare larger tile samples and a simpler glass layout. Ask to see the grout, edge details and care instructions before choosing a finish.',question:'Which surfaces show water spots, and which grout and glass options suit our cleaning routine?',ask:'Which part of your bathroom takes the most effort to keep clean?'},
 light:{name:'Better lighting',example:'My mirror casts shadows on my face and the room is too dim.',idea:'Try front lighting at the mirror alongside soft overhead light. View finish samples in both daylight and evening light before making a selection.',question:'Can we compare face-level lighting at the mirror with our current overhead light?',ask:'When does the mirror feel too dim or too harsh?'}
};
const markets=['Tampa Bay','Greater Orlando','Other area'],scopes=['Full bathroom','Full home interior','Small repair','Rental property'],timelines=['Next 3 months','3–6 months','6+ months','Just exploring'];

const $=id=>document.getElementById(id);
const rooms=Object.keys(styles), form={room:'linen',metal:'linen',issue:'',market:'',scope:'',when:'',note:''};
const url=new URL(location.href), params=url.searchParams;
const query=(key,ok)=>ok.includes(params.get(key))?params.get(key):'';
const context={source:query('utm_source',['google','facebook','instagram','meta','postcard','email','gbp'])||'direct', medium:query('utm_medium',['cpc','paid_social','direct_mail','organic','email']), creative:query('utm_content',['counter_a','guide_b','tampa_01','orlando_01','search','profile','first_touch','visit_prep','story']), campaign:query('utm_campaign',['bath_plan'])};
if(context.creative.startsWith('tampa'))form.market=markets[0];
if(context.creative.startsWith('orlando'))form.market=markets[1];
const market=params.get('market');
if(market==='orlando'||market==='tampa')form.market=markets[market==='tampa'?0:1];
const events=window.dataLayer=window.dataLayer||[];
function log(event,fields={}){
  events.push({event,...context,market:form.market,...fields});
  if(params.get('preview')==='events'){
    let trace=$('trace');
    if(!trace){
      trace=document.createElement('details');trace.id='trace';
      trace.innerHTML='<summary>Campaign event preview</summary><pre></pre>';
      $('planner').append(trace)
    }
    trace.lastChild.textContent=JSON.stringify(events,null,2);
  }
}
let imgIdx=0,started=false,current=1;
function switchImg(dir){
  const ids=['garden',...rooms];imgIdx=(imgIdx+dir+ids.length)%ids.length;
  const id=ids[imgIdx];
  $('heroImg').src='assets/'+id+'.jpg';
  $('heroImg').alt=id==='garden'?'A freestanding bath beside a subtropical garden.':styles[id].name+' bathroom concept';
  $('counter').textContent='0'+(imgIdx+1)+'  /  05';
}
$('next').onclick=()=>switchImg(1);$('prev').onclick=()=>switchImg(-1);
const planner=$('planner');
function shut(){
  planner.close();
  if(location.hash==='#planner')history.replaceState(null,'',location.pathname+location.search)
}
$('close').onclick=shut;
planner.oncancel=e=>{e.preventDefault();shut()};
function begin(preselect,storage=false){
  const next=preselect&&rooms.includes(preselect)?2:1;
  if(next===2){form.room=preselect;form.metal=preselect}
  if(storage)form.issue='storage';
  if(!started){log('planner_start');started=true}
  if(next===2)log('look_selected',{look:preselect});
  if(!planner.open)planner.showModal();render(next)
}
document.querySelectorAll('[href="#planner"]').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  begin(a.dataset.look,Boolean(a.closest('.pull')));
});
window.addEventListener('hashchange',()=>{if(location.hash==='#planner')begin()});
const preview=()=>`<div class="preview"><img src="assets/${form.room}.jpg" alt="${styles[form.room].name} bathroom"><div class="swatch">${tones().map(x=>`<div><i style="background:${x.hex}"></i>${x.name}</div>`).join('')}</div></div>`;
function tones(){return [...styles[form.room].tones,[styles[form.metal].finish,styles[form.metal].accent]].map(([name,hex])=>({name,hex}))}
function tags(key,items,title){
 return `<fieldset><legend class="label">${title}</legend><div class="tags">${items.map(([id,label])=>`<button type="button" data-key="${key}" data-value="${id}" aria-pressed="${form[key]===id}">${label}</button>`).join('')}</div></fieldset>`
}
const stepButtons=t=>`<div class="actions"><button class="btn" id="advance">${t}<span>→</span></button><button class="under" id="back">Back</button></div>`;
const select=(id,arr,title)=>`<div><label for="${id}">${title}</label><select id="${id}"><option value="">Please select</option>${arr.map((v,j)=>`<option value="${j}" ${form[id]===v?'selected':''}>${v}</option>`).join('')}</select></div>`;
function page(n){
 const eyebrow=`<small>Step ${n} of 3</small>`;
 if(n===1)return `${eyebrow}<h2 id="title">Which room draws you in?</h2><p class="intro">Pick a starting point. You’ll be able to change the metal finish.</p><div class="choose">${rooms.map(k=>`<button data-look="${k}"><img src="assets/${k}.jpg" alt=""><span>${styles[k].name} ↗</span></button>`).join('')}</div>`;
 if(n===2)return `${eyebrow}<h2 id="title">What would you change?</h2>
 ${tags('metal',rooms.map(k=>[k,styles[k].finish]),'Pick a hardware finish')}
 <label for="concern">Describe one thing that gets in the way. <span class="muted">Optional</span></label>
 <textarea id="concern" rows="2" placeholder="The counter is buried under bottles." maxlength="360" autocomplete="off"></textarea>
 <div id="suggest" aria-live="polite"></div>
 ${tags('issue',Object.entries(issues).map(([k,i])=>[k,i.name]),'Choose or confirm a priority')}
 ${stepButtons('Next')}
 `;
 if(n===3)return `${eyebrow}<h2 id="title">A few practical details.</h2><p class="intro">We’ll include these on your plan. Your answers stay in this tab.</p>
 <div class="pair">${select('market',markets,'Project area')}${select('when',timelines,'Timing')}</div>
 ${tags('scope',scopes.map(v=>[v,v]),'Project for your home')}
 <p class="smallnote">For a rental or small repair, choose that option even if you plan to change the entire room.</p>
 ${stepButtons('Build my plan')}`;
 const fit=markets.slice(0,2).includes(form.market)&&scopes.slice(0,2).includes(form.scope),item=issues[form.issue];
 return `<small>Personal plan / ${form.market}</small><h2 id="title">${styles[form.room].name}</h2><p>${styles[form.room].idea}</p>
 <div class="resultCopy"><h3>${item.name}</h3><p>${item.idea}</p></div><div class="label">Ask your designer</div><p>${item.question}</p>
 <p class="smallnote">${form.scope} · ${form.when} · ${styles[form.metal].finish}</p>
 <div class="actions"><button class="btn" id="save">Download plan <span>↓</span></button><button class="under" id="reset">Start over</button></div>
 <p class="smallnote" role="status" id="eventState"></p>
 ${fit?`<a id="consult" href="https://www.revivedesignandrenovation.com/contact-us/" class="under" target="_blank" rel="noopener noreferrer">Explore a consultation at Revive ↗</a><p class="smallnote">Opens Revive’s own site. This independent guide sends no project details.</p>`:`<p class="muted">Take this board to a local professional who handles your project type.</p>`}`
}
function update(){
 if(current===2){
  const r=BathIntent.predict(form.note);
  $('suggest').textContent=!form.note.trim()?'Describe your space or pick a priority below. Leave out contact details.':r.label!=='unsure'?'Suggested priority · '+issues[r.label].name+'. Confirm or change it below.':r.suggestions.length?'Choose between '+r.suggestions.map(k=>issues[k].name.toLowerCase()).join(' and ')+', or another priority.':'Choose the closest priority below.';
  $('advance').disabled=!form.issue
 }
 if(current===3)$('advance').disabled=!(form.scope&&form.market&&form.when);
 document.querySelectorAll('#steps [data-key]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===form[b.dataset.key]))
}
function render(n){
 current=n;const group=$('steps');let inner=page(n);
 group.innerHTML=n===1?inner:`<div class="split">${preview()}<div>${inner}</div></div>`;
 planner.scrollTop=0;$('title').tabIndex=-1;$('title').focus({preventScroll:true});
 group.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{form.room=form.metal=b.dataset.look;log('look_selected',{look:form.room});render(2)});
 group.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{const {key,value}=b.dataset;form[key]=value;if(key==='metal')group.querySelector('.preview').outerHTML=preview();update()});
 if(n===2){$('concern').value=form.note;$('concern').oninput=e=>{form.note=e.target.value;form.issue='';update()}}
 if(n===3)for(let [field,data] of [['market',markets],['when',timelines]])$(field).onchange=e=>{form[field]=data[e.target.selectedIndex-1]||'';update()};
 if(n===2||n===3){$('advance').onclick=()=>render(n+1);$('back').onclick=()=>render(n-1);update()}
 if(n===4){
  log('plan_complete',{look:form.room,priority:form.issue,area:form.market,scope:form.scope});
  $('save').onclick=save;$('reset').onclick=()=>{Object.assign(form,{note:'',issue:'',scope:'',market:'',when:''});log('planner_start');render(1)};
  if($('consult'))$('consult').onclick=()=>log('consultation_click',{market:form.market})
 }
}
async function save(){
 const b=$('save'),status=$('eventState');b.disabled=true;
 try{
  const p=issues[form.issue];
  await saveBoard({slug:form.room,style:styles[form.room].name,photo:'assets/'+form.room+'.jpg',finishPhoto:'assets/'+form.metal+'.jpg',swatches:tones(),priority:p.name,idea:p.idea,question:p.question,market:form.market,finish:styles[form.metal].finish,timeline:form.when,scope:form.scope});
  status.textContent='Your plan is ready to take to your designer.';log('plan_download')
 }catch(e){status.textContent='Choose Save as PDF in your print dialog.';window.print()}finally{b.disabled=false}
}
if(location.hash==='#planner')begin();
