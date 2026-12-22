// Run with Node.js 18+ from the project root. No dependencies.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const scripts = ["sample.js","data.js"].map(file => fs.readFileSync(path.join(__dirname,file),"utf8"));
const api = vm.runInNewContext(scripts.join("\n") + "\n({createExample, loadData, aggregate})");
const [spend, leads] = api.createExample();
const {rows, repeated, weeks} = api.loadData(spend, leads);
const total = api.aggregate(rows);
assert.equal(rows.length, 60);
assert.equal(weeks.length, 6);
assert.equal(repeated, 7);
assert.equal(total.leads, 398);
assert.equal(total.qualified, 223);
assert.equal(total.booked, 104);
assert.equal(total.attended, 81);
assert.equal(total.pieces, 6570);
assert.equal(total.spend, 30174);
assert.equal(total.cpb.toFixed(2), "290.13");
assert.equal(total.cpl.toFixed(2), "75.81");

const meta = api.aggregate(rows.filter(r => r.channel === "Meta Ads"));
const search = api.aggregate(rows.filter(r => r.channel === "Google Search"));
assert.ok(meta.cpl < search.cpl);
assert.ok(meta.cpb > search.cpb);
assert.ok(rows.every(r => r.leads >= r.qualified && r.qualified >= r.booked && r.booked >= r.attended));
const empty = api.aggregate([]);
assert.equal(empty.cpl, null);
assert.equal(empty.cpb, null);

assert.throws(() => api.loadData(spend, leads.replace("L-0001","L-0081")), /conflicting/);
assert.throws(() => api.loadData(spend, leads.replace("L-0001","unrecognized")), /anonymous/);
assert.throws(() => api.loadData(spend, leads.replace("attended","unknown")), /Stage/);
assert.throws(() => api.loadData(spend.replace("2026-09-07","2026-09-08"), leads), /Monday/);
assert.throws(() => api.loadData(spend + "\n" + spend.split("\n")[1], leads), /duplicate/);
assert.throws(() => api.loadData(spend.replace(",817,",",-817,"),leads), /nonnegative/);
assert.throws(() => api.loadData(spend.split("\n").slice(0,-1).join("\n"),leads), /match a spend/);
console.log("Report checks passed.");
