// Use the same six-week fixtures as the report. Moving a dollar removes the
// donor's average bookings. Only incremental dollars incur the selected premium.
function compareBudget(data, intoSearch, transfer, premium) {
  const total = rows => rows.reduce((a, [s,,,b,t]) => ({
    spend: a.spend + s, booked: a.booked + b, attended: a.attended + t
  }), {spend:0, booked:0, attended:0});
  const old = total(Object.values(data).flat());
  const from = total(data[intoSearch ? "Meta Ads" : "Google Search"]);
  const to = total(data[intoSearch ? "Google Search" : "Meta Ads"]);
  if (!Number.isFinite(transfer) || transfer < 0 || transfer > from.spend ||
      !Number.isFinite(premium) || premium < 0) throw RangeError("Check the scenario inputs.");
  const change = field => transfer * (to[field]/to.spend/(1+premium/100) - from[field]/from.spend);
  return {old, booked: old.booked + change("booked"), attended: old.attended + change("attended"),
    breakEven: 100*(to.booked/to.spend*from.spend/from.booked-1)};
}
if (typeof module !== "undefined") module.exports = compareBudget;
else (function () {
  const el = id => document.getElementById(id);
  const fmt = x => "$"+x.toLocaleString("en-US");
  function refresh(){
    const transfer = el("shift").valueAsNumber;
    const premium = el("pressure").valueAsNumber;
    const intoSearch = el("toward").value === "search";
    const {old, booked, attended, breakEven} = compareBudget(sample, intoSearch, transfer, premium);
    el("dollars").textContent = fmt(transfer);
    el("premium").textContent = "+"+premium+"%";
    el("current").textContent = el("projected").textContent = fmt(old.spend);
    el("was").textContent = old.booked;
    el("seen").textContent = old.attended;
    el("now").textContent = booked.toFixed(1);
    el("expected").textContent = attended.toFixed(1);
    el("outlook").textContent = !transfer ? "The original mix is unchanged." :
      intoSearch ? "The booking advantage disappears if each additional Search booking costs about "+Math.round(breakEven)+"% more than the sample average. Test a small shift first." :
      "At these rates, moving money to Meta reduces bookings. Test whether the headline attracts more qualified homeowners before expanding.";
  }
  for (const id of ["shift","pressure","toward"]) el(id).addEventListener("input",refresh);
  el("restore").onclick = () => {
    el("shift").value = 1000;
    el("pressure").value = 0;
    el("toward").value = "search";
    refresh();
  };
  refresh();
})();
