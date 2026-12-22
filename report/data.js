"use strict";

const markets = ["Tampa Bay", "Greater Orlando"];
const channels = Object.keys(sample);
const stages = ["lead", "qualified", "booked", "attended"];
const spendFields = "week,market,channel,spend,pieces";
const leadFields = "lead_id,week,market,channel,stage";
const addDays = (date, days) => new Date(Date.parse(date) + days * 86400000).toISOString().slice(0,10);
const csv = rows => rows.map(r => r.join(",")).join("\r\n");

// Convert the sample totals to the same two input files a new user would bring.
function createExample() {
  const costs = [spendFields.split(",")], leads = [leadFields.split(",")];
  for (const [channel, rows] of Object.entries(sample)) {
    rows.forEach(([spend, n, qualified, booked, attended, pieces = 0], i) => {
      const group = [addDays("2026-09-07", (i % 6) * 7), markets[Math.floor(i / 6)], channel];
      costs.push([...group, spend, pieces]);
      for (let j = 0; j < n; j++) {
        const stage = stages[Number(j < qualified) + Number(j < booked) + Number(j < attended)];
        leads.push(["L-" + String(leads.length).padStart(4,"0"), ...group, stage]);
      }
    });
  }
  for (let i = 1; i <= 7; i++) leads.push(leads[i * 43]);
  return [csv(costs), csv(leads)];
}

// Strict, five-column format. Fields never contain commas, quotes or line breaks.
function readRows(text, header, visit) {
  const kind = header === spendFields ? "Spend" : "CRM";
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  function cells(line) {
    return line.split(",").map(c => c.trim().replace(/^"([^"]*)"$/, "$1").trim());
  }
  if (cells(lines[0]).join(",") !== header) throw Error(kind + " headers do not match the sample file.");
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const row = cells(lines[i]);
    const fail = reason => { throw Error(kind + " row " + (i + 1) + " — " + reason); };
    if (row.length !== 5 || row.some(value => !value)) fail("Expected five non-empty fields.");
    visit(row, fail);
  }
}

function loadData(spend, crm) {
  const ledger = new Map(), unique = new Map();
  let repeated = 0;
  readRows(spend, spendFields, ([week, market, channel, amount, mailed], fail) => {
    const key = [week,market,channel].join("|");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(week) || new Date(week).getUTCDay() !== 1 ||
        +week.slice(0,4) < 2000 || +week.slice(0,4) > 2099 || addDays(week,0) !== week)
      fail("Use a valid Monday in YYYY-MM-DD format.");
    if (!markets.includes(market) || !channels.includes(channel)) fail("Use a market and channel from the sample file.");
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(amount)) fail("Enter a nonnegative amount under 10 million with at most two decimal places.");
    if (!/^\d{1,7}$/.test(mailed) || (channel !== "Direct mail" && +mailed) ||
        (channel === "Direct mail" && +amount && !+mailed)) fail("Enter whole pieces mailed, or zero for digital sources.");
    if (ledger.has(key)) fail("Combine duplicate spend rows per market, week and channel.");
    ledger.set(key, {week,market,channel,cents:Math.round(+amount*100),pieces:+mailed,leads:0,qualified:0,booked:0,attended:0});
  });
  if (!ledger.size) throw Error("Add at least one row to the spend file.");
  readRows(crm, leadFields, ([id,week,market,channel,stage], fail) => {
    if (!/^L-\d{4,8}$/.test(id)) fail("Use anonymous IDs like L-0001 with 4 to 8 digits.");
    const key = [week,market,channel].join("|"), target = ledger.get(key), rank = stages.indexOf(stage);
    if (!target) fail("The market, week and channel do not match a spend record.");
    if (rank === -1) fail("Stage must be lead, qualified, booked or attended.");
    if (unique.has(id)) {
      if (unique.get(id) !== key + "|" + stage) fail("A lead ID has conflicting data. Supply only its latest snapshot.");
      repeated++;
      return;
    }
    unique.set(id,key + "|" + stage);
    target.leads++;
    if (rank > 0) target.qualified++;
    if (rank > 1) target.booked++;
    if (rank > 2) target.attended++;
    if (channel === "Direct mail" && target.leads > target.pieces)
      fail("Direct mail responses exceed mailed pieces in this group.");
  });
  const rows = Array.from(ledger.values());
  return {rows,repeated,weeks:[...new Set(rows.map(r => r.week))].sort()};
}

function aggregate(rows) {
  const result = {cents:0,pieces:0,leads:0,qualified:0,booked:0,attended:0};
  for (const row of rows)
    for (const field of Object.keys(result)) result[field] += row[field];
  const {cents,leads,booked,qualified,attended} = result;
  return {...result, spend:cents/100, cpl:leads ? cents/100/leads : null, cpb:booked ? cents/100/booked : null,
    quality:leads ? qualified/leads : null, attendance:booked ? attended/booked : null};
}
