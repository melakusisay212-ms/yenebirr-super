/* Yene Birr features: ledger filters, Monday-first weekly analysis, month-vs-month methods, category overview.
   Ported from the approved interactive preview. Data comes from the app through initFeatures(ctx). */
let X = null; // app context: state, calendar + UI helpers
let TX = [], BAL = { after: {} }, today = null, todayJd = 0, W = [];
const WD_AM = ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"];
const WD3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WDL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
const he = (y, m) => X.ethMonthLen(y, m);
const jdOf = (e) => X.ethiopianToJDN(e.y, e.m, e.d);
const ft = (j) => X.jdnToEthiopian(j);
const addDays = (e, n) => ft(jdOf(e) + n);
const dowOf = (e) => X.weekdayOfEth(e.y, e.m, e.d); // 0 = Sunday
const monDow = (e) => (dowOf(e) + 6) % 7; // 0 = Monday
const de = (e) => W[e.m - 1].am + " " + e.d;
const prevMonth = (o) => (o.m === 1 ? { y: o.y - 1, m: 13 } : { y: o.y, m: o.m - 1 });
const nextMonth = (o) => (o.m === 13 ? { y: o.y + 1, m: 1 } : { y: o.y, m: o.m + 1 });
const sameMonth = (a, b) => a.y === b.y && a.m === b.m;
const catOf = (id) => X.catById(id);
const accOf = (id) => X.accById(id);
const balNow = (id) => X.accBalance(id);
const ic = (n, s) => X.iconHTML(n, s);
const catTile = (c, s) => X.catTile(c, s);
const toast = (m) => X.toast(m);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (n) => Math.round(n).toLocaleString("en-US");
const fmt = (n) => X.fmt(n);
const fmt0 = (n) => "ብር " + num(n);
const fmtS = (n) => (n < 0 ? "−" : "+") + "ብር " + num(Math.abs(n));
const fmtP = (n) => (n == null ? "—" : Math.round(n) + "%");
const kf = (n) => { n = Math.round(n); return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n); };
const WDM3 = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WDML = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/* Re-read the app state: today, every row with its day number, and the balance after each row */
function refresh() {
  W = X.ETH_MONTHS;
  today = X.todayEth(); todayJd = jdOf(today);
  TX = X.state.transactions.map((t) => ({ ...t, jd: jdOf(t.date) }));
  const asc = [...TX].sort((a, b) => a.jd - b.jd || (a.id > b.id ? 1 : -1));
  const bal = {}; X.state.accounts.forEach((a) => (bal[a.id] = a.start || 0));
  const after = {};
  asc.forEach((t) => {
    if (t.type === "transfer") { if (t.accountId in bal) bal[t.accountId] -= t.amount; if (t.toAccountId in bal) bal[t.toAccountId] += t.amount; }
    else if (t.accountId in bal) bal[t.accountId] += t.type === "income" ? t.amount : -t.amount;
    after[t.id] = { ...bal };
  });
  BAL = { after };
}

/* change chips: good/bad decided per metric (lower expense = good, higher income = good) */
function chipCls(p, good) { if (!p || !good) return ""; return (p > 0) === (good === "up") ? "good" : "bad"; }
function dlt(a, b, good, kind) {
  if (a == null || b == null) return { txt: "—", cls: "" };
  if (kind === "pts") { const p = Math.round(a - b); return { txt: (p > 0 ? "+" : p < 0 ? "−" : "") + Math.abs(p) + " pts", cls: chipCls(p, good) }; }
  if (!a && !b) return { txt: "—", cls: "" };
  if (!b) return { txt: "new", cls: chipCls(1, good) };
  const p = Math.round(((a - b) / Math.abs(b)) * 100);
  return { txt: (p > 0 ? "+" : p < 0 ? "−" : "") + Math.abs(p) + "%", cls: chipCls(p, good) };
}
function dltAbs(a, b, good) { const p = Math.round(a - b); return { txt: (p > 0 ? "+" : p < 0 ? "−" : "") + Math.abs(p), cls: chipCls(p, good) }; }

/* ---------- screen state ---------- */
const S = {
  anchor: "month",
  L: { type: "all", acc: "all", period: "all" },
  A: null, method: "same", cursor: null,
  weekOff: 0, weekMode: "same", weekDay: null,
  cat: { id: null, group: "note", filter: null, sort: "new", showAll: false },
};

/* ---------- pure logic ---------- */
const isReal = (t) => !t.kind && t.type !== "transfer"; // same rule the app's analysis uses (ce())
const sum = (l) => l.reduce((s, t) => s + t.amount, 0);
const rangeList = (j0, j1) => TX.filter((t) => isReal(t) && t.jd >= j0 && t.jd <= j1);
const monthList = (o, d0, d1) => rangeList(jdOf({ y: o.y, m: o.m, d: d0 }), jdOf({ y: o.y, m: o.m, d: d1 }));

function stats(list, days) {
  const ex = list.filter((t) => t.type === "expense"), inc = list.filter((t) => t.type === "income");
  const exp = sum(ex), incT = sum(inc);
  const act = new Set(ex.map((t) => t.jd)).size;
  let big = null;
  ex.forEach((t) => { if (!big || t.amount > big.amount) big = t; });
  return {
    exp, inc: incT, net: incT - exp, nExp: ex.length, nInc: inc.length,
    avgBill: ex.length ? exp / ex.length : 0, big, active: act, days,
    noSpend: Math.max(0, days - act), perDay: days ? exp / days : 0,
    rate: incT > 0 ? ((incT - exp) / incT) * 100 : null, list: ex,
  };
}
function catTotals(list, count) {
  const o = {};
  list.forEach((t) => { if (t.type === "expense") o[t.categoryId] = (o[t.categoryId] || 0) + (count ? 1 : t.amount); });
  return o;
}

/* Month context: current month runs to today, past months run to their last day (same as app's bt()) */
function monthCtx(o) {
  const cur = sameMonth(o, today), len = he(o.y, o.m), N = cur ? today.d : len;
  const pv = prevMonth(o), plen = he(pv.y, pv.m), Np = Math.min(N, plen);
  return {
    o, pv, cur, len, N, plen, Np,
    A: stats(monthList(o, 1, N), N),
    Bsame: stats(monthList(pv, 1, Np), Np),
    Bfull: stats(monthList(pv, 1, plen), plen),
  };
}
function mix(a, b, f) { const o = {}; Object.keys({ ...a, ...b }).forEach((k) => (o[k] = [f(a[k] || 0), f(b[k] || 0)])); return o; }

