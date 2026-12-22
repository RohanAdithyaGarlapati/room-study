"use strict";

const $ = id => document.getElementById(id);
const count = n => n.toLocaleString("en-US");
const money = (n,d=2) => n === null ? "—" : n.toLocaleString("en-US",{style:"currency",currency:"USD",minimumFractionDigits:d,maximumFractionDigits:d});
const pct = (n,d=1) => n === null ? "—" : (100*n).toFixed(d)+"%";
const date = (w,year=false) => new Date(w).toLocaleDateString("en-US",{timeZone:"UTC",month:"short",day:"numeric",year:year?"numeric":undefined});
const range = (a,b) => date(a,a.slice(0,4)!==b.slice(0,4))+" – "+date(addDays(b,6),true);
const example = createExample();
let source, byCost=false, downloadRows, brief;

function fill(id, options) {
  $(id).replaceChildren(...options.map(([value,title]) => new Option(title,value)));
}

function setSource(files, demo) {
  source = loadData(...files);
  const fields = [["market",markets,"Both markets"],["channel",channels,"All channels"]];
  for (const [field,choices,label] of fields) {
    fill(field,[["",label], ...choices.filter(v => source.rows.some(r => r[field]===v)).map(v => [v,v])]);
  }
  const w = source.weeks;
  fill("period", [["",w.length===1?"Full period":"All "+w.length+" weeks"],...([4,2].filter(n => w.length>n).map(n => [String(n),"Last "+n+" weeks"])),
    ...w.slice().reverse().map(v => [v,"Week of "+date(v,true)])]);
  $("mode").textContent = demo ? "Sample figures" : "Local CSV import";
  $("status").textContent = count(source.repeated)+" duplicate rows removed across the files";
  render();
}

function describe(items, totals) {
  const active = items.filter(r => r.leads || r.spend);
  const cheap = active.filter(r => r.cpl !== null).sort((a,b)=>a.cpl-b.cpl)[0];
  const booked = active.filter(r => r.cpb !== null).sort((a,b)=>a.cpb-b.cpb)[0];
  if (!active.length) return ["No activity in this view.", "No spend or leads match the filters.", "Check another market or period."];
  if (!totals.booked) return ["Check the booking handoff.",money(totals.spend)+" in spend and "+totals.leads+" leads have no bookings yet.",
    "Check conversion tags, lead assignment and follow-up time before adding spend."];
  if (cheap !== booked && booked.cpb < (cheap.cpb ?? Infinity)) {
    const cost = cheap.booked ? " and "+money(cheap.cpb)+" per booking." : " and have no bookings yet.";
    const test = cheap.channel==="Meta Ads" ? "Test a Meta headline naming a full bathroom remodel. Keep the audience and offer constant." :
      "Test clearer project scope in the "+cheap.channel+" message. Keep the audience and offer constant.";
    return ["Watch the cost to book.",cheap.channel+" leads cost "+money(cheap.cpl)+" each"+cost+" "+booked.channel+
      " has the lowest booking cost at "+money(booked.cpb)+".",test+" Review fit rate and booking cost before reallocating spend."];
  }
  const issue = totals.quality < 0.5 ? "Test clearer service area and project scope on the form." :
    totals.attendance < 0.75 ? "Review call reminders and rescheduling options with the showroom." :
    "Review the inquiry notes with sales and confirm capacity before increasing spend.";
  return [active.length>1 ? "Check capacity before scaling." : "Follow the lead through to the visit.",
    booked.channel+" recorded "+booked.booked+" bookings at "+money(booked.cpb)+" each. "+booked.attended+" of those consultations took place.",issue];
}

function chart(rows) {
  const series = [...new Set(rows.map(r=>r.week))].sort().slice(-8).map(week =>
    ({week,...aggregate(rows.filter(r=>r.week===week))}));
  const value = r=>byCost ? r.cpb : r.booked;
  const max = Math.max(1,...series.map(value));
  $("chartTitle").textContent=byCost?"Cost per booking":"Booked visits";
  $("volume").setAttribute("aria-pressed",!byCost);
  $("cost").setAttribute("aria-pressed",byCost);
  $("plot").innerHTML=series.length ? series.map(r=>{
    const shown=byCost?money(value(r),0):count(value(r));
    return '<div class="bar" title="'+date(r.week,true)+' · '+r.booked+' booked · '+r.attended+' attended · '+money(r.cpb)+' per booking">'+
      '<b>'+shown+'</b><div class="column" style="height:'+value(r)/max*66+'%"><span style="height:'+
      (byCost?100:(r.attendance||0)*100)+'%"></span></div><small>'+date(r.week)+'</small></div>';
  }).join("") : "No rows for these filters.";
  $("legend").innerHTML=(byCost?"Rounded to the nearest dollar":"<i></i> Attended &nbsp; <i class='pending'></i> Other bookings")+
    " &nbsp; · &nbsp; By acquisition week"+(series.length===8?" · Latest eight shown":"");
}

function dataRow(r){
  return [r.channel,money(r.spend),count(r.leads),money(r.cpl),count(r.qualified),pct(r.quality),count(r.booked),money(r.cpb),count(r.attended)];
}
function tableRow(r){
  return "<tr>"+dataRow(r).map(v=>"<td>"+v+"</td>").join("")+"</tr>";
}

