const emails=[["One measurement for your new vanity","If your countertop fills up by breakfast, put the things you use every day in one place. Which item is tallest? Which one is hardest to put away?\n\nA photo and those two measurements give a designer a place to start. A deeper drawer might work better than a wider countertop.\n\nWhat would you most like to keep within reach?"],["Bring these three photos to your visit","Stand in the doorway and take one wide photo. Next, photograph the spot where your morning slows down. Finally, capture one feature you’d keep, even if the rest of the room changed.\n\nBring your saved plan and these photos to the conversation. Ask your designer to show you one option that keeps the current layout and one that changes it.\n\nWhich part of the room is worth preserving?"]];
const $=id=>document.getElementById(id);
function press(group,selected){document.querySelectorAll(group).forEach(b=>b.setAttribute('aria-pressed',b===selected))}
document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>{
  press('[data-pane]',b);
  document.querySelectorAll('.pairing').forEach(a=>a.hidden=a.id!==b.dataset.pane);
});
document.querySelectorAll('.variant').forEach(b=>b.onclick=()=>{
  const arm=b.dataset.arm;
  press('.variant',b);$('adTitle').textContent=arm==='a'?'Is your bathroom counter crowded?':'Your free bathroom planning guide.';
  $('ad').src=$('asset').href='creative/meta-'+arm+'.png';$('channel').value=arm;link()
});
function mail(n){$('subject').textContent=emails[n][0];$('emailtext').textContent=emails[n][1]}
document.querySelectorAll('.letter').forEach(b=>b.onclick=()=>{press('.letter',b);mail(+b.dataset.email);$('channel').value='email';link()});
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
function math(){
  const inputs=['qty','unit','fee','target'].map($);
  if(!inputs.every(e=>Number.isFinite(e.valueAsNumber)&&e.validity.valid)){$('math').textContent='Enter valid quantities and costs.';return}
  const [qty,unit,setup,target]=inputs.map(e=>e.valueAsNumber);
  const cents=qty*Math.round(unit*100)+Math.round(setup*100);
  const n=Math.ceil(cents/(target*100));
  $('math').textContent=money(cents/100)+' total. '+(n>qty?'The target is below the cost per piece.':n+' booking'+(n===1?'':'s')+' needed to meet the target.')
}
const ref='https://rohanadithyagarlapati.github.io/room-study/';
function link(){
 let market=$('area').value,channel=$('channel').value;
 const [utm_source,utm_medium,utm_content]=({a:['facebook','paid_social','counter_a'],b:['facebook','paid_social','guide_b'],story:['instagram','paid_social','story'],search:['google','cpc','search'],mail:['postcard','direct_mail',market+'_01'],gbp:['gbp','organic','profile'],email:['email','email',document.querySelector('.letter[aria-pressed=true]').dataset.email==='0'?'first_touch':'visit_prep']})[channel];
 const q=new URLSearchParams({utm_source,utm_medium,utm_campaign:'bath_plan',utm_content});
 if(channel!=='mail')q.set('market',market);
 $('tag').textContent=ref+'?'+q;$('try').href='index.html?'+q+'&preview=events';$('feedback').textContent='';
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('tag').textContent);$('feedback').textContent='Link copied.'}catch{let selection=window.getSelection();selection.selectAllChildren($('tag'));$('feedback').textContent='Link selected. Use Copy to save it.'}};
$('channel').onchange=$('area').onchange=link;
document.querySelectorAll('input').forEach(el=>el.oninput=math);
math();mail(0);link();