/* Four ways to compare this month with the previous one */
function methodView(ctx, method) {
  const { A, Bsame, Bfull, N, len, plen, Np } = ctx;
  const mn = W[ctx.o.m - 1].en, pn = W[ctx.pv.m - 1].en;
  const row = (label, a, b, f, good, kind) => ({ label, a, b, f, good, kind });
  let v;
  if (method === "same") {
    const B = Bsame;
    v = {
      desc: `Days 1–${N} of ${mn} against days 1–${Np} of ${pn}. The same number of days on each side.`,
      head: ["This month", pn + " 1–" + Np],
      cards: [["Income", A.inc, B.inc, "up"], ["Expense", A.exp, B.exp, "down"], ["Net", A.net, B.net, "up"]],
      rows: [
        row("Income", A.inc, B.inc, fmt0, "up"), row("Expense", A.exp, B.exp, fmt0, "down"),
        row("Net", A.net, B.net, fmtS, "up"), row("Savings rate", A.rate, B.rate, fmtP, "up", "pts"),
        row("Spent per day", A.perDay, B.perDay, fmt0, "down"), row("Bills", A.nExp, B.nExp, num, null),
        row("Average bill", A.avgBill, B.avgBill, fmt0, null),
        row("Biggest bill", A.big ? A.big.amount : 0, B.big ? B.big.amount : 0, fmt0, null),
        row("Spending days", A.active, B.active, num, null), row("No-spend days", A.noSpend, B.noSpend, num, "up"),
      ],
      catA: catTotals(A.list), catB: catTotals(B.list), eA: A.exp, eB: B.exp, unit: "",
    };
  } else if (method === "full") {
    const B = Bfull;
    v = {
      desc: `Days 1–${N} of ${mn} against all ${plen} days of ${pn}. Shows how far into last month's total you already are.`,
      head: ["This month", pn + " full"],
      cards: [["Income", A.inc, B.inc, "up"], ["Expense", A.exp, B.exp, "down"], ["Net", A.net, B.net, "up"]],
      rows: [
        row("Income", A.inc, B.inc, fmt0, "up"), row("Expense", A.exp, B.exp, fmt0, "down"),
        row("Net", A.net, B.net, fmtS, "up"), row("Bills", A.nExp, B.nExp, num, null),
        row("Average bill", A.avgBill, B.avgBill, fmt0, null),
        row("Biggest bill", A.big ? A.big.amount : 0, B.big ? B.big.amount : 0, fmt0, null),
      ],
      progress: ctx.cur && B.exp ? { used: A.exp / B.exp, left: len - N, pn } : null,
      catA: catTotals(A.list), catB: catTotals(B.list), eA: A.exp, eB: B.exp, unit: "",
    };
  } else if (method === "perday") {
    const B = Bfull;
    v = {
      desc: `Everything divided by days, so months of different length compare fairly: ${N} days of ${mn} against ${plen} days of ${pn}.`,
      head: ["This month", pn],
      cards: [["Income/day", A.inc / N, B.inc / plen, "up"], ["Expense/day", A.perDay, B.perDay, "down"], ["Net/day", A.net / N, B.net / plen, "up"]],
      rows: [
        row("Spent per day", A.perDay, B.perDay, fmt0, "down"), row("Income per day", A.inc / N, B.inc / plen, fmt0, "up"),
        row("Net per day", A.net / N, B.net / plen, fmtS, "up"), row("Bills per day", A.nExp / N, B.nExp / plen, (x) => x.toFixed(1), null),
        row("Average bill", A.avgBill, B.avgBill, fmt0, null),
        row("Spending days", (A.active / N) * 100, (B.active / plen) * 100, (x) => Math.round(x) + "%", null, "pts"),
      ],
      catA: Object.fromEntries(Object.entries(catTotals(A.list)).map(([k, x]) => [k, x / N])),
      catB: Object.fromEntries(Object.entries(catTotals(Bfull.list)).map(([k, x]) => [k, x / plen])),
      eA: A.perDay, eB: B.perDay, unit: "/day",
    };
  } else {
    const B = Bfull, pe = (A.exp / N) * len, pb = (A.nExp / N) * len;
    v = {
      desc: ctx.cur
        ? `Spending so far ÷ ${N} days × ${len} days gives a month-end estimate, compared with all of ${pn}. Income counts what has arrived so far.`
        : `${mn} is finished, so the estimate equals the real total. Compared with all of ${pn}.`,
      head: ["Estimate", pn + " full"],
      cards: [["Income so far", A.inc, B.inc, "up"], ["Expense est.", pe, B.exp, "down"], ["Net est.", A.inc - pe, B.net, "up"]],
      rows: [
        row("Expense (estimate)", pe, B.exp, fmt0, "down"), row("Bills (estimate)", pb, B.nExp, (x) => Math.round(x), null),
        row("Spent per day", A.perDay, B.perDay, fmt0, "down"), row("Income so far", A.inc, B.inc, fmt0, "up"),
        row("Net (estimate)", A.inc - pe, B.net, fmtS, "up"),
      ],
      catA: Object.fromEntries(Object.entries(catTotals(A.list)).map(([k, x]) => [k, (x / N) * len])),
      catB: catTotals(Bfull.list), eA: pe, eB: B.exp, unit: "",
    };
  }
  v.mn = mn; v.pn = pn; v.method = method;
  return v;
}

/* Week context. Week = Monday..Sunday. */
function weekCtx(off, mode) {
  const dm = monDow(today);
  const start = addDays(today, -dm + off * 7), pStart = addDays(start, -7);
  const curDays = off === 0 ? dm + 1 : 7;
  const prevDays = off === 0 && mode === "same" ? curDays : 7;
  const sj = jdOf(start), pj = jdOf(pStart);
  const day = (j0, i) => {
    const j = j0 + i, l = rangeList(j, j);
    return { date: ft(j), jd: j, exp: sum(l.filter((t) => t.type === "expense")), inc: sum(l.filter((t) => t.type === "income")), n: l.filter((t) => t.type === "expense").length, future: j > todayJd };
  };
  const cd = Array.from({ length: 7 }, (_, i) => day(sj, i)), pd = Array.from({ length: 7 }, (_, i) => day(pj, i));
  return {
    off, mode, start, end: addDays(start, 6), pStart, curDays, prevDays, cd, pd,
    A: stats(rangeList(sj, sj + curDays - 1), curDays),
    B: stats(rangeList(pj, pj + prevDays - 1), prevDays),
    BfullWeek: stats(rangeList(pj, pj + 6), 7),
  };
}
function weekTotal(off) { const s = jdOf(addDays(today, -monDow(today) + off * 7)); return sum(rangeList(s, s + 6).filter((t) => t.type === "expense")); }

/* Category overview */
function catOverview(catId, o) {
  const ctx = monthCtx(o);
  const all = monthList(o, 1, ctx.N).filter((t) => t.type === "expense");
  const bills = all.filter((t) => t.categoryId === catId);
  const prev = monthList(ctx.pv, 1, ctx.Np).filter((t) => t.type === "expense" && t.categoryId === catId);
  const total = sum(bills), monthExp = sum(all);
  const s = stats(bills, ctx.N);
  const sorted = [...bills].sort((a, b) => a.amount - b.amount);
  const byDow = Array(7).fill(0);
  bills.forEach((t) => (byDow[dowOf(t.date)] += t.amount));
  const busiest = byDow.indexOf(Math.max(...byDow));
  return { ctx, bills, prev, total, monthExp, share: monthExp ? (total / monthExp) * 100 : 0, s, small: sorted[0] || null, big: sorted[sorted.length - 1] || null, busiest: bills.length ? busiest : null, byDow };
}
const normNote = (n) => (n || "").trim().toLowerCase() || "(no note)";
function tiers(bills) {
  const a = bills.map((t) => t.amount).sort((x, y) => x - y);
  if (a.length < 6) return null;
  const nice = (x) => (x < 100 ? Math.round(x / 5) * 5 : Math.round(x / 10) * 10);
  const q1 = nice(a[Math.floor(a.length / 3)]), q2 = nice(a[Math.floor((2 * a.length) / 3)]);
  return q1 < q2 ? { q1, q2 } : null;
}
function groupKey(t, g, tr) {
  if (g === "note") return normNote(t.note);
  if (g === "account") return t.accountId;
  if (g === "weekday") return String(monDow(t.date));
  if (g === "size") return tr ? (t.amount < tr.q1 ? "0" : t.amount < tr.q2 ? "1" : "2") : "0";
  if (g === "day") return String(t.date.d);
  return "";
}