function review(rows, weeks) {
  const last = weeks.at(-1);
  if (!last) return ["No weekly activity available."];
  const latest = aggregate(rows.filter(r=>r.week===last));
  const prior = rows.filter(r=>r.week===addDays(last,-7));
  const summary = "Week of "+date(last,true)+" · "+money(latest.spend)+" spent, "+latest.leads+
    " leads, "+latest.qualified+" qualified, "+latest.booked+" booked and "+latest.attended+" attended.";
  if (!prior.length) return [summary,"Select two consecutive weeks for a comparison."];
  const prev=aggregate(prior);
  let comparison = "Bookings went from "+prev.booked+" to "+latest.booked+". ";
  if (prev.cpb && latest.cpb !== null) {
    const delta=latest.cpb/prev.cpb-1;
    comparison+="Cost per booking "+(delta===0?"was unchanged.":(delta>0?"rose ":"fell ")+pct(Math.abs(delta))+
      " from "+money(prev.cpb)+" to "+money(latest.cpb)+".");
  } else comparison+="Booking cost is unavailable or zero in the baseline.";
  return [summary,comparison];
}

function render() {
  const market=$("market").value, channel=$("channel").value, period=$("period").value;
  const weeks=period.length===10 ? [period] : source.weeks.slice(-Number(period));
  const rows=source.rows.filter(r=>weeks.includes(r.week)&&(!channel||r.channel===channel)&&(!market||r.market===market));
  const total=aggregate(rows);
  const items=channels.filter(c=>rows.some(r=>r.channel===c)).map(c=>({channel:c,...aggregate(rows.filter(r=>r.channel===c))}));
  const cards=[
    ["Channel spend",money(total.spend,total.cents%100?2:0),items.length===1?"1 source":items.length+" sources"],
    ["Unique leads",count(total.leads),money(total.cpl)+" cost per lead"],
    ["Qualified leads",count(total.qualified),pct(total.quality)+" fit rate"],
    ["Booked visits",count(total.booked),total.attended+" attended · "+pct(total.attendance)],
    ["Cost per booking",money(total.cpb),"Spend ÷ booked visits"]
  ];
  $("scope").textContent=range(weeks[0],weeks.at(-1))+"   /   "+(market||"All markets")+"   /   "+(channel||"All channels");
  $("printMode").textContent=$("mode").textContent;
  $("cards").innerHTML=cards.map(([k,v,s])=>"<div><small>"+k+"</small><strong>"+v+"</strong><span>"+s+"</span></div>").join("");
  const [headline,why,next]=describe(items,total);
  $("headline").textContent=headline;
  $("why").textContent=why;
  $("next").textContent=next;
  chart(rows);
  $("body").innerHTML=items.map(tableRow).join("");
  $("foot").innerHTML=tableRow({channel:"Selected total",...total});
  const mail = items.find(v=>v.channel==="Direct mail");
  $("mail").textContent=mail?.pieces ? "Direct mail · "+mail.leads+" responses from "+count(mail.pieces)+" pieces mailed ("+
    pct(mail.leads/mail.pieces,2)+"). A dash means there is no denominator." : "A dash means there is no denominator.";
  const weekly=review(rows,[...new Set(rows.map(r=>r.week))].sort());
  $("review").innerHTML=weekly.map(s=>"<p>"+s+"</p>").join("");
  downloadRows=[["market","period_start","period_end","channel","spend","leads","cost_per_lead","qualified","fit_rate","booked","cost_per_booking","attended","pieces"],
    ...items.map(r=>[market||"All",weeks[0],addDays(weeks.at(-1),6),r.channel,r.spend.toFixed(2),r.leads,r.cpl?.toFixed(2)??"",r.qualified,
      r.quality?.toFixed(5)??"",r.booked,r.cpb?.toFixed(2)??"",r.attended,r.pieces])];
  brief=["Room Study · "+$("mode").textContent,$("scope").textContent,...weekly,
    "Selected period",...cards.map(([k,v,s])=>k+" — "+v+" ("+s+")"),why,next,$("mail").textContent,
    "Directional comparison only. Compare equally mature cohorts."].join("\n\n");
}

function save(name, text) {
  const link=document.createElement("a");
  link.download=name;
  link.href=URL.createObjectURL(new Blob([text],{type:name.endsWith(".txt")?"text/plain;charset=utf-8":"text/csv;charset=utf-8"}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}
for (const id of ["channel","period","market"]) $(id).onchange=render;
$("reset").onclick=()=>{ for(const id of ["channel","period","market"]) $(id).value=""; render(); };
$("volume").onclick=()=>{byCost=false; render();};
$("cost").onclick=()=>{byCost=true; render();};
$("print").onclick=()=>window.print();
$("download").onclick=()=>save("channel-summary.csv",csv(downloadRows));
$("memo").onclick=()=>save("weekly-brief.txt",brief);
$("imports").onclick=()=>{$("error").textContent="";$("loader").showModal();};
$("close").onclick=()=>$("loader").close();
$("sampleSpend").onclick=()=>save("example-spend.csv",example[0]);
$("sampleCrm").onclick=()=>save("example-crm.csv",example[1]);
$("restore").onclick=()=>{setSource(example,true);$("upload").reset();$("loader").close();};
$("upload").onsubmit=async event=>{
  event.preventDefault();
  try{
    const files=[$("spendFile").files[0],$("crmFile").files[0]];
    if(files.some(f=>f.size>5000000)) throw Error("Choose two CSVs under 5 MB each.");
    setSource(await Promise.all(files.map(f=>f.text())),false);
    $("loader").close();
  }catch(e){$("error").textContent=e.message;}
};
setSource(example,true);