/* ================= 1. LEDGER ================= */
/* ================= 1. LEDGER ================= */
const accMatch = (t) => S.L.acc === "all" || t.accountId === S.L.acc || (t.type === "transfer" && t.toAccountId === S.L.acc);
const periodMatch = (t) => { const p = S.L.period; if (p === "all") return true; const m = p === "this" ? today : prevMonth(today); return t.date.y === m.y && t.date.m === m.m; };
function effect(t, acc) { // signed effect of a row on one account (acc = "all" -> transfers are neutral)
  if (t.type === "transfer") { if (acc === "all") return 0; return (t.toAccountId === acc ? t.amount : 0) - (t.accountId === acc ? t.amount : 0); }
  return t.type === "income" ? t.amount : -t.amount;
}
function txRow(t) {
  const acc = S.L.acc, showBal = acc !== "all";
  const bal = showBal ? '<div class="tx-bal">Bal ' + fmt(BAL.after[t.id][acc]) + "</div>" : "";
  if (t.type === "transfer") {
    const a = accOf(t.accountId), b = accOf(t.toAccountId), e = effect(t, acc);
    const amt = showBal ? '<div class="tx-amt ' + (e >= 0 ? "in" : "out") + '">' + (e >= 0 ? "+" : "−") + fmt(t.amount) + "</div>" : '<div class="tx-amt transfer neutral">' + fmt(t.amount) + "</div>";
    return '<div class="tx-row" data-a="txedit" data-v="' + t.id + '" style="cursor:pointer;"><div class="cat-tile" style="width:42px;height:42px;background:rgba(76,124,224,.15);color:#4C7CE0;margin:0;flex-shrink:0">' + ic("refresh", 20) + '</div><div class="tx-mid"><div class="tx-name">' + esc(t.note || "Transfer") + '</div><div class="tx-sub">' + a.name + " → " + b.name + " · " + de(t.date) + '</div></div><div class="tx-right">' + amt + bal + "</div></div>";
  }
  const c = catOf(t.categoryId), a = accOf(t.accountId), inc = t.type === "income";
  return '<div class="tx-row" data-a="txedit" data-v="' + t.id + '" style="cursor:pointer;">' + catTile(c, 42) + '<div class="tx-mid"><div class="tx-name">' + esc(t.note || c.name) + (t.kind ? '<span class="n-tag">Loan</span>' : "") + '</div><div class="tx-sub">' + c.name + " · " + a.name + " · " + de(t.date) + '</div></div><div class="tx-right"><div class="tx-amt ' + (inc ? "in" : "out") + '">' + (inc ? "+" : "−") + fmt(t.amount) + "</div>" + bal + "</div></div>";
}
function ledgerCards(rows) {
  const L = S.L, acc = L.acc, N = rows.length;
  const ex = rows.filter((t) => t.type === "expense"), inc = rows.filter((t) => t.type === "income"), tr = rows.filter((t) => t.type === "transfer");
  const card = (l, v, c, s) => '<div class="insight-card"><div class="il">' + l + '</div><div class="iv ' + c + '">' + v + "</div>" + (s ? '<div class="ich mute">' + s + "</div>" : "") + "</div>";
  let h;
  if (L.type === "expense") h = card("Bills", N, "ink") + card("Total spent", "−" + fmt0(sum(rows)), "out") + card("Average", fmt0(N ? sum(rows) / N : 0), "ink", "per bill");
  else if (L.type === "income") h = card("Entries", N, "ink") + card("Total received", "+" + fmt0(sum(rows)), "in") + card("Average", fmt0(N ? sum(rows) / N : 0), "ink", "per entry");
  else if (L.type === "transfer" && acc === "all") h = card("Transfers", N, "ink") + card("Total moved", fmt0(sum(rows)), "tr") + card("Largest", fmt0(N ? Math.max(...rows.map((t) => t.amount)) : 0), "ink");
  else if (L.type === "transfer") h = card("Transfers", N, "ink") + card("Moved in", "+" + fmt0(sum(tr.filter((t) => t.toAccountId === acc))), "in") + card("Moved out", "−" + fmt0(sum(tr.filter((t) => t.accountId === acc))), "out");
  else if (acc === "all") h = card("Rows", N, "ink", tr.length + " transfers") + card("Income", "+" + fmt0(sum(inc)), "in") + card("Expense", "−" + fmt0(sum(ex)), "out");
  else {
    const inn = sum(inc) + sum(tr.filter((t) => t.toAccountId === acc)), out = sum(ex) + sum(tr.filter((t) => t.accountId === acc));
    h = card("Balance now", fmt0(balNow(acc)), "ink", accOf(acc).name) + card("In", "+" + fmt0(inn), "in", "income + transfers in") + card("Out", "−" + fmt0(out), "out", "spent + transfers out");
  }
  return '<div class="insight-grid">' + h + "</div>";
}
function renderLedger() {
  refresh();
  const L = S.L;
  $("accScroll").innerHTML = accCards();

  const base = TX.filter((t) => accMatch(t) && periodMatch(t));
  const cnt = { all: base.length };
  ["expense", "income", "transfer"].forEach((k) => (cnt[k] = base.filter((t) => t.type === k).length));
  $("typeTabs").innerHTML = [["all", "All", ""], ["expense", "Expenses", "exp"], ["income", "Income", "inc"], ["transfer", "Transfers", "trf"]].map(([k, l, c]) => '<div class="tab ' + c + (L.type === k ? " active" : "") + '" role="tab" aria-selected="' + (L.type === k) + '" tabindex="0" data-a="type" data-v="' + k + '">' + l + "<small>" + cnt[k] + "</small></div>").join("");
  $("ledgerChips").innerHTML = '<div class="chip ' + (L.acc === "all" ? "active" : "") + '" tabindex="0" data-a="acc" data-v="all">All accounts</div>' + X.state.accounts.map((a) => '<div class="chip ' + (L.acc === a.id ? "active" : "") + '" tabindex="0" data-a="acc" data-v="' + a.id + '">' + ic(a.icon, 14) + a.name + "</div>").join("");
  $("periodSeg").innerHTML = [["all", "All time"], ["this", "This month"], ["prev", "Last month"]].map(([k, l]) => '<button type="button" class="' + (L.period === k ? "on" : "") + '" data-a="period" data-v="' + k + '">' + l + "</button>").join("");
  const tl = { all: "All types", expense: "Expenses", income: "Income", transfer: "Transfers" }[L.type];
  $("sumLabel").innerHTML = "Showing <b>" + tl + "</b> · <b>" + (L.acc === "all" ? "all accounts" : accOf(L.acc).name) + "</b>";

  const rows = base.filter((t) => L.type === "all" || t.type === L.type).sort((a, b) => b.jd - a.jd || (b.id > a.id ? 1 : -1));
  $("ledgerSummary").innerHTML = ledgerCards(rows);
  if (!rows.length) {
    const what = { all: "transactions", expense: "expenses", income: "income", transfer: "transfers" }[L.type];
    $("ledgerList").innerHTML = '<div class="empty"><div class="ic-circle">' + ic("ledger", 22) + "</div>No " + what + (L.acc === "all" ? "" : " for " + accOf(L.acc).name) + " in this period.<br>Try another filter above.</div>";
    return;
  }
  const groups = [], by = {};
  rows.forEach((t) => { (by[t.jd] || (by[t.jd] = (groups.push({ date: t.date, items: [] }), groups[groups.length - 1]))).items.push(t); });
  $("ledgerList").innerHTML = groups.map((g) => {
    const allTr = g.items.every((t) => t.type === "transfer");
    let tot;
    if (L.acc === "all" && allTr) tot = { txt: fmt(sum(g.items)), cls: "tr" };
    else { const v = g.items.reduce((s, t) => s + effect(t, L.acc), 0); tot = { txt: (v >= 0 ? "+" : "−") + fmt(Math.abs(v)), cls: v >= 0 ? "in" : "out" }; }
    return '<div class="day-group"><div class="day-group-head"><div class="day-group-title"><span class="amh">' + WD_AM[dowOf(g.date)] + '</span> · <span class="amh">' + W[g.date.m - 1].am + "</span> " + g.date.d + " · " + g.date.y + '</div><div class="day-group-total ' + tot.cls + '">' + tot.txt + '</div></div><div class="day-group-body">' + g.items.map(txRow).join("") + "</div></div>";
  }).join("");
}
/* ================= shared + 3. MONTH ================= */
/* ================= shared analysis components ================= */
function cmpTable(head, rows) {
  return '<div class="card n-cmp"><div class="hd"><span></span><span>' + head[0] + "</span><span>" + head[1] + "</span><span>Change</span></div>" + rows.map((r) => {
    const d = dlt(r.a, r.b, r.good, r.kind);
    return '<div class="rw"><span class="l">' + r.label + "</span><span>" + r.f(r.a) + '</span><span class="p">' + r.f(r.b) + '</span><span><span class="n-chip ' + d.cls + '">' + d.txt + "</span></span></div>";
  }).join("") + "</div>";
}
function statCard(l, v, c, cls, sub) { return '<div class="n-stat"><div class="l">' + l + '</div><div class="v">' + v + '</div><div class="c ' + (cls || "") + '">' + c + (sub ? " " : "") + (sub || "") + "</div></div>"; }
function insightList(list) {
  return '<div class="card perspective-card">' + (list.length ? list.map((x) => '<div class="perspective-insight"><div class="perspective-dot"></div><div>' + x + "</div></div>").join("") : '<div class="perspective-empty">Not enough data yet.</div>') + "</div>";
}
function moversCard(catA, catB, o) {
  const keys = [...new Set([...Object.keys(catA), ...Object.keys(catB)])];
  const items = keys.map((k) => ({ k, a: catA[k] || 0, b: catB[k] || 0, d: (catA[k] || 0) - (catB[k] || 0) })).filter((x) => Math.abs(x.d) >= 0.5).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 5);
  if (!items.length) return '<div class="card"><div class="n-empty-sm">No category changes to show.</div></div>';
  const mx = Math.max(...items.map((x) => Math.abs(x.d)));
  return '<div class="card" style="padding:6px 14px">' + items.map((x) => {
    const c = catOf(x.k), up = x.d > 0, w = Math.max(4, (Math.abs(x.d) / mx) * 50), p = dlt(x.a, x.b);
    return '<div class="n-mover" data-a="cat" data-v="' + x.k + '" tabindex="0">' + catTile(c, 30) + '<div style="min-width:0"><div class="nm">' + c.name + '</div><div class="sb">' + fmt0(x.a) + (o.unit || "") + " now · " + fmt0(x.b) + (o.unit || "") + " " + o.then + '</div><div class="n-dbar"><u></u><i class="' + (up ? "up" : "dn") + '" style="' + (up ? "left:50%;width:" + w + "%" : "left:" + (50 - w) + "%;width:" + w + "%") + '"></i></div></div><div class="dv ' + (up ? "up" : "dn") + '">' + (up ? "+" : "−") + fmt0(Math.abs(x.d)) + "<small>" + p.txt + "</small></div></div>";
  }).join("") + "</div>";
}
const niceMax = (v) => { v = v || 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };

/* ================= 3. MONTH VS MONTH ================= */
let CM = null; // chart geometry for the cursor
function cumArr(o, upto) {
  const a = Array(upto + 1).fill(0);
  monthList(o, 1, upto).forEach((t) => { if (t.type === "expense") a[t.date.d] += t.amount; });
  const out = []; let s = 0;
  for (let d = 1; d <= upto; d++) { s += a[d]; out.push(s); }
  return out;
}
function cumChart(ctx, v) {
  const cur = cumArr(ctx.o, ctx.N), prv = cumArr(ctx.pv, ctx.plen);
  const proj = ctx.cur && ctx.N < ctx.len ? (cur[ctx.N - 1] / ctx.N) * ctx.len : null;
  const ymax = niceMax(Math.max(prv[prv.length - 1], cur[cur.length - 1], proj || 0));
  const Wd = 340, H = 178, l = 36, r = 10, t = 10, b = 22, xmax = Math.max(ctx.len, ctx.plen);
  const X = (d) => l + ((d - 1) / (xmax - 1)) * (Wd - l - r), Y = (val) => t + (1 - val / ymax) * (H - t - b);
  const path = (arr) => arr.map((val, i) => (i ? "L" : "M") + X(i + 1).toFixed(1) + " " + Y(val).toFixed(1)).join("");
  let g = "";
  for (let i = 0; i <= 4; i++) { const yy = Y((ymax * i) / 4); g += '<line x1="' + l + '" x2="' + (Wd - r) + '" y1="' + yy + '" y2="' + yy + '" style="stroke:var(--line);stroke-width:1"/><text class="n-svg-t" x="' + (l - 5) + '" y="' + (yy + 3) + '" text-anchor="end">' + kf((ymax * i) / 4) + "</text>"; }
  [1, 5, 10, 15, 20, 25, xmax].filter((d, i, a) => d <= xmax && a.indexOf(d) === i).forEach((d) => (g += '<text class="n-svg-t" x="' + X(d) + '" y="' + (H - 6) + '" text-anchor="middle">' + d + "</text>"));
  const area = path(cur) + "L" + X(ctx.N) + " " + Y(0) + "L" + X(1) + " " + Y(0) + "Z";
  g += '<path d="' + area + '" style="fill:var(--accent);opacity:.1"/>';
  g += '<path d="' + path(prv) + '" style="fill:none;stroke:var(--ink-soft);stroke-width:1.8;stroke-dasharray:5 4;opacity:.8"/>';
  if (proj != null) g += '<path d="M' + X(ctx.N) + " " + Y(cur[ctx.N - 1]) + "L" + X(ctx.len) + " " + Y(proj) + '" style="fill:none;stroke:var(--accent);stroke-width:2;stroke-dasharray:1.5 4;stroke-linecap:round"/><circle cx="' + X(ctx.len) + '" cy="' + Y(proj) + '" r="3" style="fill:var(--surface);stroke:var(--accent);stroke-width:1.8"/>';
  g += '<path d="' + path(cur) + '" style="fill:none;stroke:var(--accent);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round"/>';
  g += '<line id="cmLine" y1="' + t + '" y2="' + (H - b) + '" style="stroke:var(--ink);stroke-width:1;opacity:.5"/><circle id="cmDa" r="4" style="fill:var(--accent);stroke:var(--surface);stroke-width:2"/><circle id="cmDb" r="3.6" style="fill:var(--ink-soft);stroke:var(--surface);stroke-width:2"/>';
  CM = { cur, prv, X, Y, xmax, Wd, l, r, ctx, v, proj };
  S.cursor = S.cursor == null ? ctx.N : Math.min(S.cursor, xmax);
  return '<div class="n-chartcard"><div class="ttl"><b>Cumulative spending</b><span>Drag across the chart</span></div><svg id="cmSvg" viewBox="0 0 ' + Wd + " " + H + '" role="img" aria-label="Cumulative spending, this month against last month">' + g + '</svg><div class="n-legend"><span><i></i>' + v.mn + '</span><span><i class="d"></i>' + v.pn + "</span>" + (proj != null ? '<span><i class="p"></i>Estimate to month-end</span>' : "") + '</div><div class="n-readout" id="cmRead"></div></div>';
}
function setCursor(d) {
  if (!CM) return;
  d = Math.max(1, Math.min(CM.xmax, d)); S.cursor = d;
  const { cur, prv, X, Y, ctx, v } = CM, a = d <= ctx.N ? cur[d - 1] : null, b = d <= ctx.plen ? prv[d - 1] : null;
  const line = $("cmLine"), da = $("cmDa"), db = $("cmDb"); if (!line) return;
  line.setAttribute("x1", X(d)); line.setAttribute("x2", X(d));
  if (a != null) { da.setAttribute("cx", X(d)); da.setAttribute("cy", Y(a)); da.style.display = ""; } else da.style.display = "none";
  if (b != null) { db.setAttribute("cx", X(d)); db.setAttribute("cy", Y(b)); db.style.display = ""; } else db.style.display = "none";
  let txt = "Day " + d + " · " + v.mn + " <b>" + (a == null ? "—" : fmt0(a)) + "</b> · " + v.pn + " <b>" + (b == null ? "—" : fmt0(b)) + "</b>";
  if (a != null && b != null) { const df = a - b, p = dlt(a, b); txt += "<br>" + (df <= 0 ? "Behind" : "Ahead of") + " last month by <b>" + fmt0(Math.abs(df)) + "</b> (" + p.txt + ")"; }
  else if (a == null && CM.proj != null) txt += "<br>Estimated month-end: <b>" + fmt0(CM.proj) + "</b>";
  $("cmRead").innerHTML = txt;
}
function trendMonths(o) { const l = []; let m = o; for (let i = 0; i < 6; i++) { l.unshift(m); m = prevMonth(m); } return l; }
function monthTrend(o) {
  const ms = trendMonths(o).map((m) => { const cur = sameMonth(m, today), len = cur ? today.d : he(m.y, m.m), s = stats(monthList(m, 1, len), len); return { m, cur, s }; });
  const mx = Math.max(...ms.map((x) => Math.max(x.s.inc, x.s.exp)), 1);
  const done = ms.filter((x) => !x.cur && !sameMonth(x.m, S.A)), avg = done.length ? done.reduce((s, x) => s + x.s.exp, 0) / done.length : 0;
  return '<div class="n-chartcard"><div class="ttl"><b>Last 6 months</b><span>Tap a month to open it</span></div><div class="n-trend">' + ms.map((x) => {
    const sel = sameMonth(x.m, S.A);
    return '<div class="col' + (sel ? " sel" : "") + (x.cur ? " part" : "") + '" tabindex="0" data-a="month" data-v="' + x.m.y + "-" + x.m.m + '"><div class="v">' + kf(x.s.exp) + '</div><div class="pr"><i class="inc" style="height:' + Math.max(2, (x.s.inc / mx) * 70) + 'px"></i><i class="exp" style="height:' + Math.max(2, (x.s.exp / mx) * 70) + 'px"></i></div><div class="t">' + W[x.m.m - 1].en.slice(0, 8) + '</div><div class="n ' + (x.s.net >= 0 ? "pos" : "neg") + '">' + (x.s.net >= 0 ? "+" : "−") + kf(Math.abs(x.s.net)) + "</div></div>";
  }).join("") + '</div><div class="n-legend"><span><i style="border-color:var(--good)"></i>Income</span><span><i style="border-color:var(--danger)"></i>Expense</span><span>Number on top: expense. Under the name: net</span></div><div class="n-readout">Average spending of the other completed months: <b>' + fmt0(avg) + "</b>. Hatched bar is the month so far.</div></div>";
}
function nextN(o, n) { let m = o; for (let i = 0; i < n; i++) m = nextMonth(m); return m; }
function monthInsights(ctx, v) {
  const out = [], { A, Bsame, Bfull, N, len } = ctx;
  const p = dlt(v.eA, v.eB), pc = v.eB ? Math.round(((v.eA - v.eB) / v.eB) * 100) : 0;
  const when = { same: `over the same ${ctx.Np} days`, full: `compared with all of ${v.pn}`, perday: "per day", projected: `at the estimated month-end` }[v.method];
  if (v.eB || v.eA) out.push(`Spending is <b>${Math.abs(pc)}% ${pc <= 0 ? "lower" : "higher"}</b> than ${v.pn} ${when} (${pc <= 0 ? "−" : "+"}${fmt0(Math.abs(v.eA - v.eB))}${v.unit}).`);
  const keys = [...new Set([...Object.keys(v.catA), ...Object.keys(v.catB)])].map((k) => ({ k, d: (v.catA[k] || 0) - (v.catB[k] || 0) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
  if (keys[0] && Math.abs(keys[0].d) >= 1) out.push(`<b>${catOf(keys[0].k).name}</b> is the biggest change: ${keys[0].d > 0 ? "up" : "down"} ${fmt0(Math.abs(keys[0].d))}${v.unit}.`);
  if (ctx.cur && v.method !== "projected" && N < len) { const pe = A.perDay * len; out.push(`At ${fmt0(A.perDay)} a day you are on track for <b>${fmt0(pe)}</b> by month-end${Bfull.exp ? " (" + (pe >= Bfull.exp ? "+" : "−") + Math.abs(Math.round(((pe - Bfull.exp) / Bfull.exp) * 100)) + "% vs " + v.pn + ")" : ""}.`); }
  const byD = Array(7).fill(0), cnt = Array(7).fill(0);
  A.list.forEach((t) => (byD[dowOf(t.date)] += t.amount));
  for (let d = 1; d <= N; d++) cnt[dowOf({ y: ctx.o.y, m: ctx.o.m, d })]++;
  let bi = -1, bv = 0; for (let i = 0; i < 7; i++) if (cnt[i] && byD[i] / cnt[i] > bv) { bv = byD[i] / cnt[i]; bi = i; }
  if (bi >= 0) out.push(`<b>${WDL[bi]}</b> is your most expensive weekday, averaging ${fmt0(bv)}.`);
  if (A.rate != null) out.push(`You kept <b>${Math.round(A.rate)}%</b> of income so far${Bsame.rate != null ? " (" + Math.round(Bsame.rate) + "% over the same days of " + v.pn + ")" : ""}.`);
  out.push(`<b>${A.noSpend}</b> no-spend ${A.noSpend === 1 ? "day" : "days"} so far, against ${Bsame.noSpend} in ${v.pn}'s first ${ctx.Np}.`);
  return out;
}
function renderMonth() {
  if (!S.A) S.A = { y: today.y, m: today.m };
  const ctx = monthCtx(S.A), v = methodView(ctx, S.method);
  const cardsHtml = '<div class="insight-grid">' + v.cards.map(([l, a, b, good]) => { const d = dlt(a, b, good); return '<div class="insight-card"><div class="il">' + l + '</div><div class="iv ' + (l.startsWith("Income") ? "in" : l.startsWith("Expense") ? "out" : a >= 0 ? "in" : "out") + '">' + (l.startsWith("Net") ? fmtS(a) : fmt0(a)) + '</div><div class="ich ' + (d.cls === "good" ? "in" : d.cls === "bad" ? "out" : "") + '">' + d.txt + " vs " + W[ctx.pv.m - 1].am + "</div></div>"; }).join("") + "</div>";
  const methods = [["same", "Same dates"], ["full", "Whole month"], ["perday", "Per day"], ["projected", "Projected"]];
  let prog = "";
  if (v.progress) { const u = Math.round(v.progress.used * 100); prog = '<div class="n-progress">You have used <b>' + u + "%</b> of " + v.pn + "'s total spending<div class=\"bar\"><i style=\"width:" + Math.min(100, u) + '%"></i></div><div class="s">' + v.progress.left + " days left in " + v.mn + (u >= 100 ? ". Already past last month's total." : ".") + "</div></div>"; }
  $("sec-month").innerHTML = '<h3>Month vs month</h3><div class="sub">Pick how to compare ' + v.mn + " with " + v.pn + '.</div><div class="tabs n-methods" role="tablist">' + methods.map(([k, l]) => '<div class="tab' + (S.method === k ? " active" : "") + '" role="tab" tabindex="0" data-a="method" data-v="' + k + '">' + l + "</div>").join("") + '</div><div class="analysis-method" style="padding:0 2px 10px">' + v.desc + "</div>" + cardsHtml + prog + cumChart(ctx, v) + cmpTable(v.head, v.rows) +
    '<div class="sect" style="margin:16px 0 8px"><h3>What changed by category</h3></div>' + moversCard(v.catA, v.catB, { unit: v.unit, then: v.pn }) + '<div style="height:12px"></div>' + monthTrend(S.A) +
    '<div class="sect" style="margin:16px 0 8px"><h3>Insights</h3></div>' + insightList(monthInsights(ctx, v));
  setCursor(S.cursor);
}
/* ================= 2. WEEKLY (Monday start) ================= */
function renderWeekly() {
  const off = S.weekOff, c = weekCtx(off, S.weekMode), { A, B } = c;
  const part = off === 0 && c.curDays < 7;
  const lbl = off === 0 ? "Current week" : off === -1 ? "Last week" : -off + " weeks ago";
  const span = c.curDays === 1 ? "Mon" : "Mon–" + WDM3[c.curDays - 1];
  const vs = part && S.weekMode === "same" ? "same days last week (" + span + ")" : "last week";
  const dp = dlt(A.exp, B.exp, "down");
  const mx = Math.max(1, ...c.cd.map((x) => x.exp), ...c.pd.map((x) => x.exp));
  const bars = c.cd.map((x, i) => {
    const p = c.pd[i], skip = part && S.weekMode === "same" && i >= c.curDays;
    return '<div class="n-wk-col' + (x.jd === todayJd ? " today" : "") + (x.future ? " future" : "") + (S.weekDay === i ? " sel" : "") + '" tabindex="0" role="button" aria-label="' + WDML[i] + '" data-a="wkday" data-v="' + i + '"><div class="vl">' + (x.exp ? kf(x.exp) : "") + '</div><div class="n-wk-pair"><i class="prv' + (skip ? " skip" : "") + '" style="height:' + Math.max(2, (p.exp / mx) * 100) + '%"></i><i class="cur" style="height:' + Math.max(2, (x.exp / mx) * 100) + '%"></i></div><div class="dn">' + WDM3[i] + "</div></div>";
  }).join("");
  let read = "Tap a day for details. Faded bars are last week.";
  if (S.weekDay != null) { const x = c.cd[S.weekDay], p = c.pd[S.weekDay]; read = "<b>" + WDML[S.weekDay] + " " + de(x.date) + "</b>" + (x.future ? " · not yet" : " · " + fmt0(x.exp) + " across " + x.n + " bills") + "<br>Last week's " + WDM3[S.weekDay] + ": " + fmt0(p.exp) + " across " + p.n + " bills"; }
  const seg = part ? '<div class="n-seg" style="margin-top:12px"><button type="button" class="' + (S.weekMode === "same" ? "on" : "") + '" data-a="wkmode" data-v="same">Same days (' + span + ')</button><button type="button" class="' + (S.weekMode === "full" ? "on" : "") + '" data-a="wkmode" data-v="full">Full last week</button></div>' : "";
  const best = (days, n) => days.slice(0, n).reduce((a, x) => (x.exp > (a ? a.exp : -1) ? x : a), null);
  const bd = best(c.cd, c.curDays), bdp = best(c.pd, c.prevDays);
  const bigN = (s) => (s.big ? fmt0(s.big.amount) : "—");
  const stats6 = statCard("Spent", fmt0(A.exp), dlt(A.exp, B.exp, "down").txt, dlt(A.exp, B.exp, "down").cls.replace("good", "good"), "") +
    statCard("Daily average", fmt0(A.perDay), dlt(A.perDay, B.perDay, "down").txt, dlt(A.perDay, B.perDay, "down").cls, "") +
    statCard("Biggest day", bd && bd.exp ? fmt0(bd.exp) : "—", bd && bd.exp ? WDM3[c.cd.indexOf(bd)] + " · last wk " + (bdp ? fmt0(bdp.exp) : "—") : "", "", "") +
    statCard("No-spend days", A.noSpend + " of " + c.curDays, dltAbs(A.noSpend, B.noSpend, "up").txt + " vs " + B.noSpend, dltAbs(A.noSpend, B.noSpend, "up").cls, "") +
    statCard("Bills", A.nExp, dltAbs(A.nExp, B.nExp).txt + " vs " + B.nExp, "", "") +
    statCard("Biggest bill", bigN(A), A.big ? esc(A.big.note || catOf(A.big.categoryId).name) : "", "", "");
  const wk = [];
  if (A.exp || B.exp) wk.push(`Spending is <b>${Math.abs(Math.round(((A.exp - B.exp) / (B.exp || 1)) * 100))}% ${A.exp <= B.exp ? "lower" : "higher"}</b> than ${vs} (${A.exp <= B.exp ? "−" : "+"}${fmt0(Math.abs(A.exp - B.exp))}).`);
  if (bd && bd.exp) wk.push(`Your biggest day is <b>${WDML[c.cd.indexOf(bd)]}</b> at ${fmt0(bd.exp)}${bdp && bdp.exp ? "; last week it was " + WDML[c.pd.indexOf(bdp)] + " at " + fmt0(bdp.exp) : ""}.`);
  const mvs = Object.keys({ ...catTotals(A.list), ...catTotals(B.list) }).map((k) => ({ k, d: (catTotals(A.list)[k] || 0) - (catTotals(B.list)[k] || 0) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d))[0];
  if (mvs && Math.abs(mvs.d) >= 1) wk.push(`<b>${catOf(mvs.k).name}</b> moved most: ${mvs.d > 0 ? "up" : "down"} ${fmt0(Math.abs(mvs.d))}.`);
  const totals = []; for (let i = -7; i <= 0; i++) totals.push({ off: i, v: weekTotal(i) });
  const done = totals.filter((x) => x.off < 0), avg = done.reduce((s, x) => s + x.v, 0) / done.length;
  if (off < 0 || !part) { const rank = [...totals].sort((x, y) => y.v - x.v).findIndex((x) => x.off === off) + 1; if (rank) wk.push(`This week ranks <b>#${rank}</b> of the last 8 by spending.`); }
  else wk.push(`The 7 completed weeks averaged <b>${fmt0(avg)}</b>; this week is at ${fmt0(A.exp)} after ${c.curDays} days.`);
  const tmx = Math.max(...totals.map((x) => x.v), 1);
  const trend = '<div class="n-chartcard"><div class="ttl"><b>Last 8 weeks</b><span>Tap a week to open it</span></div><div class="n-trend">' + totals.map((x) => '<div class="col' + (x.off === off ? " sel" : "") + (x.off === 0 && part ? " part" : "") + '" tabindex="0" data-a="weekjump" data-v="' + x.off + '"><div class="v">' + kf(x.v) + '</div><div class="pr"><i class="exp one" style="height:' + Math.max(2, (x.v / tmx) * 70) + 'px"></i></div><div class="t">' + (x.off === 0 ? "Now" : x.off === -1 ? "−1w" : x.off + "w") + "</div></div>").join("") + '</div><div class="n-readout">Average of the 7 completed weeks: <b>' + fmt0(avg) + "</b>.</div></div>";
  $("sec-weekly").innerHTML = '<h3>Weekly</h3><div class="sub">Weeks run Monday to Sunday.</div><div class="weekly-box"><div class="weekly-nav"><button class="week-nav-btn" data-a="wkshift" data-v="-1" aria-label="Previous week">' + ic("chevL", 16) + '</button><div style="text-align:center"><div class="weekly-title">Weekly spending</div><div class="weekly-sub">' + lbl + '</div></div><button class="week-nav-btn" data-a="wkshift" data-v="1" aria-label="Next week"' + (off >= 0 ? " disabled style=\"opacity:.35\"" : "") + ">" + ic("chevR", 16) + '</button></div><div class="weekly-head" style="margin-top:12px"><div class="weekly-range">' + de(c.start) + " – " + de(c.end) + '<div class="weekly-sub">Mon – Sun</div></div><div class="weekly-total">' + fmt(A.exp) + '<span class="weekly-change">' + dp.txt + " vs " + vs + "</span></div></div>" + seg + '<div class="n-wk-bars">' + bars + '</div><div class="n-legend"><span><i></i>This week</span><span><i class="d"></i>Last week</span></div><div class="n-readout" style="margin-top:8px">' + read + '</div><div class="weekly-foot"><button class="week-today" data-a="wktoday">Back to current week</button></div></div><div class="n-stats">' + stats6 + "</div>" +
    '<div class="sect" style="margin:6px 0 8px"><h3>Money in and out</h3></div>' + cmpTable(["This week", "Last week"], [{ label: "Income", a: A.inc, b: B.inc, f: fmt0, good: "up" }, { label: "Expense", a: A.exp, b: B.exp, f: fmt0, good: "down" }, { label: "Net", a: A.net, b: B.net, f: fmtS, good: "up" }]) +
    '<div class="sect" style="margin:6px 0 8px"><h3>What changed by category</h3></div>' + moversCard(catTotals(A.list), catTotals(B.list), { unit: "", then: "last wk" }) + '<div style="height:12px"></div>' + trend +
    '<div class="sect" style="margin:16px 0 8px"><h3>Insights</h3></div>' + insightList(wk);
}
/* ================= 4. CATEGORY OVERVIEW ================= */
function renderCat() {
  refresh(); if (!S.A) S.A = { y: today.y, m: today.m };
  const C = S.cat, c = catOf(C.id), ov = catOverview(C.id, S.A), { ctx, bills, s } = ov, mn = W[ctx.o.m - 1].en, pn = W[ctx.pv.m - 1].en;
  $("categoryDetailTitle").textContent = c.name + " · " + mn + " " + ctx.o.y;
  if (!bills.length) { $("categoryDetailList").innerHTML = '<div class="card"><div class="empty">No entries in this category for the selected period.</div></div>'; return; }
  const prevTotal = sum(ov.prev), d = dlt(ov.total, prevTotal, "down");
  const hero = '<div class="n-hero"><div class="top"><div class="ico">' + ic(c.icon, 20) + '</div><div><div class="lb">' + mn + " days 1–" + ctx.N + '</div><div style="font-weight:800;font-size:15px">' + c.name + '</div></div></div><div class="big">' + fmt(ov.total) + '</div><div class="sm">' + bills.length + " bill" + (bills.length === 1 ? "" : "s") + " · " + (Math.round(ov.share * 10) / 10) + "% of " + mn + " spending</div>" + '<div class="pill">' + d.txt + " vs " + pn + " days 1–" + ctx.Np + " (" + fmt0(prevTotal) + ")</div></div>";
  const bd = dltAbs(bills.length, ov.prev.length), pbills = ov.prev.length;
  const noteOf = (t) => (t ? esc(t.note || "no note") : "");
  const stat8 = statCard("Bills", bills.length, bd.txt + " vs " + pbills + " in " + pn, "", "") + statCard("Daily average", fmt0(ov.total / ctx.N), "over " + ctx.N + " days", "", "") +
    statCard("Per active day", fmt0(s.active ? ov.total / s.active : 0), "on " + s.active + " days with spending", "", "") + statCard("Average bill", fmt0(s.avgBill), "median " + fmt0([...bills].sort((a, b) => a.amount - b.amount)[Math.floor(bills.length / 2)].amount), "", "") +
    statCard("Biggest bill", fmt0(ov.big.amount), noteOf(ov.big) + " · " + de(ov.big.date), "", "") + statCard("Smallest bill", fmt0(ov.small.amount), noteOf(ov.small), "", "") +
    statCard("Busiest weekday", ov.busiest == null ? "—" : WDL[ov.busiest], ov.busiest == null ? "" : fmt0(ov.byDow[ov.busiest]) + " in total", "", "") + statCard("Days without it", s.noSpend + " of " + ctx.N, "no bill in this category", "", "");

  /* grouping */
  const tr = tiers(bills), g = C.group;
  let groups = [];
  if (g === "note") {
    const m = {};
    bills.forEach((t) => { const k = normNote(t.note); (m[k] || (m[k] = { k, n: 0, tot: 0, names: {} })); m[k].n++; m[k].tot += t.amount; const nm = (t.note || "").trim() || "(no note)"; m[k].names[nm] = (m[k].names[nm] || 0) + 1; });
    groups = Object.values(m).map((x) => ({ k: x.k, label: Object.entries(x.names).sort((a, b) => b[1] - a[1])[0][0], n: x.n, tot: x.tot })).sort((a, b) => b.tot - a.tot);
  } else if (g === "account") {
    const m = {}; bills.forEach((t) => { const x = m[t.accountId] || (m[t.accountId] = { k: t.accountId, label: accOf(t.accountId).name, n: 0, tot: 0, acc: accOf(t.accountId) }); x.n++; x.tot += t.amount; });
    groups = Object.values(m).sort((a, b) => b.tot - a.tot);
  } else if (g === "weekday") {
    groups = MON_FIRST.map((dw, i) => { const l = bills.filter((t) => monDow(t.date) === i); return { k: String(i), label: WDML[i], n: l.length, tot: sum(l) }; });
  } else {
    const names = tr ? ["Small", "Medium", "Large"] : ["All bills"], rng = tr ? ["under " + fmt0(tr.q1), fmt0(tr.q1) + " to " + fmt0(tr.q2 - 1), fmt0(tr.q2) + " and up"] : [""];
    groups = names.map((nm, i) => { const l = bills.filter((t) => groupKey(t, "size", tr) === String(i)); return { k: String(i), label: nm, sub: rng[i], n: l.length, tot: sum(l) }; });
  }
  let shown = groups, rest = null;
  if (g === "note" && groups.length > 7) { shown = groups.slice(0, 6); const r = groups.slice(6); rest = { n: r.reduce((s2, x) => s2 + x.n, 0), tot: r.reduce((s2, x) => s2 + x.tot, 0), cnt: r.length }; }
  const gmax = Math.max(...groups.map((x) => x.tot), 1);
  const grp = (x, i) => {
    const sel = C.filter && C.filter.g === g && C.filter.k === x.k, off = !x.n;
    return '<div class="n-grp' + (sel ? " sel" : "") + (off ? " static" : "") + '"' + (off ? "" : ' tabindex="0" data-a="grp" data-v="' + esc(x.k) + '" data-l="' + esc(x.label) + '"') + "><div style=\"min-width:0;display:flex;gap:10px;align-items:center\">" + (x.acc ? catTile({ icon: x.acc.icon, color: x.acc.color }, 30) : "") + '<div style="min-width:0;flex:1"><div class="nm">' + esc(x.label) + '</div><div class="sb">' + x.n + " bill" + (x.n === 1 ? "" : "s") + (x.n ? " · avg " + fmt0(x.tot / x.n) : "") + (x.sub ? " · " + x.sub : "") + '</div><div class="bar"><i style="width:' + (x.n ? Math.max(3, (x.tot / gmax) * 100) : 0) + "%;background:" + c.color + '"></i></div></div></div><div class="am">' + (x.n ? "−" + fmt0(x.tot) : "—") + "<small>" + (ov.total ? Math.round((x.tot / ov.total) * 100) : 0) + "%</small></div></div>";
  };
  const gtitle = { note: "By note", account: "By account", weekday: "By weekday", size: "By bill size" }[g];
  const ghint = { note: "Bills with the same note are grouped. Tap a row to list only those bills.", account: "Which account paid for these bills.", weekday: "Weeks start on Monday.", size: tr ? "Split into thirds by amount." : "Not enough bills to split by size." }[g];
  const grpCard = '<div class="card"><div class="ttl" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px"><div style="font-size:14px;font-weight:800">' + gtitle + '</div><div class="n-seg" role="tablist">' + [["note", "Note"], ["account", "Account"], ["weekday", "Weekday"], ["size", "Size"]].map(([k, l]) => '<button type="button" class="' + (g === k ? "on" : "") + '" data-a="group" data-v="' + k + '">' + l + "</button>").join("") + '</div></div><div style="font-size:11px;color:var(--ink-soft);font-weight:600;margin:-2px 0 6px">' + ghint + "</div>" + shown.map(grp).join("") +
    (rest ? '<div class="n-grp static"><div style="min-width:0"><div class="nm">Other notes (' + rest.cnt + ")</div><div class=\"sb\">" + rest.n + " bills with rarely used notes</div></div><div class=\"am\">−" + fmt0(rest.tot) + "<small>" + Math.round((rest.tot / ov.total) * 100) + "%</small></div></div>" : "") + "</div>";

  /* daily chart */
  const byDay = Array(ctx.N + 1).fill(0); bills.forEach((t) => (byDay[t.date.d] += t.amount));
  const dm = Math.max(...byDay, 1), peak = byDay.indexOf(Math.max(...byDay)), avgD = ov.total / ctx.N;
  let dch = ""; for (let dd = 1; dd <= ctx.N; dd++) dch += '<div class="d' + (dd === peak ? " peak" : "") + (C.filter && C.filter.g === "day" && C.filter.k === String(dd) ? " sel" : "") + '" data-a="grp" data-g="day" data-v="' + dd + '" data-l="' + de({ m: ctx.o.m, d: dd }) + '" title="' + de({ m: ctx.o.m, d: dd }) + ": " + fmt0(byDay[dd]) + '"><i style="height:' + (byDay[dd] ? Math.max(4, (byDay[dd] / dm) * 100) : 2) + '%;' + (byDay[dd] ? "" : "opacity:.18") + '"></i></div>';
  const dayCard = '<div class="n-chartcard" style="--cc:' + c.color + '"><div class="ttl"><b>Day by day</b><span>Tap a day to filter</span></div><div class="n-daychart">' + dch + '<div class="avg" style="bottom:' + Math.min(96, (avgD / dm) * 100) + '%"></div></div><div class="n-axis"><span>1</span><span>' + Math.round(ctx.N / 2) + "</span><span>" + ctx.N + '</span></div><div class="n-readout">Peak day: <b>' + de({ m: ctx.o.m, d: peak }) + "</b> at " + fmt0(byDay[peak]) + ". Dashed line is the daily average, " + fmt0(avgD) + ".</div></div>";

  /* bill list */
  let list = [...bills];
  if (C.filter) list = list.filter((t) => groupKey(t, C.filter.g, tr) === C.filter.k);
  list.sort(C.sort === "big" ? (a, b) => b.amount - a.amount : C.sort === "old" ? (a, b) => a.jd - b.jd || (a.id > b.id ? 1 : -1) : (a, b) => b.jd - a.jd || (b.id > a.id ? 1 : -1));
  const lim = C.showAll ? list.length : 12, vis = list.slice(0, lim);
  const chip = C.filter ? '<button type="button" class="n-filterchip" data-a="clearfilter">' + { note: "Note", account: "Account", weekday: "Weekday", size: "Size", day: "Day" }[C.filter.g] + ": " + esc(C.filter.label) + " " + ic("close", 12) + "</button>" : "";
  const billsCard = '<div class="sect" style="margin:18px 0 8px"><h3>Bills · ' + list.length + (C.filter ? " of " + bills.length : "") + '</h3><div class="n-seg">' + [["new", "Newest"], ["big", "Largest"], ["old", "Oldest"]].map(([k, l]) => '<button type="button" class="' + (C.sort === k ? "on" : "") + '" data-a="sort" data-v="' + k + '">' + l + "</button>").join("") + '</div></div><div class="card">' + chip + vis.map((t) => '<div class="n-bill"><div style="min-width:0"><div class="t' + (t.note ? "" : " no") + '">' + esc(t.note || "No note") + '</div><div class="s">' + de(t.date) + " · " + WD3[dowOf(t.date)] + " · " + accOf(t.accountId).name + '</div></div><div class="a">−' + fmt(t.amount) + "</div></div>").join("") + (list.length > lim ? '<button type="button" class="n-more" data-a="showall">Show ' + (list.length - lim) + " more bills</button>" : "") + "</div>";
  $("categoryDetailList").innerHTML = hero + '<div class="n-stats">' + stat8 + '</div><div style="height:2px"></div>' + grpCard + '<div style="height:12px"></div>' + dayCard + billsCard;
}

/* account cards: tap = history, gear = edit, keeps savings goal bars and the Home toggle */
function accCards() {
  return X.state.accounts.map((a) => {
    const on = S.L.acc === a.id, bal = balNow(a.id), sav = a.type === "saving";
    let bars = "";
    if (sav && ((a.monthlyGoal || 0) > 0 || (a.yearlyGoal || 0) > 0)) {
      const mg = a.monthlyGoal || 0, yg = a.yearlyGoal || 0, mp = mg ? Math.max(0, Math.min(100, Math.round((bal / mg) * 100))) : 0, yp = yg ? Math.max(0, Math.min(100, Math.round((bal / yg) * 100))) : 0;
      bars = '<div class="sav-progress">' + (mg ? '<div class="sav-bar"><div class="sav-fill" style="width:' + mp + '%"></div></div><div class="sav-lbl">Month ' + mp + "% · " + fmt(mg) + "</div>" : "") + (yg ? '<div class="sav-bar yr"><div class="sav-fill" style="width:' + yp + '%"></div></div><div class="sav-lbl">Year ' + yp + "% · " + fmt(yg) + "</div>" : "") + "</div>";
    }
    return '<div class="acc-card ' + (a.dashboard !== false ? "dashboard-selected " : "") + (sav ? "saving " : "") + (on ? "n-accon" : "") + '" tabindex="0" data-a="acc" data-v="' + a.id + '" style="cursor:pointer;position:relative">' + catTile({ icon: a.icon, color: a.color }, 36) + '<span class="n-pen" data-a="editacc" data-v="' + a.id + '" title="Edit account" role="button" aria-label="Edit ' + esc(a.name) + '">' + ic("settings", 14) + '</span><div class="n" style="margin-top:12px">' + (sav ? "🎯 " : "") + esc(a.name) + '</div><div class="b">' + fmt(bal) + "</div>" + bars + '<div class="acc-dashboard-toggle" data-a="dash" data-v="' + a.id + '">' + (a.dashboard !== false ? "Shown on Home" : "Hidden from Home") + "</div></div>";
  }).join("") + '<div class="acc-card add" data-a="addacc">' + ic("plus", 22) + '<div class="n">Add account</div></div>';
}

/* category ranking (existing card, now opens the overview) + extra rows */
function renderCats() {
  const ctx = monthCtx(S.A), A = ctx.A, tot = catTotals(A.list), cnt = catTotals(A.list, true);
  const ent = Object.entries(tot).sort((a, b) => b[1] - a[1]), top = ent[0];
  const sav = X.state.accounts.filter((a) => a.type === "saving");
  $("sec-cats").innerHTML = '<div class="card ranking-card"><div class="ranking-head"><div class="ranking-title">Category Ranking</div><div class="ranking-badge">Expenses</div></div>' + (A.exp ? X.rankingDonut(ent, A.exp) : '<div class="empty"><div class="ic-circle">' + ic("chart", 22) + "</div>No expenses this month.</div>") + X.rankingList(ent, A.exp, cnt) + '</div><div class="card" style="margin-top:12px"><div class="extra-insights"><div class="ei-row"><span>Avg spend / active day</span><strong>' + fmt(A.active ? A.exp / A.active : 0) + '</strong></div><div class="ei-row"><span>Top category</span><strong>' + (top ? esc(catOf(top[0]).name) + " (" + fmt0(top[1]) + ")" : "—") + '</strong></div><div class="ei-row"><span>Transactions this month</span><strong>' + (A.nExp + A.nInc) + '</strong></div><div class="ei-row"><span>Savings rate (net/income)</span><strong>' + (A.rate == null ? "—" : Math.round(A.rate) + "%") + "</strong></div>" + (sav.length ? '<div class="ei-row"><span>In saving goals</span><strong>' + fmt(sav.reduce((s2, a) => s2 + balNow(a.id), 0)) + "</strong></div>" : "") + "</div></div>";
}
function renderAnalysis() {
  refresh();
  if (!S.A) S.A = { y: today.y, m: today.m };
  $("analysisMonthTitle").innerHTML = '<span class="amh">' + W[S.A.m - 1].am + "</span> " + S.A.y;
  $("anchors").innerHTML = [["month", "Month vs month"], ["weekly", "Weekly"], ["cats", "Categories"]].map(([k, l]) => '<div class="chip ' + (S.anchor === k ? "active" : "") + '" tabindex="0" data-a="anchor" data-v="' + k + '">' + l + "</div>").join("");
  renderMonth(); renderWeekly(); renderCats();
}

/* Home card: like-for-like days (Monday to today against the same days of last week) */
function homePerspectiveHTML() {
  refresh();
  const c = weekCtx(0, "same"), A = c.A, B = c.B, out = [];
  if (A.exp || B.exp) {
    const p = B.exp ? Math.abs(Math.round(((A.exp - B.exp) / B.exp) * 100)) : null;
    out.push(p == null ? "You have spent " + fmt0(A.exp) + " this week, nothing in the same days last week." : "Spending is " + p + "% " + (A.exp <= B.exp ? "lower" : "higher") + " than the same days last week.");
  }
  const t = Object.entries(catTotals(A.list)).sort((x, y) => y[1] - x[1])[0];
  if (t) out.push(catOf(t[0]).name + " is your largest category this week at " + fmt(t[1]) + ".");
  return out.length ? out.map((x) => '<div class="perspective-insight"><div class="perspective-dot"></div><div>' + x + "</div></div>").join("") : '<div class="perspective-empty">Add a few expenses and Yene Birr will explain what is changing in your spending.</div>';
}

/* ================= navigation + events ================= */
function scrollToSec(k) {
  const el = $("sec-" + k); if (!el) return;
  S.anchor = k;
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 56), behavior: "smooth" });
  $("anchors").querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.v === k));
}
function openCategory(id) { S.cat = { id, group: "note", filter: null, sort: "new", showAll: false }; X.go("category-detail"); }
function categoryBack() { S.anchor = "cats"; X.go("analysis"); setTimeout(() => scrollToSec("cats"), 30); }
function analysisShift(n) {
  refresh();
  if (!S.A) S.A = { y: today.y, m: today.m };
  const nx = n > 0 ? nextMonth(S.A) : prevMonth(S.A);
  if (n > 0 && (nx.y > today.y || (nx.y === today.y && nx.m > today.m))) return;
  S.A = nx; S.cursor = null; renderAnalysis();
}
const IN_SCOPE = "#screen-ledger,#screen-analysis,#screen-category-detail";
function onClick(e) {
  const el = e.target.closest("[data-a]"); if (!el || !el.closest(IN_SCOPE)) return;
  const a = el.dataset.a, v = el.dataset.v;
  if (a === "editacc") { e.stopPropagation(); X.openEditAccount(v); return; }
  if (a === "dash") { e.stopPropagation(); X.toggleDashboardAccount(v); return; }
  if (a === "addacc") { X.openAddAccount(); return; }
  if (a === "txedit") { X.openEditTx(v); return; }
  if (a === "acc") { S.L.acc = S.L.acc === v && v !== "all" ? "all" : v; renderLedger(); }
  else if (a === "type") { S.L.type = v; renderLedger(); }
  else if (a === "period") { S.L.period = v; renderLedger(); }
  else if (a === "anchor") scrollToSec(v);
  else if (a === "method") { S.method = v; S.cursor = null; renderMonth(); }
  else if (a === "month") { const [y, m] = v.split("-").map(Number); S.A = { y, m }; S.cursor = null; renderAnalysis(); }
  else if (a === "wkshift") { const n = S.weekOff + Number(v); if (n <= 0 && n >= -60) { S.weekOff = n; S.weekDay = null; renderWeekly(); } }
  else if (a === "wktoday") { S.weekOff = 0; S.weekDay = null; renderWeekly(); }
  else if (a === "wkmode") { S.weekMode = v; renderWeekly(); }
  else if (a === "wkday") { S.weekDay = S.weekDay === Number(v) ? null : Number(v); renderWeekly(); }
  else if (a === "weekjump") { S.weekOff = Number(v); S.weekDay = null; renderWeekly(); }
  else if (a === "cat") openCategory(v);
  else if (a === "group") { S.cat.group = v; if (S.cat.filter && S.cat.filter.g !== "day") S.cat.filter = null; renderCat(); }
  else if (a === "grp") { const g = el.dataset.g || S.cat.group; const same = S.cat.filter && S.cat.filter.g === g && S.cat.filter.k === v; S.cat.filter = same ? null : { g, k: v, label: el.dataset.l }; S.cat.showAll = false; renderCat(); }
  else if (a === "clearfilter") { S.cat.filter = null; renderCat(); }
  else if (a === "sort") { S.cat.sort = v; renderCat(); }
  else if (a === "showall") { S.cat.showAll = true; renderCat(); }
}
function bindChart(ev) {
  const svg = ev.target.closest && ev.target.closest("#cmSvg"); if (!svg || !CM) return;
  const r = svg.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * CM.Wd;
  setCursor(Math.round(((px - CM.l) / (CM.Wd - CM.l - CM.r)) * (CM.xmax - 1) + 1));
}
let dragging = false;
export function initFeatures(ctx) {
  X = ctx;
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[tabindex][data-a]") && e.target.closest(IN_SCOPE)) { e.preventDefault(); e.target.click(); } });
  document.addEventListener("pointerdown", (ev) => { if (ev.target.closest && ev.target.closest("#cmSvg")) { dragging = true; bindChart(ev); } });
  document.addEventListener("pointermove", (ev) => { if (dragging) bindChart(ev); });
  document.addEventListener("pointerup", () => (dragging = false));
  document.addEventListener("pointercancel", () => (dragging = false));
  window.addEventListener("scroll", () => {
    const an = $("screen-analysis"); if (!an || !an.classList.contains("active")) return;
    const y = window.scrollY + 80, k = y >= $("sec-cats").offsetTop ? "cats" : y >= $("sec-weekly").offsetTop ? "weekly" : "month";
    if (k !== S.anchor) { S.anchor = k; $("anchors").querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.v === k)); }
  }, { passive: true });
}
export { renderLedger, renderAnalysis, renderCat as renderCategoryDetail, openCategory, categoryBack, analysisShift, homePerspectiveHTML };
