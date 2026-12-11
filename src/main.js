import './style.css';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import * as F from './features.js';

/* ===== CSV export helpers (browser download, or native share sheet on Android) ===== */
function downloadTextFile(e, t) {
  const n = new Blob([e], { type: "text/csv;charset=utf-8" }),
    o = URL.createObjectURL(n),
    a = document.createElement("a");
  ((a.href = o),
    (a.download = t),
    document.body.appendChild(a),
    a.click(),
    a.remove(),
    setTimeout(() => URL.revokeObjectURL(o), 1e3));
}
async function saveCsvFile(e, t = "yenebirr-transactions.csv") {
  if (!Capacitor.isNativePlatform())
    return (downloadTextFile(e, t), { mode: "browser", filename: t });
  const n = await Filesystem.writeFile({
    path: t,
    data: e,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: !0,
  });
  try {
    await Share.share({
      title: "Yene Birr transactions",
      text: "Yene Birr CSV export",
      url: n.uri,
      dialogTitle: "Save or share CSV export",
    });
  } catch (o) {
    console.warn("CSV share sheet was closed or unavailable", o);
  }
  return { mode: "native", filename: t, uri: n.uri };
}
const ICON_PATHS = {
  home: '<path d="M4 11.3 12 4.3l8 7"/><path d="M6.2 10v8.4a1 1 0 0 0 1 1h3v-6h3.6v6h3a1 1 0 0 0 1-1V10"/>',
  calendar:
    '<rect x="4" y="5.3" width="16" height="15" rx="3"/><path d="M8 3.3v4.2M16 3.3v4.2M4.3 9.8h15.4"/>',
  ledger:
    '<rect x="5.2" y="3.8" width="13.6" height="16.4" rx="2.4"/><path d="M8.3 8.3h7.4M8.3 11.6h7.4M8.3 14.9h4.6"/>',
  chart: '<path d="M5 19V11M11 19V5.5M17 19v-8"/>',
  settings:
    '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="1.8" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="11" cy="17" r="1.8" fill="currentColor" stroke="none"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7"/>',
  chevL: '<path d="M15 5.5l-6.5 6.5 6.5 6.5"/>',
  chevR: '<path d="M9 5.5l6.5 6.5-6.5 6.5"/>',
  download:
    '<path d="M12 4v11.5"/><path d="M7.3 11.6 12 16.3l4.7-4.7"/><path d="M5 19.5h14"/>',
  trash:
    '<path d="M5 7.4h14"/><path d="M9.4 7.4V5.7a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1v1.7"/><path d="M6.8 7.4l.8 11.4a1.4 1.4 0 0 0 1.4 1.3h6a1.4 1.4 0 0 0 1.4-1.3l.8-11.4"/>',
  refresh:
    '<path d="M5 12a7 7 0 0 1 11.7-5.2M19 12a7 7 0 0 1-11.7 5.2"/><path d="M16.2 4.6v3.2h-3.2M7.8 19.4v-3.2H11"/>',
  export:
    '<path d="M12 4v11.5"/><path d="M7.3 11.6 12 16.3l4.7-4.7"/><path d="M5 19.5h14"/>',
  arrowUp: '<path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/>',
  arrowDown: '<path d="M12 5v13M17.5 12.5 12 18l-5.5-5.5"/>',
  dot: '<circle cx="12" cy="12" r="4"/>',
  eth: '<path d="M12 4.5v15M4.5 12h15" /><path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',
  wallet:
    '<path d="M4.3 7.8a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6.3a2 2 0 0 1-2-2z"/><path d="M15.6 12.3h3.2"/>',
  bank: '<path d="M4 10.3 12 5l8 5.3"/><path d="M5.6 10.3V19M9.4 10.3V19M14.6 10.3V19M18.4 10.3V19"/><path d="M4 19h16"/>',
  cash: '<rect x="3.3" y="7" width="17.4" height="11" rx="2.2"/><circle cx="12" cy="12.5" r="2.4"/>',
  mobile:
    '<rect x="7.6" y="3.3" width="8.8" height="17.4" rx="2"/><path d="M10.6 17.3h2.8"/>',
  card: '<rect x="3.3" y="6" width="17.4" height="12.5" rx="2.4"/><path d="M3.3 10.2h17.4"/>',
  piggy:
    '<path d="M5.6 12.8a5.6 4.7 0 0 1 5.9-4.7c2.7.1 4.9 1.8 5.4 4l1.7.15c.4 0 .55.5.25.8l-1.2 1.15v1.6c0 .75-.6 1.35-1.35 1.35h-1v1.4a.8.8 0 0 1-.8.8H13a.8.8 0 0 1-.8-.8v-.5H9.4v.5a.8.8 0 0 1-.8.8H7.2a.8.8 0 0 1-.8-.8v-1.2a3.7 3.7 0 0 1-2.1-3.2c0-.4.05-.65.15-.95"/><circle cx="14.3" cy="11" r=".25" fill="currentColor" stroke="none"/>',
  coin: '<circle cx="12" cy="12" r="7.6"/><path d="M9.5 9.7c.3-1 1.3-1.6 2.5-1.6 1.5 0 2.6.85 2.6 1.95 0 2.35-3.7 1.85-3.7 4.05 0 1.1 1 1.9 2.4 1.9 1.2 0 2.15-.6 2.45-1.6M12 6.6v1.1M12 16.3v1.1"/>',
  food: '<circle cx="12" cy="12" r="7.4"/><path d="M9.1 8v8M8.2 8v3a1 1 0 0 0 1.8 0V8M15.4 8c-1 0-1.7.9-1.7 2.2 0 1 .55 1.8 1.2 2.1V16"/>',
  transport:
    '<rect x="4.2" y="6.2" width="15.6" height="9.6" rx="2.6"/><path d="M4.2 10.8h15.6"/><circle cx="8" cy="17.6" r="1.3"/><circle cx="16" cy="17.6" r="1.3"/>',
  coffee:
    '<path d="M5.6 8.6h10v5.8a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z"/><path d="M15.6 9.6H17a2.2 2.2 0 1 1 0 4.4h-1.1"/><path d="M8.1 5.3c0 .8.9 1-.85 2.2M11.6 5.3c0 .8.9 1-.85 2.2"/>',
  shopping:
    '<path d="M6.6 9 7.8 5.4A2 2 0 0 1 9.7 4h4.6a2 2 0 0 1 1.9 1.4L17.4 9"/><rect x="4.8" y="9" width="14.4" height="10.7" rx="2.2"/>',
  bills: '<path d="M13.2 3.6 6.7 13.2h4.6L10.8 20.4 17.3 11h-4.6z"/>',
  housing:
    '<path d="M4.2 11.8 12 5.2l7.8 6.6"/><rect x="9.1" y="12.7" width="5.8" height="6.7" rx="1"/><circle cx="12" cy="16" r=".2" fill="currentColor" stroke="none"/>',
  health:
    '<path d="M12 19c-4.3-2.6-7.3-5.2-7.3-8.4C4.7 8 6.6 6 9 6c1.25 0 2.4.6 3 1.6C12.6 6.6 13.75 6 15 6c2.4 0 4.3 2 4.3 4.6 0 3.2-3 5.8-7.3 8.4z"/>',
  education:
    '<path d="M12 5.2 3.5 9l8.5 3.8 8.5-3.8z"/><path d="M7.4 11v4.6c0 1.1 2.1 2 4.6 2s4.6-.9 4.6-2V11"/><path d="M20.2 9.2v4.2"/>',
  entertainment:
    '<circle cx="12" cy="12" r="7.4"/><path d="M10.3 9.2 15 12l-4.7 2.8z"/>',
  family:
    '<circle cx="9" cy="8.4" r="2.3"/><circle cx="15.6" cy="9.5" r="2"/><path d="M4.4 19c.4-3 2.2-4.7 4.6-4.7s4.2 1.7 4.6 4.7"/><path d="M13.6 14.5c1.9.25 3.4 1.85 3.8 4.5"/>',
  other:
    '<path d="M4 8.2 12 4l8 4.2-8 4.2-8-4.2z"/><path d="M4 8.2v7.4L12 19.7l8-4.1V8.2"/><path d="M12 12.5v7.2"/>',
  salary:
    '<rect x="3.6" y="8" width="16.8" height="10.6" rx="2.2"/><path d="M8.4 8V6.2A1.3 1.3 0 0 1 9.7 5h4.6a1.3 1.3 0 0 1 1.3 1.2V8"/><path d="M3.6 12.6h16.8"/>',
  business:
    '<path d="M4 16.6 9.6 11l3.3 3.3 6.8-6.8"/><path d="M15.1 7.1h4.8v4.8"/>',
  gift: '<rect x="4.4" y="10" width="15.2" height="9.7" rx="1.6"/><path d="M4.4 13.6h15.2M12 10v9.7"/><path d="M9 10c-1.8-2-1-4.5 1-4.8 1.5-.2 2 2.1 2 4.8M15 10c1.8-2 1-4.5-1-4.8-1.5-.2-2 2.1-2 4.8"/>',
  freelance:
    '<path d="M7.2 4h7l3 3v13a1 1 0 0 1-1 1H7.2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14.2 4v3h3"/><path d="M9 12.3h6M9 15.4h6M9 9.2h3"/>',
};
function iconHTML(e, t) {
  t = t || 20;
  const n = ICON_PATHS[e] || ICON_PATHS.other;
  return (
    '<svg width="' +
    t +
    '" height="' +
    t +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    n +
    "</svg>"
  );
}
function hexA(e, t) {
  const n = e.replace("#", ""),
    o = parseInt(n.substring(0, 2), 16),
    a = parseInt(n.substring(2, 4), 16),
    c = parseInt(n.substring(4, 6), 16);
  return "rgba(" + o + "," + a + "," + c + "," + t + ")";
}
function catTile(e, t) {
  t = t || 42;
  const n = Math.round(t * 0.31);
  return (
    '<div class="cat-tile" style="width:' +
    t +
    "px;height:" +
    t +
    "px;border-radius:" +
    n +
    "px;background:" +
    hexA(e.color, 0.15) +
    ";color:" +
    e.color +
    '">' +
    iconHTML(e.icon, Math.round(t * 0.48)) +
    "</div>"
  );
}
function fillIconBtn(e, t, n) {
  const o = document.getElementById(e);
  o && (o.innerHTML = iconHTML(t, n || 18));
}
const COLOR_PALETTE = [
    "#C9971A",
    "#4C7CE0",
    "#8B5E34",
    "#C15FC1",
    "#E2703A",
    "#1F6E43",
    "#B0432F",
    "#5CB3B3",
    "#8B2E3C",
    "#8A6BD1",
    "#6E637A",
    "#1F6E43",
    "#4C7CE0",
    "#C15FC1",
    "#5CB3B3",
    "#E0B93D",
  ],
  ICON_KEYS = [
    "food",
    "transport",
    "coffee",
    "shopping",
    "bills",
    "housing",
    "health",
    "education",
    "family",
    "entertainment",
    "other",
    "salary",
    "business",
    "gift",
    "freelance",
    "coin",
    "wallet",
    "bank",
    "cash",
    "mobile",
    "card",
    "piggy",
  ],
  ACCOUNT_ICON_KEYS = ["bank", "cash", "mobile", "card", "piggy", "coin"],
  JD_EPOCH = 1723856;
function gregorianToJDN(e, t, n) {
  const o = Math.floor((14 - t) / 12),
    a = e + 4800 - o,
    c = t + 12 * o - 3;
  return (
    n +
    Math.floor((153 * c + 2) / 5) +
    365 * a +
    Math.floor(a / 4) -
    Math.floor(a / 100) +
    Math.floor(a / 400) -
    32045
  );
}
function jdnToGregorian(e) {
  let t = e + 32044,
    n = Math.floor((4 * t + 3) / 146097),
    o = t - Math.floor((146097 * n) / 4),
    a = Math.floor((4 * o + 3) / 1461),
    c = o - Math.floor((1461 * a) / 4),
    s = Math.floor((5 * c + 2) / 153);
  const i = c - Math.floor((153 * s + 2) / 5) + 1,
    r = s + 3 - 12 * Math.floor(s / 10);
  return { y: 100 * n + a - 4800 + Math.floor(s / 10), m: r, d: i };
}
function jdnToEthiopian(e) {
  const t = (e - JD_EPOCH) % 1461,
    n = (t % 365) + 365 * Math.floor(t / 1460),
    o =
      4 * Math.floor((e - JD_EPOCH) / 1461) +
      Math.floor(t / 365) -
      Math.floor(t / 1460),
    a = Math.floor(n / 30) + 1,
    c = (n % 30) + 1;
  return { y: o, m: a, d: c };
}
function ethiopianToJDN(e, t, n) {
  return n + 30 * (t - 1) + 365 * e + Math.floor(e / 4) + JD_EPOCH - 1;
}
function gregToEth(e, t, n) {
  return jdnToEthiopian(gregorianToJDN(e, t, n));
}
function ethToGreg(e, t, n) {
  return jdnToGregorian(ethiopianToJDN(e, t, n));
}
function isEthLeap(e) {
  return e % 4 === 3;
}
function ethMonthLen(e, t) {
  return t <= 12 ? 30 : isEthLeap(e) ? 6 : 5;
}
function weekdayOfEth(e, t, n) {
  const o = ethToGreg(e, t, n);
  return new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay();
}
const ETH_MONTHS = [
    { am: "መስከረም", en: "Meskerem" },
    { am: "ጥቅምት", en: "Tikimt" },
    { am: "ኅዳር", en: "Hidar" },
    { am: "ታኅሳስ", en: "Tahsas" },
    { am: "ጥር", en: "Tir" },
    { am: "የካቲት", en: "Yekatit" },
    { am: "መጋቢት", en: "Megabit" },
    { am: "ሚያዝያ", en: "Miyazya" },
    { am: "ግንቦት", en: "Ginbot" },
    { am: "ሰኔ", en: "Sene" },
    { am: "ሐምሌ", en: "Hamle" },
    { am: "ነሐሴ", en: "Nehase" },
    { am: "ጳጉሜ", en: "Pagume" },
  ],
  ETH_WEEKDAYS = ["እ", "ሰ", "ማ", "ረ", "ሐ", "ዓ", "ቅ"],
  ETH_WEEKDAYS_FULL = ["እሁድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ"];
function todayEth() {
  const e = new Date();
  return gregToEth(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
function fmtEthDate(e) {
  return ETH_MONTHS[e.m - 1].am + " " + e.d + ", " + e.y;
}
function fmtEthShort(e) {
  return ETH_MONTHS[e.m - 1].am + " " + e.d;
}
const DEFAULT_CATS = [
    {
      id: "c1",
      type: "expense",
      name: "Food & Drink",
      icon: "food",
      color: "#C9971A",
    },
    {
      id: "c2",
      type: "expense",
      name: "Transport",
      icon: "transport",
      color: "#4C7CE0",
    },
    {
      id: "c3",
      type: "expense",
      name: "Coffee",
      icon: "coffee",
      color: "#8B5E34",
    },
    {
      id: "c4",
      type: "expense",
      name: "Shopping",
      icon: "shopping",
      color: "#C15FC1",
    },
    {
      id: "c5",
      type: "expense",
      name: "Bills",
      icon: "bills",
      color: "#E2703A",
    },
    {
      id: "c6",
      type: "expense",
      name: "Housing",
      icon: "housing",
      color: "#1F6E43",
    },
    {
      id: "c7",
      type: "expense",
      name: "Health",
      icon: "health",
      color: "#B0432F",
    },
    {
      id: "c8",
      type: "expense",
      name: "Education",
      icon: "education",
      color: "#5CB3B3",
    },
    {
      id: "c9",
      type: "expense",
      name: "Family",
      icon: "family",
      color: "#8B2E3C",
    },
    {
      id: "c10",
      type: "expense",
      name: "Entertainment",
      icon: "entertainment",
      color: "#8A6BD1",
    },
    {
      id: "c11",
      type: "expense",
      name: "Other",
      icon: "other",
      color: "#6E637A",
    },
    {
      id: "c12",
      type: "income",
      name: "Salary",
      icon: "salary",
      color: "#1F6E43",
    },
    {
      id: "c13",
      type: "income",
      name: "Business",
      icon: "business",
      color: "#4C7CE0",
    },
    { id: "c14", type: "income", name: "Gift", icon: "gift", color: "#C15FC1" },
    {
      id: "c15",
      type: "income",
      name: "Freelance",
      icon: "freelance",
      color: "#5CB3B3",
    },
    {
      id: "c16",
      type: "income",
      name: "Other",
      icon: "coin",
      color: "#E0B93D",
    },
  ],
  DEFAULT_ACCOUNTS = [
    {
      id: "a1",
      name: "Cash",
      icon: "cash",
      color: "#1F6E43",
      start: 0,
      type: "regular",
    },
    {
      id: "a2",
      name: "CBE Bank",
      icon: "bank",
      color: "#4C7CE0",
      start: 0,
      type: "regular",
    },
    {
      id: "a3",
      name: "Telebirr",
      icon: "mobile",
      color: "#C9971A",
      start: 0,
      type: "regular",
    },
  ];
let state = loadState();
state.loans = Array.isArray(state.loans) ? state.loans : [];
function loadState() {
  let e;
  try {
    const t = localStorage.getItem("yenebirr_state_v2");
    t && (e = JSON.parse(t));
  } catch {}
  return (
    e ||
      (e = {
        theme: "green",
        showGregorian: !1,
        introSeen: !1,
        accounts: DEFAULT_ACCOUNTS,
        categories: DEFAULT_CATS,
        transactions: [],
        budgets: [],
        debts: { lent: [], borrowed: [] },
      }),
    e.introSeen == null && (e.introSeen = (e.transactions || []).length > 0),
    e.debts || (e.debts = { lent: [], borrowed: [] }),
    Array.isArray(e.debts.lent) || (e.debts.lent = []),
    Array.isArray(e.debts.borrowed) || (e.debts.borrowed = []),
    (e.accounts || []).forEach((t) => {
      (t.type || (t.type = "regular"),
        t.monthlyGoal == null && (t.monthlyGoal = 0),
        t.yearlyGoal == null && (t.yearlyGoal = 0));
    }),
    (e.transactions || []).forEach((t) => {
      t.type === "transfer" && !t.toAccountId && (t.toAccountId = null);
    }),
    (e.accounts || []).forEach((t) => {
      t.dashboard == null && (t.dashboard = !0);
    }),
    e
  );
}
function saveState() {
  try {
    localStorage.setItem("yenebirr_state_v2", JSON.stringify(state));
  } catch {}
}
function fmt(e) {
  return (
    "ብር " +
    Number(e || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}
function catById(e) {
  return (
    state.categories.find((t) => t.id === e) || {
      icon: "other",
      name: "Other",
      color: "#6E637A",
    }
  );
}
function accById(e) {
  return (
    state.accounts.find((t) => t.id === e) || {
      name: "—",
      icon: "wallet",
      color: "#6E637A",
    }
  );
}
function accBalance(e) {
  let n = accById(e).start || 0;
  return (
    state.transactions.forEach((o) => {
      o.type === "transfer"
        ? (o.accountId === e && (n -= o.amount),
          o.toAccountId === e && (n += o.amount))
        : o.accountId === e &&
          (n += o.type === "income" ? o.amount : -o.amount);
    }),
    n
  );
}
function totalBalance(e = !1) {
  return state.accounts.reduce(
    (t, n) => t + (!e || n.dashboard !== !1 ? accBalance(n.id) : 0),
    0,
  );
}
function isInMonth(e, t, n) {
  return e.date.y === t && e.date.m === n;
}
function isCountable(e) {
  return !e.kind;
}
function monthTotals(e, t) {
  let n = 0,
    o = 0;
  return (
    state.transactions.forEach((a) => {
      !isCountable(a) ||
        !isInMonth(a, e, t) ||
        (a.type === "income"
          ? (n += a.amount)
          : a.type === "expense" && (o += a.amount));
    }),
    { inc: n, exp: o }
  );
}
function prevMonthOf(e, t) {
  return (t--, t < 1 && ((t = 13), e--), { y: e, m: t });
}
function toast(e) {
  const t = document.getElementById("toast");
  ((t.textContent = e),
    t.classList.add("show"),
    setTimeout(() => t.classList.remove("show"), 1600));
}
let currentScreen = "home";
function go(e) {
  ((currentScreen = e),
    document
      .querySelectorAll(".screen")
      .forEach((t) => t.classList.remove("active")),
    document.getElementById("screen-" + e).classList.add("active"),
    document
      .querySelectorAll(".navbtn")
      .forEach((t) => t.classList.toggle("active", t.dataset.s === e)),
    window.scrollTo(0, 0),
    render());
}
function fillStaticIcons() {
  (fillIconBtn("settingsBtn", "settings"),
    fillIconBtn("calTodayBtn", "dot"),
    fillIconBtn("calPrev", "chevL", 18),
    fillIconBtn("calNext", "chevR", 18),
    fillIconBtn("ledgerAddBtn", "plus"),
    fillIconBtn("budgetBackBtn", "chevL"),
    fillIconBtn("catBackBtn", "chevL"),
    fillIconBtn("categoryDetailBack", "chevL"),
    fillIconBtn("debtsBackBtn", "chevL"),
    fillIconBtn("catAddBtn", "plus"),
    fillIconBtn("addCloseBtn", "close", 15),
    fillIconBtn("accCloseBtn", "close", 15),
    fillIconBtn("debtCloseBtn", "close", 15),
    fillIconBtn("catCloseBtn", "close", 15),
    fillIconBtn("exportBtn2", "download", 15),
    fillIconBtn("clearBtn2", "refresh", 15),
    fillIconBtn("resetBtn2", "refresh", 15),
    fillIconBtn("analysisPrev", "chevL", 18),
    fillIconBtn("analysisNext", "chevR", 18),
    document
      .getElementById("navHome")
      .insertAdjacentHTML("afterbegin", iconHTML("home", 20)),
    document
      .getElementById("navCalendar")
      .insertAdjacentHTML("afterbegin", iconHTML("calendar", 20)),
    document
      .getElementById("navLedger")
      .insertAdjacentHTML("afterbegin", iconHTML("ledger", 20)),
    document
      .getElementById("navAnalysis")
      .insertAdjacentHTML("afterbegin", iconHTML("chart", 20)),
    (document.getElementById("navFab").innerHTML = iconHTML("plus", 24)),
    (document.getElementById("arrAnalysis").innerHTML = iconHTML("chevR", 13)),
    (document.getElementById("arrLedger").innerHTML = iconHTML("chevR", 13)),
    (document.getElementById("arrPerspective").innerHTML = iconHTML("chevR", 13)),
    (document.getElementById("hpIncome").innerHTML = iconHTML("arrowDown", 15)),
    (document.getElementById("hpExpense").innerHTML = iconHTML("arrowUp", 15)),
    (document.getElementById("moreBudgetIc").style.background = hexA(
      "#C9971A",
      0.16,
    )),
    (document.getElementById("moreBudgetIc").style.color = "#C9971A"),
    (document.getElementById("moreBudgetIc").innerHTML = iconHTML("chart", 18)),
    (document.getElementById("moreCatIc").style.background = hexA(
      "#4C7CE0",
      0.16,
    )),
    (document.getElementById("moreCatIc").style.color = "#4C7CE0"),
    (document.getElementById("moreCatIc").innerHTML = iconHTML("other", 18)),
    (document.getElementById("moreDebtIc").style.background = hexA(
      "#8B5E34",
      0.16,
    )),
    (document.getElementById("moreDebtIc").style.color = "#8B5E34"),
    (document.getElementById("moreDebtIc").innerHTML = iconHTML("wallet", 18)),
    setIconCircle("setGregIc", "calendar", "#4C7CE0"),
    setIconCircle("setExportIc", "download", "#1F6E43"),
    setIconCircle("setImportIc", "refresh", "#4C7CE0"),
    fillIconBtn("importBtn2", "refresh", 15),
    setIconCircle("setClearIc", "refresh", "#C9971A"),
    setIconCircle("setResetIc", "refresh", "#B0432F"));
}
function setIconCircle(e, t, n) {
  const o = document.getElementById(e);
  ((o.style.background = hexA(n, 0.16)),
    (o.style.color = n),
    (o.innerHTML = iconHTML(t, 17)));
}
function renderHome() {
  const e = todayEth(),
    t = new Date();
  ((document.getElementById("homeGreeting").innerHTML =
    '<span class="amh">' +
    greetingAm() +
    "</span> · " +
    fmtEthDate(e) +
    (state.showGregorian
      ? ' <span style="opacity:.7">(' +
        t.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) +
        ")</span>"
      : "")),
    (document.getElementById("heroBalance").textContent = fmt(totalBalance(!0))));
  const n = monthTotals(e.y, e.m);
  ((document.getElementById("heroIncome").textContent = fmt(n.inc)),
    (document.getElementById("heroExpense").textContent = fmt(n.exp)),
    (document.getElementById("homeQuick").innerHTML = [
      {
        ic: "arrowDown",
        c: "#1F6E43",
        t: "Add Income",
        fn: "openAdd('income')",
      },
      {
        ic: "arrowUp",
        c: "#B0432F",
        t: "Add Expense",
        fn: "openAdd('expense')",
      },
      { ic: "refresh", c: "#4C7CE0", t: "Transfer", fn: "openAdd('transfer')" },
      { ic: "calendar", c: "#C9971A", t: "Calendar", fn: "go('calendar')" },
    ]
      .map(
        (c) =>
          '<div class="qbtn" onclick="' +
          c.fn +
          '"><div class="ic-circle" style="background:' +
          hexA(c.c, 0.15) +
          ";color:" +
          c.c +
          '">' +
          iconHTML(c.ic, 17) +
          '</div><div class="t">' +
          c.t +
          "</div></div>",
      )
      .join("")));
  const o = document.getElementById("homeWelcome");
  (o &&
    ((o.style.display = !state.introSeen && !state.transactions.length ? "" : "none"),
    (o.innerHTML =
      '<div class="welcome-title">Welcome to Yene Birr</div><div class="welcome-sub">A simple way to understand where your money goes.</div><div class="welcome-steps"><div><b>Home</b><span>Your balance and changing spending patterns.</span></div><div><b>+</b><span>Add income, expenses, transfers, or accounts.</span></div><div><b>Analysis</b><span>Compare months, weeks, categories, and trends.</span></div></div><button class="welcome-close" onclick="dismissIntro()">Got it</button>')),
    (document.getElementById("homePerspective").innerHTML = homePerspectiveHTML()),
    (document.getElementById("homeDonutCard").innerHTML = homeDonut(e.y, e.m)));
  const a = [...state.transactions]
    .sort(
      (c, s) =>
        ethiopianToJDN(s.date.y, s.date.m, s.date.d) - ethiopianToJDN(c.date.y, c.date.m, c.date.d) ||
        (s.id > c.id ? 1 : -1),
    )
    .slice(0, 5);
  document.getElementById("homeRecent").innerHTML = txListHTML(a);
}
function greetingAm() {
  const e = new Date().getHours();
  return e < 12 ? "እንደምን አደርክ" : e < 17 ? "እንደምን ዋልክ" : "እንደምን አመሸህ";
}
function dismissIntro() {
  ((state.introSeen = !0), saveState(), renderHome());
}
function txListHTML(e, t) {
  return e.length
    ? e
        .map((n) => {
          if (n.type === "transfer") {
            const c = accById(n.accountId),
              s = accById(n.toAccountId);
            return (
              `<div class="tx-row" onclick="openEditTx('` +
              n.id +
              `')" style="cursor:pointer;"><div class="cat-tile" style="width:42px;height:42px;background:rgba(76,124,224,.15);color:#4C7CE0;">` +
              iconHTML("refresh", 20) +
              '</div><div class="tx-mid"><div class="tx-name">' +
              (n.note || "Transfer") +
              '</div><div class="tx-sub">' +
              c.name +
              " → " +
              s.name +
              " · " +
              fmtEthShort(n.date) +
              '</div></div><div class="tx-amt transfer">' +
              fmt(n.amount) +
              "</div></div>"
            );
          }
          const o = catById(n.categoryId),
            a = accById(n.accountId);
          return (
            `<div class="tx-row" onclick="openEditTx('` +
            n.id +
            `')" style="cursor:pointer;">` +
            catTile(o, 42) +
            '<div class="tx-mid"><div class="tx-name">' +
            (n.note || o.name) +
            '</div><div class="tx-sub">' +
            o.name +
            (" · " + a.name) +
            " · " +
            fmtEthShort(n.date) +
            '</div></div><div class="tx-amt ' +
            (n.type === "income" ? "in" : "out") +
            '">' +
            (n.type === "income" ? "+" : "−") +
            fmt(n.amount) +
            "</div></div>"
          );
        })
        .join("")
    : '<div class="empty"><div class="ic-circle">' +
        iconHTML("ledger", 22) +
        "</div>No transactions yet.<br>Tap the + button to add one.</div>";
}
function homeDonut(e, t) {
  const n = {};
  let o = 0;
  return (
    state.transactions.forEach((a) => {
      a.type === "expense" &&
        isInMonth(a, e, t) &&
        ((n[a.categoryId] = (n[a.categoryId] || 0) + a.amount),
        (o += a.amount));
    }),
    donutFromEntries(n, o)
  );
}
function donutFromEntries(e, t) {
  const n = Object.entries(e).sort((r, l) => l[1] - r[1]);
  if (!t)
    return (
      '<div class="empty"><div class="ic-circle">' +
      iconHTML("chart", 22) +
      "</div>No expenses recorded yet.</div>"
    );
  let o = 0;
  const a = 46,
    c = 2 * Math.PI * a;
  let s = n
      .map((r, l) => {
        const m = catById(r[0]),
          f = r[1] / t,
          M = f * c,
          p =
            '<circle cx="60" cy="60" r="' +
            a +
            '" fill="none" stroke="' +
            m.color +
            '" stroke-width="14" stroke-dasharray="' +
            M +
            " " +
            (c - M) +
            '" stroke-dashoffset="' +
            -o +
            '" stroke-linecap="butt" transform="rotate(-90 60 60)"/>';
        return ((o += M), p);
      })
      .join(""),
    i = n
      .slice(0, 7)
      .map((r) => {
        const l = catById(r[0]),
          m = Math.round((r[1] / t) * 100);
        return (
          '<div class="legend-row"><div class="sw" style="background:' +
          l.color +
          '"></div><div class="nm">' +
          l.name +
          '</div><div class="pct">' +
          m +
          "%</div></div>"
        );
      })
      .join("");
  return (
    '<div style="display:flex; align-items:center; gap:18px;"><svg width="120" height="120" viewBox="0 0 120 120" style="flex-shrink:0;">' +
    s +
    '<text x="60" y="57" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)" font-family="Manrope">' +
    Math.round(t).toLocaleString() +
    '</text><text x="60" y="71" text-anchor="middle" font-size="8.5" fill="var(--ink-soft)" font-family="Manrope">ETB</text></svg><div class="legend" style="flex:1; min-width:0;">' +
    i +
    "</div></div>"
  );
}
let calView = todayEth(),
  calSelected = null;
function calShift(e) {
  ((calView.m += e),
    calView.m > 13 && ((calView.m = 1), calView.y++),
    calView.m < 1 && ((calView.m = 13), calView.y--),
    (calSelected = null),
    renderCalendar());
}
function calToday() {
  ((calView = todayEth()), (calSelected = { ...calView }), renderCalendar());
}
function renderCalendar() {
  const e = ETH_MONTHS[calView.m - 1];
  document.getElementById("calMonthAm").textContent = e.am + " " + calView.y;
  const t = ethToGreg(calView.y, calView.m, 1);
  ((document.getElementById("calMonthG").textContent =
    e.en +
    " — " +
    new Date(t.y, t.m - 1, t.d).toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
    })),
    (document.getElementById("calWeekdays").innerHTML = ETH_WEEKDAYS.map(
      (s) => '<div class="amh">' + s + "</div>",
    ).join("")));
  const n = ethMonthLen(calView.y, calView.m),
    o = weekdayOfEth(calView.y, calView.m, 1),
    a = todayEth();
  let c = "";
  for (let s = 0; s < o; s++) c += '<div class="day pad"></div>';
  for (let s = 1; s <= n; s++) {
    const i = state.transactions.filter(
        (B) => B.date.y === calView.y && B.date.m === calView.m && B.date.d === s,
      ),
      r = i
        .filter((B) => B.type === "income")
        .reduce((B, T) => B + T.amount, 0),
      l = i
        .filter((B) => B.type === "expense")
        .reduce((B, T) => B + T.amount, 0),
      m = r - l,
      f = r > 0,
      M = l > 0,
      p =
        r || l
          ? '<div class="day-total ' +
            (m >= 0 ? "in" : "out") +
            '">' +
            (m >= 0 ? "+" : "−") +
            Math.round(Math.abs(m)).toLocaleString() +
            "</div>"
          : "",
      I = a.y === calView.y && a.m === calView.m && a.d === s,
      b = calSelected && calSelected.y === calView.y && calSelected.m === calView.m && calSelected.d === s;
    c +=
      '<div class="day ' +
      (I ? "today " : "") +
      (b ? "sel " : "") +
      '" onclick="calPick(' +
      s +
      ')"><div class="day-number">' +
      s +
      "</div>" +
      p +
      '<div class="dots">' +
      (f ? '<div class="dot inc"></div>' : "") +
      (M ? '<div class="dot exp"></div>' : "") +
      "</div></div>";
  }
  if (
    ((document.getElementById("calGrid").innerHTML = c),
    calSelected && calSelected.m === calView.m && calSelected.y === calView.y)
  ) {
    const s = state.transactions.filter(
        (m) => m.date.y === calSelected.y && m.date.m === calSelected.m && m.date.d === calSelected.d,
      ),
      i = s
        .filter((m) => m.type === "income")
        .reduce((m, f) => m + f.amount, 0),
      r = s
        .filter((m) => m.type === "expense")
        .reduce((m, f) => m + f.amount, 0),
      l = i - r;
    ((document.getElementById("calDayTitle").innerHTML =
      fmtEthDate(calSelected) +
      ' <span class="calendar-day-total ' +
      (l >= 0 ? "in" : "out") +
      '">' +
      (l >= 0 ? "+" : "−") +
      fmt(Math.abs(l)) +
      "</span>"),
      (document.getElementById("calDayList").innerHTML = txListHTML(s)));
  } else {
    document.getElementById("calDayTitle").textContent = "Select a day";
    const s = monthTotals(calView.y, calView.m);
    document.getElementById("calDayList").innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; padding:4px 2px;"><div style="color:var(--ink-soft); font-size:12px; font-weight:700;">Month total</div><div style="font-size:13px;"><span style="color:var(--good); font-weight:800;">+' +
      fmt(s.inc) +
      '</span> &nbsp; <span style="color:var(--danger); font-weight:800;">−' +
      fmt(s.exp) +
      "</span></div></div>";
  }
}
function calPick(e) {
  ((calSelected = { y: calView.y, m: calView.m, d: e }), renderCalendar());
}
function analysisShift(e) {
  F.analysisShift(e);
}
function openCategoryDetails(e) {
  F.openCategory(e);
}
function renderLedger() {
  F.renderLedger();
}
function renderAnalysis() {
  F.renderAnalysis();
}
function homePerspectiveHTML() {
  return F.homePerspectiveHTML();
}
function rankingDonut(e, t) {
  if (!t)
    return (
      '<div class="empty"><div class="ic-circle">' +
      iconHTML("chart", 22) +
      "</div>No expenses this month.</div>"
    );
  const n = 52,
    o = 2 * Math.PI * n,
    a = 70,
    c = 70;
  let s = 0;
  const i = e
    .map((l, m) => {
      const f = catById(l[0]),
        M = l[1] / t,
        p = M * o,
        I =
          '<circle cx="' +
          a +
          '" cy="' +
          c +
          '" r="' +
          n +
          '" fill="none" stroke="' +
          f.color +
          '" stroke-width="18" stroke-dasharray="' +
          p +
          " " +
          (o - p) +
          '" stroke-dashoffset="' +
          -s +
          '" stroke-linecap="butt" transform="rotate(-90 ' +
          a +
          " " +
          c +
          ')"/>';
      return ((s += p), I);
    })
    .join("");
  s = 0;
  const r = e
    .map((l, m) => {
      const f = l[1] / t,
        M = s + f / 2;
      if (((s += f), f < 0.04)) return "";
      const p = M * 2 * Math.PI - Math.PI / 2,
        I = 38,
        b = a + Math.cos(p) * I,
        B = c + Math.sin(p) * I,
        T = Math.round(f * 1e3) / 10;
      return (
        '<text x="' +
        b +
        '" y="' +
        B +
        '" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="800" fill="#fff" font-family="Manrope">' +
        T +
        "%</text>"
      );
    })
    .join("");
  return (
    '<div class="ranking-pie-wrap"><svg width="140" height="140" viewBox="0 0 140 140">' +
    i +
    r +
    '</svg><div class="ranking-pie-total"><div class="v">' +
    fmt(t) +
    '</div><div class="l">Total spent</div></div></div>'
  );
}
function toggleCategoryDetails(e) {
  openCategoryDetails(e);
}
function renderCategoryDetail() {
  F.renderCategoryDetail();
}
function rankingList(e, t, n) {
  return e.length
    ? e
        .map((o, a) => {
          const c = catById(o[0]),
            s = t ? (o[1] / t) * 100 : 0,
            i = Math.round(s * 10) / 10 + "%",
            r = n[o[0]] || 0,
            l = Math.max(2, Math.round(s));
          return (
            `<div class="rank-row" onclick="openCategoryDetails('` +
            o[0] +
            `')"><div class="rank-left"><div class="rank-icon" style="background:` +
            hexA(c.color, 0.15) +
            ";color:" +
            c.color +
            '">' +
            iconHTML(c.icon, 20) +
            '</div><div class="rank-meta"><div class="rank-name">' +
            (a + 1) +
            " " +
            c.name +
            '</div><div class="rank-sub">' +
            i +
            " · " +
            r +
            " bill" +
            (r === 1 ? "" : "s") +
            '</div><div class="rank-bar"><div class="rank-bar-fill" style="width:' +
            l +
            "%;background:" +
            c.color +
            '"></div></div></div></div><div class="rank-amt out">−' +
            fmt(o[1]) +
            "</div></div>"
          );
        })
        .join("")
    : "";
}
function renderBudget() {
  const e = todayEth();
  document.getElementById("budgetMonth").innerHTML =
    '<span class="amh">' + ETH_MONTHS[e.m - 1].am + "</span> " + e.y;
  const t = {};
  state.transactions.forEach((o) => {
    isCountable(o) &&
      o.type === "expense" &&
      isInMonth(o, e.y, e.m) &&
      (t[o.categoryId] = (t[o.categoryId] || 0) + o.amount);
  });
  const n = state.categories.filter((o) => o.type === "expense");
  document.getElementById("budgetList").innerHTML = n
    .map((o) => {
      const a = state.budgets.find(
          (r) => r.categoryId === o.id && r.y === e.y && r.m === e.m,
        ),
        c = t[o.id] || 0;
      if (!a)
        return (
          '<div class="budg-row"><div class="budg-top">' +
          catTile(o, 38) +
          '<div class="nm">' +
          o.name +
          `</div><div class="amt" style="color:var(--ink);" onclick="promptBudget('` +
          o.id +
          `')">Set budget</div></div></div>`
        );
      const s = Math.min(100, Math.round((c / a.limit) * 100)),
        i = s >= 100 ? "over" : s >= 80 ? "warn" : "";
      return (
        '<div class="budg-row"><div class="budg-top">' +
        catTile(o, 38) +
        '<div class="nm">' +
        o.name +
        `</div><div class="amt" onclick="promptBudget('` +
        o.id +
        `')">` +
        fmt(c) +
        " / " +
        fmt(a.limit) +
        '</div></div><div class="bar-bg"><div class="bar-fill ' +
        i +
        '" style="width:' +
        s +
        '%"></div></div></div>'
      );
    })
    .join("");
}
function promptBudget(e) {
  const t = todayEth(),
    n = state.budgets.find((c) => c.categoryId === e && c.y === t.y && c.m === t.m),
    o = prompt("Monthly budget for " + catById(e).name + " (ETB):", n ? n.limit : "");
  if (o === null) return;
  const a = parseFloat(o);
  if (isNaN(a) || a <= 0) {
    toast("Enter a valid amount");
    return;
  }
  (n
    ? (n.limit = a)
    : state.budgets.push({ categoryId: e, y: t.y, m: t.m, limit: a }),
    saveState(),
    renderBudget());
}
let catTab = "expense";
function setCatTab(e) {
  ((catTab = e),
    document
      .getElementById("catTabExpense")
      .classList.toggle("active", e === "expense"),
    document
      .getElementById("catTabIncome")
      .classList.toggle("active", e === "income"),
    renderCategories());
}
function renderCategories() {
  const e = state.categories.filter((t) => t.type === catTab);
  document.getElementById("catManageGrid").innerHTML =
    e
      .map(
        (t) =>
          `<div class="catcell" onclick="deleteCategory('` +
          t.id +
          `')">` +
          catTile(t, 40) +
          '<div class="n">' +
          t.name +
          "</div></div>",
      )
      .join("") +
    '<div class="catcell" onclick="openAddCategory()"><div class="cat-tile" style="width:40px;height:40px;background:var(--chip-bg);color:var(--ink-soft);">' +
    iconHTML("plus", 18) +
    '</div><div class="n">Add</div></div>';
}
function deleteCategory(e) {
  confirm("Remove this category?") &&
    ((state.categories = state.categories.filter((t) => t.id !== e)), saveState(), renderCategories());
}
let newCatType = "expense",
  selectedCatIcon = "other",
  selectedCatColor = COLOR_PALETTE[0];
function openAddCategory() {
  ((newCatType = catTab),
    setCatType(newCatType),
    (document.getElementById("catName").value = ""),
    (selectedCatIcon = ICON_KEYS[0]),
    (document.getElementById("catIconGrid").innerHTML = ICON_KEYS
      .map(
        (e, t) =>
          '<div class="iconcell ' +
          (t === 0 ? "sel" : "") +
          `" onclick="pickCatIcon(this,'` +
          e +
          `')" style="color:var(--ink);">` +
          iconHTML(e, 19) +
          "</div>",
      )
      .join("")),
    (selectedCatColor = COLOR_PALETTE[0]),
    (document.getElementById("catColorGrid").innerHTML = COLOR_PALETTE.slice(0, 12)
      .map(
        (e, t) =>
          '<div class="iconcell ' +
          (t === 0 ? "sel" : "") +
          `" onclick="pickCatColor(this,'` +
          e +
          `')" style="padding:0;"><div style="width:22px;height:22px;border-radius:50%;background:` +
          e +
          ';margin:auto;"></div></div>',
      )
      .join("")),
    document.getElementById("catOverlay").classList.add("show"));
}
function pickCatIcon(e, t) {
  ((selectedCatIcon = t),
    document
      .querySelectorAll("#catIconGrid .iconcell")
      .forEach((n) => n.classList.remove("sel")),
    e.classList.add("sel"));
}
function pickCatColor(e, t) {
  ((selectedCatColor = t),
    document
      .querySelectorAll("#catColorGrid .iconcell")
      .forEach((n) => n.classList.remove("sel")),
    e.classList.add("sel"));
}
function setCatType(e) {
  ((newCatType = e),
    document
      .getElementById("catTypeExpense")
      .classList.toggle("active", e === "expense"),
    document
      .getElementById("catTypeIncome")
      .classList.toggle("active", e === "income"));
}
function saveCategory() {
  const e = document.getElementById("catName").value.trim();
  if (!e) {
    toast("Enter a category name");
    return;
  }
  (state.categories.push({
    id: "c" + Date.now(),
    type: newCatType,
    name: e,
    icon: selectedCatIcon,
    color: selectedCatColor,
  }),
    saveState(),
    closeSheet("catOverlay"),
    renderCategories(),
    toast("Category added"));
}
let selectedAccIcon = "bank",
  editingAccId = null,
  accDashboardOn = !0;
function openAddAccount() {
  ((editingAccId = null),
    (accDashboardOn = !0),
    (document.getElementById("accSheetTitle").textContent = "New account"),
    (document.getElementById("accSaveBtn").textContent = "Add account"),
    (document.getElementById("accDeleteBtn").style.display = "none"),
    (document.getElementById("accName").value = ""),
    (document.getElementById("accStart").value = ""),
    (selectedAccIcon = ACCOUNT_ICON_KEYS[0]),
    (document.getElementById("accIconGrid").innerHTML = ACCOUNT_ICON_KEYS
      .map(
        (a, c) =>
          '<div class="iconcell ' +
          (c === 0 ? "sel" : "") +
          `" onclick="pickAccIcon(this,'` +
          a +
          `')" style="color:var(--ink);">` +
          iconHTML(a, 19) +
          "</div>",
      )
      .join("")));
  const e = document.getElementById("accSavingToggle");
  e && (e.classList.remove("on"), (e.dataset.on = "0"));
  const t = document.getElementById("accMonthlyGoal");
  t && (t.value = "");
  const n = document.getElementById("accYearlyGoal");
  n && (n.value = "");
  const o = document.getElementById("accGoalsFields");
  (o && (o.style.display = "none"),
    syncAccDashboardSwitch(),
    document.getElementById("accOverlay").classList.add("show"));
}
function openEditAccount(e) {
  const t = state.accounts.find((i) => i.id === e);
  if (!t) return;
  ((editingAccId = e),
    (accDashboardOn = t.dashboard !== !1),
    (document.getElementById("accSheetTitle").textContent = "Edit account"),
    (document.getElementById("accSaveBtn").textContent = "Save changes"),
    (document.getElementById("accDeleteBtn").style.display = "block"),
    (document.getElementById("accName").value = t.name),
    (document.getElementById("accStart").value = t.start || 0),
    (selectedAccIcon = t.icon || ACCOUNT_ICON_KEYS[0]),
    (document.getElementById("accIconGrid").innerHTML = ACCOUNT_ICON_KEYS
      .map(
        (i) =>
          '<div class="iconcell ' +
          (i === selectedAccIcon ? "sel" : "") +
          `" onclick="pickAccIcon(this,'` +
          i +
          `')" style="color:var(--ink);">` +
          iconHTML(i, 19) +
          "</div>",
      )
      .join("")));
  const n = t.type === "saving",
    o = document.getElementById("accSavingToggle");
  o && (o.classList.toggle("on", n), (o.dataset.on = n ? "1" : "0"));
  const a = document.getElementById("accGoalsFields");
  a && (a.style.display = n ? "" : "none");
  const c = document.getElementById("accMonthlyGoal");
  c && (c.value = t.monthlyGoal || "");
  const s = document.getElementById("accYearlyGoal");
  (s && (s.value = t.yearlyGoal || ""),
    syncAccDashboardSwitch(),
    document.getElementById("accOverlay").classList.add("show"));
}
function pickAccIcon(e, t) {
  ((selectedAccIcon = t),
    document
      .querySelectorAll("#accIconGrid .iconcell")
      .forEach((n) => n.classList.remove("sel")),
    e.classList.add("sel"));
}
function toggleAccSaving() {
  const e = document.getElementById("accSavingToggle"),
    t = e.dataset.on !== "1";
  ((e.dataset.on = t ? "1" : "0"), e.classList.toggle("on", t));
  const n = document.getElementById("accGoalsFields");
  n && (n.style.display = t ? "" : "none");
}
function syncAccDashboardSwitch() {
  const e = document.getElementById("accDashboardSwitch");
  e && e.classList.toggle("on", accDashboardOn);
}
function toggleAccountDashboard() {
  ((accDashboardOn = !accDashboardOn), syncAccDashboardSwitch());
}
function toggleDashboardAccount(e) {
  const t = state.accounts.find((n) => n.id === e);
  t &&
    ((t.dashboard = t.dashboard === !1),
    saveState(),
    renderLedger(),
    currentScreen === "home" && renderHome(),
    toast(t.dashboard ? "Account shown on Home" : "Account hidden from Home"));
}
function saveAccount() {
  var s, i;
  const e = document.getElementById("accName").value.trim();
  if (!e) {
    toast("Enter an account name");
    return;
  }
  const t = parseFloat(document.getElementById("accStart").value) || 0,
    n = document.getElementById("accSavingToggle"),
    o = n && n.dataset.on === "1",
    a =
      (o &&
        parseFloat(
          (s = document.getElementById("accMonthlyGoal")) == null
            ? void 0
            : s.value,
        )) ||
      0,
    c =
      (o &&
        parseFloat(
          (i = document.getElementById("accYearlyGoal")) == null
            ? void 0
            : i.value,
        )) ||
      0;
  if (editingAccId) {
    const r = state.accounts.find((l) => l.id === editingAccId);
    (r &&
      ((r.name = e),
      (r.icon = selectedAccIcon),
      (r.start = t),
      (r.type = o ? "saving" : "regular"),
      (r.monthlyGoal = a),
      (r.yearlyGoal = c),
      (r.dashboard = accDashboardOn)),
      saveState(),
      closeSheet("accOverlay"),
      render(),
      toast("Account updated"));
  } else
    (state.accounts.push({
      id: "a" + Date.now(),
      name: e,
      icon: selectedAccIcon,
      color: COLOR_PALETTE[state.accounts.length % COLOR_PALETTE.length],
      start: t,
      type: o ? "saving" : "regular",
      monthlyGoal: a,
      yearlyGoal: c,
      dashboard: accDashboardOn,
    }),
      saveState(),
      closeSheet("accOverlay"),
      renderLedger(),
      toast("Account added"));
  editingAccId = null;
}
function deleteAccount() {
  if (
    !editingAccId ||
    !confirm(
      "Delete this account? Transactions stay, but lose this account link.",
    )
  )
    return;
  const e = editingAccId;
  ((state.accounts = state.accounts.filter((t) => t.id !== e)),
    state.transactions.forEach((t) => {
      t.accountId === e &&
        (t.accountId = state.accounts[0] ? state.accounts[0].id : null);
    }),
    saveState(),
    closeSheet("accOverlay"),
    (editingAccId = null),
    render(),
    toast("Account deleted"));
}
let addType = "expense",
  addCatId = null,
  addAccId = null,
  addToAccId = null,
  addAmountStr = "",
  editingTxId = null;
function openAdd(e) {
  editingTxId = null;
  const t = {
    expense: "New expense",
    income: "New income",
    transfer: "Transfer between accounts",
  };
  ((document.getElementById("addSheetTitle").textContent =
    t[e] || "New transaction"),
    (document.getElementById("addSaveBtn").textContent =
      e === "transfer" ? "Transfer" : "Save transaction"),
    (document.getElementById("addDeleteBtn").style.display = "none"),
    setAddType(e),
    (addAmountStr = ""),
    renderAmt(),
    (document.getElementById("addNote").value = ""),
    fillDateSelectors(todayEth()),
    buildKeypad(),
    document.getElementById("addOverlay").classList.add("show"));
}
function openEditTx(e) {
  const t = state.transactions.find((o) => o.id === e);
  if (!t) return;
  if (
    ((editingTxId = e),
    (document.getElementById("addSheetTitle").textContent = "Edit transaction"),
    (document.getElementById("addSaveBtn").textContent = "Save changes"),
    (document.getElementById("addDeleteBtn").style.display = "block"),
    setAddType(t.type),
    (addAmountStr = String(t.amount)),
    renderAmt(),
    (addCatId = t.categoryId),
    (addAccId = t.accountId),
    (addToAccId = t.toAccountId || null),
    t.type !== "transfer")
  ) {
    const o = state.categories.filter((a) => a.type === t.type);
    document.getElementById("addCatGrid").innerHTML = o
      .map(
        (a) =>
          '<div class="catcell ' +
          (a.id === addCatId ? "sel" : "") +
          `" onclick="pickAddCat(this,'` +
          a.id +
          `')">` +
          catTile(a, 40) +
          '<div class="n">' +
          a.name +
          "</div></div>",
      )
      .join("");
  }
  document.getElementById("addAccChips").innerHTML = state.accounts
    .map(
      (o) =>
        '<div class="chip ' +
        (o.id === addAccId ? "active" : "") +
        `" onclick="pickAddAcc(this,'` +
        o.id +
        `')">` +
        iconHTML(o.icon, 14) +
        o.name +
        "</div>",
    )
    .join("");
  const n = document.getElementById("addToAccChips");
  (n &&
    (n.innerHTML = state.accounts
      .map(
        (o) =>
          '<div class="chip ' +
          (o.id === addToAccId ? "active" : "") +
          `" onclick="pickAddToAcc(this,'` +
          o.id +
          `')">` +
          iconHTML(o.icon, 14) +
          o.name +
          "</div>",
      )
      .join("")),
    (document.getElementById("addNote").value = t.note || ""),
    fillDateSelectors(t.date),
    buildKeypad(),
    document.getElementById("addOverlay").classList.add("show"));
}
function closeAdd() {
  (closeSheet("addOverlay"), (editingTxId = null));
}
function closeSheet(e) {
  document.getElementById(e).classList.remove("show");
}
function setAddType(e) {
  addType = e;
  const t = e === "transfer";
  (document
    .getElementById("typeExpense")
    .classList.toggle("active", e === "expense"),
    document
      .getElementById("typeIncome")
      .classList.toggle("active", e === "income"));
  const n = document.getElementById("typeTransfer");
  n && n.classList.toggle("active", t);
  const o = document.getElementById("addCatField"),
    a = document.getElementById("addToAccField"),
    c = document.getElementById("addFromLabel");
  if (
    (o && (o.style.display = t ? "none" : ""),
    a && (a.style.display = t ? "" : "none"),
    c && (c.textContent = t ? "From account" : "Account"),
    t)
  )
    addCatId = null;
  else {
    const i = state.categories.filter((r) => r.type === e);
    ((addCatId = i[0] ? i[0].id : null),
      (document.getElementById("addCatGrid").innerHTML = i
        .map(
          (r) =>
            '<div class="catcell ' +
            (r.id === addCatId ? "sel" : "") +
            `" onclick="pickAddCat(this,'` +
            r.id +
            `')">` +
            catTile(r, 40) +
            '<div class="n">' +
            r.name +
            "</div></div>",
        )
        .join("")));
  }
  ((addAccId = state.accounts[0] ? state.accounts[0].id : null),
    (addToAccId = state.accounts[1]
      ? state.accounts[1].id
      : state.accounts[0]
        ? state.accounts[0].id
        : null),
    (document.getElementById("addAccChips").innerHTML = state.accounts
      .map(
        (i) =>
          '<div class="chip ' +
          (i.id === addAccId ? "active" : "") +
          `" onclick="pickAddAcc(this,'` +
          i.id +
          `')">` +
          iconHTML(i.icon, 14) +
          i.name +
          "</div>",
      )
      .join("")));
  const s = document.getElementById("addToAccChips");
  s &&
    (s.innerHTML = state.accounts
      .map(
        (i) =>
          '<div class="chip ' +
          (i.id === addToAccId ? "active" : "") +
          `" onclick="pickAddToAcc(this,'` +
          i.id +
          `')">` +
          iconHTML(i.icon, 14) +
          i.name +
          "</div>",
      )
      .join(""));
}
function pickAddCat(e, t) {
  ((addCatId = t),
    document
      .querySelectorAll("#addCatGrid .catcell")
      .forEach((n) => n.classList.remove("sel")),
    e.classList.add("sel"));
}
function pickAddAcc(e, t) {
  ((addAccId = t),
    document
      .querySelectorAll("#addAccChips .chip")
      .forEach((n) => n.classList.remove("active")),
    e.classList.add("active"));
}
function pickAddToAcc(e, t) {
  ((addToAccId = t),
    document
      .querySelectorAll("#addToAccChips .chip")
      .forEach((n) => n.classList.remove("active")),
    e.classList.add("active"));
}
function setAmt(e) {
  ((addAmountStr = String(e)), renderAmt());
}
function renderAmt() {
  document.getElementById("addAmountDisplay").textContent = addAmountStr || "0";
}
function buildKeypad() {
  const e = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];
  document.getElementById("keypad").innerHTML = e
    .map((t) =>
      t === "⌫"
        ? '<div class="key" onclick="kpBack()">' + iconHTML("close", 16) + "</div>"
        : `<div class="key" onclick="kpPress('` + t + `')">` + t + "</div>",
    )
    .join("");
}
function kpPress(e) {
  (e === "." && addAmountStr.includes(".")) ||
    addAmountStr.replace(".", "").length >= 9 ||
    ((addAmountStr += e), renderAmt());
}
function kpBack() {
  ((addAmountStr = addAmountStr.slice(0, -1)), renderAmt());
}
function fillDateSelectors(e) {
  const t = document.getElementById("addDateMonth");
  ((t.innerHTML = ETH_MONTHS.map(
    (a, c) => '<option value="' + (c + 1) + '">' + a.am + "</option>",
  ).join("")),
    (t.value = e.m));
  const n = ethMonthLen(e.y, e.m),
    o = document.getElementById("addDateDay");
  ((o.innerHTML = Array.from({ length: n }, (a, c) => c + 1)
    .map((a) => '<option value="' + a + '">' + a + "</option>")
    .join("")),
    (o.value = e.d),
    (document.getElementById("addDateYear").value = e.y),
    (document.getElementById("addDateLabel").textContent = fmtEthDate(e)),
    (t.onchange = () => {
      const a = parseInt(document.getElementById("addDateYear").value),
        c = ethMonthLen(a, parseInt(t.value));
      o.innerHTML = Array.from({ length: c }, (s, i) => i + 1)
        .map((s) => '<option value="' + s + '">' + s + "</option>")
        .join("");
    }));
}
function saveTransaction() {
  const e = parseFloat(addAmountStr);
  if (!e || e <= 0) {
    toast("Enter a valid amount");
    return;
  }
  if (addType === "transfer") {
    if (!addAccId || !addToAccId) {
      toast("Pick from and to accounts");
      return;
    }
    if (addAccId === addToAccId) {
      toast("Choose different accounts");
      return;
    }
  } else {
    if (!addCatId) {
      toast("Pick a category");
      return;
    }
    if (!addAccId) {
      toast("Pick an account");
      return;
    }
  }
  const t = parseInt(document.getElementById("addDateYear").value),
    n = parseInt(document.getElementById("addDateMonth").value),
    o = parseInt(document.getElementById("addDateDay").value),
    a = document.getElementById("addNote").value.trim();
  if (editingTxId) {
    const c = state.transactions.find((s) => s.id === editingTxId);
    (c &&
      ((c.type = addType),
      (c.categoryId = addType === "transfer" ? null : addCatId),
      (c.accountId = addAccId),
      (c.toAccountId = addType === "transfer" ? addToAccId : null),
      (c.amount = e),
      (c.note = a),
      (c.date = { y: t, m: n, d: o })),
      saveState(),
      closeAdd(),
      toast("Transaction updated"),
      render());
  } else {
    const c = {
      id: "t" + Date.now(),
      type: addType,
      accountId: addAccId,
      amount: e,
      note: a,
      date: { y: t, m: n, d: o },
    };
    (addType === "transfer"
      ? ((c.toAccountId = addToAccId), (c.categoryId = null))
      : (c.categoryId = addCatId),
      state.transactions.push(c),
      saveState(),
      closeAdd(),
      toast(
        ({ income: "Income", expense: "Expense", transfer: "Transfer" }[addType] ||
          "Transaction") + " added",
      ),
      render());
  }
  editingTxId = null;
}
function deleteTransaction() {
  editingTxId &&
    confirm("Delete this transaction?") &&
    ((state.transactions = state.transactions.filter((e) => e.id !== editingTxId)),
    saveState(),
    closeAdd(),
    (editingTxId = null),
    toast("Transaction deleted"),
    render());
}
const THEMES = [
  { id: "green", name: "Green", c1: "#F2F8F4", c2: "#1F8A4C" },
  { id: "gold", name: "Meskel Gold", c1: "#FAF8F1", c2: "#C9971A" },
  { id: "coffee", name: "Coffee", c1: "#241712", c2: "#D4A24C" },
  { id: "indigo", name: "Indigo", c1: "#171A33", c2: "#E0B93D" },
  { id: "sky", name: "Sky Blue", c1: "#E8F4FC", c2: "#2B8ECF" },
  { id: "noir", name: "Noir", c1: "#0B0D12", c2: "#5B8CFF" },
];
function renderThemeRow() {
  ((document.getElementById("themeRow").innerHTML = THEMES.map(
    (e) =>
      '<button class="theme-sw ' +
      (state.theme === e.id ? "sel" : "") +
      `" onclick="setTheme('` +
      e.id +
      `')" aria-label="Use ` +
      e.name +
      ' theme"><div class="swatch" style="background:linear-gradient(135deg,' +
      e.c1 +
      " 50%," +
      e.c2 +
      ' 50%)"></div><div class="lbl">' +
      e.name +
      "</div></button>",
  ).join("")),
    document.getElementById("swGreg").classList.toggle("on", state.showGregorian),
    renderDebts());
}
function renderDebts() {
  const e = document.getElementById("debtLentList"),
    t = document.getElementById("debtBorrowedList");
  if (!e || !t) return;
  const n = state.debts.lent || [],
    o = state.debts.borrowed || [];
  ((e.innerHTML = n.length
    ? n
        .map(
          (r) =>
            '<div class="debt-row ' +
            (r.settled ? "settled" : "") +
            '"><div class="debt-mid"><div class="debt-name">' +
            r.person +
            '</div><div class="debt-sub">' +
            (r.note || "") +
            " · " +
            fmtEthShort(r.date) +
            (r.settled ? " · settled" : "") +
            '</div></div><div class="debt-amt out">' +
            fmt(r.amount) +
            `</div><div class="debt-acts"><button class="debt-btn" onclick="toggleDebtSettled('lent','` +
            r.id +
            `')">` +
            (r.settled ? "↺" : "✓") +
            `</button><button class="debt-btn danger" onclick="deleteDebt('lent','` +
            r.id +
            `')">×</button></div></div>`,
        )
        .join("")
    : '<div class="empty-sm">No money lent yet</div>'),
    (t.innerHTML = o.length
      ? o
          .map(
            (r) =>
              '<div class="debt-row ' +
              (r.settled ? "settled" : "") +
              '"><div class="debt-mid"><div class="debt-name">' +
              r.person +
              '</div><div class="debt-sub">' +
              (r.note || "") +
              " · " +
              fmtEthShort(r.date) +
              (r.settled ? " · settled" : "") +
              '</div></div><div class="debt-amt in">' +
              fmt(r.amount) +
              `</div><div class="debt-acts"><button class="debt-btn" onclick="toggleDebtSettled('borrowed','` +
              r.id +
              `')">` +
              (r.settled ? "↺" : "✓") +
              `</button><button class="debt-btn danger" onclick="deleteDebt('borrowed','` +
              r.id +
              `')">×</button></div></div>`,
          )
          .join("")
      : '<div class="empty-sm">No money borrowed yet</div>'));
  const a = n.filter((r) => !r.settled).reduce((r, l) => r + l.amount, 0),
    c = o.filter((r) => !r.settled).reduce((r, l) => r + l.amount, 0),
    s = document.getElementById("debtLentSum"),
    i = document.getElementById("debtBorrowedSum");
  (s && (s.textContent = fmt(a)), i && (i.textContent = fmt(c)));
}
let debtAccountId = null;
function renderDebtAccChips() {
  document.getElementById("debtAccChips").innerHTML = state.accounts
    .map(
      (e) =>
        '<div class="chip ' +
        (e.id === debtAccountId ? "active" : "") +
        `" onclick="pickDebtAccount('` +
        e.id +
        `')">` +
        iconHTML(e.icon, 14) +
        e.name +
        "</div>",
    )
    .join("");
}
function pickDebtAccount(e) {
  ((debtAccountId = e), renderDebtAccChips());
}
function openAddDebt(e) {
  ((document.getElementById("debtKind").value = e),
    (document.getElementById("debtSheetTitle").textContent =
      e === "lent" ? "ያበደርኩት · Money I lent" : "የተበደርኩት · Money I borrowed"),
    (document.getElementById("debtPerson").value = ""),
    (document.getElementById("debtAmount").value = ""),
    (document.getElementById("debtNote").value = ""));
  const t = todayEth();
  ((document.getElementById("debtDate").value = t.y + "-" + t.m + "-" + t.d),
    (debtAccountId = state.accounts[0] ? state.accounts[0].id : null),
    renderDebtAccChips(),
    document.getElementById("debtOverlay").classList.add("show"));
}
function saveDebt() {
  const e = document.getElementById("debtKind").value,
    t = document.getElementById("debtPerson").value.trim(),
    n = parseFloat(document.getElementById("debtAmount").value);
  if (!t) {
    toast("Enter person name");
    return;
  }
  if (!n || n <= 0) {
    toast("Enter amount");
    return;
  }
  if (!debtAccountId) {
    toast("Choose an account");
    return;
  }
  const o = document.getElementById("debtNote").value.trim(),
    a = document.getElementById("debtDate").value || "";
  let c, s, i;
  if (a.includes("-")) {
    const l = a.split("-").map(Number);
    ((c = l[0]), (s = l[1]), (i = l[2]));
  } else {
    const l = todayEth();
    ((c = l.y), (s = l.m), (i = l.d));
  }
  const r = "d" + Date.now();
  (state.debts[e].push({
    id: r,
    person: t,
    amount: n,
    note: o,
    date: { y: c, m: s, d: i },
    settled: !1,
    accountId: debtAccountId,
  }),
    state.transactions.push({
      id: "debt-t" + Date.now(),
      kind: "debt",
      debtId: r,
      debtKind: e,
      type: e === "lent" ? "expense" : "income",
      categoryId: null,
      accountId: debtAccountId,
      amount: n,
      note: (e === "lent" ? "Lent to " : "Borrowed from ") + t,
      date: { y: c, m: s, d: i },
    }),
    saveState(),
    closeSheet("debtOverlay"),
    renderDebts(),
    toast("Saved"));
}
function toggleDebtSettled(e, t) {
  var o;
  const n = state.debts[e].find((a) => a.id === t);
  if (n) {
    n.settled = !n.settled;
    const a = "debt-s" + t;
    ((state.transactions = state.transactions.filter((c) => c.id !== a)),
      n.settled &&
        state.transactions.push({
          id: a,
          kind: "debt-settlement",
          debtId: t,
          type: e === "lent" ? "income" : "expense",
          categoryId: null,
          accountId:
            n.accountId || ((o = state.accounts[0]) == null ? void 0 : o.id),
          amount: n.amount,
          note: (e === "lent" ? "Received from " : "Repaid to ") + n.person,
          date: todayEth(),
        }),
      saveState(),
      renderDebts(),
      render());
  }
}
function deleteDebt(e, t) {
  confirm("Remove this record?") &&
    ((state.debts[e] = state.debts[e].filter((n) => n.id !== t)),
    (state.transactions = state.transactions.filter((n) => n.debtId !== t)),
    saveState(),
    renderDebts(),
    toast("Removed"));
}
function setTheme(e) {
  ((state.theme = e), document.body.setAttribute("data-theme", e), saveState(), renderIcons(), renderThemeRow());
}
function toggleGregorian() {
  ((state.showGregorian = !state.showGregorian), saveState(), renderThemeRow(), currentScreen === "home" && renderHome());
}
function clearAllTransactions() {
  const e = state.transactions.length;
  ((state.transactions = []),
    state.accounts.forEach((t) => {
      ["a1", "a2", "a3"].includes(t.id) && (t.start = 0);
    }),
    saveState(),
    toast(e ? "Cleared " + e + " transactions" : "No transactions to clear"),
    render());
}
function resetApp() {
  confirm("This erases all your data. Continue?") &&
    (localStorage.removeItem("yenebirr_state_v2"),
    (state = loadState()),
    document.body.setAttribute("data-theme", state.theme),
    renderIcons(),
    go("home"));
}
function csvCell(e) {
  const t = String(e ?? "");
  return /[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}
async function exportCSV() {
  const e = [
    [
      "ID",
      "Date (Ethiopian)",
      "Type",
      "Category",
      "Account",
      "To Account",
      "Amount",
      "Note",
    ],
  ];
  [...state.transactions]
    .sort(
      (n, o) =>
        ethiopianToJDN(n.date.y, n.date.m, n.date.d) - ethiopianToJDN(o.date.y, o.date.m, o.date.d),
    )
    .forEach((n) => {
      n.type === "transfer"
        ? e.push([
            n.id,
            fmtEthDate(n.date),
            "transfer",
            "—",
            accById(n.accountId).name,
            accById(n.toAccountId).name,
            n.amount,
            n.note || "",
          ])
        : e.push([
            n.id,
            fmtEthDate(n.date),
            n.type,
            n.kind || catById(n.categoryId).name,
            accById(n.accountId).name,
            "",
            n.amount,
            n.note || "",
          ]);
    });
  const t = e.map((n) => n.map(csvCell).join(",")).join(`\r
`);
  try {
    const n = await saveCsvFile(t, "yenebirr-transactions.csv");
    toast(n.mode === "native" ? "CSV ready to save or share" : "CSV exported");
  } catch (n) {
    (console.error("CSV export failed", n),
      toast("CSV export failed — please try again"));
  }
}
function parseCsv(e) {
  const t = [];
  let n = [],
    o = "",
    a = !1;
  for (let c = 0; c < e.length; c++) {
    const s = e[c],
      i = e[c + 1];
    if (s === '"' && a && i === '"') {
      ((o += '"'), c++);
      continue;
    }
    if (s === '"') {
      a = !a;
      continue;
    }
    if (s === "," && !a) {
      (n.push(o), (o = ""));
      continue;
    }
    if (
      (s ===
        `
` ||
        s === "\r") &&
      !a
    ) {
      (s === "\r" &&
        i ===
          `
` &&
        c++,
        n.push(o),
        n.some((r) => r !== "") && t.push(n),
        (n = []),
        (o = ""));
      continue;
    }
    o += s;
  }
  return ((o !== "" || n.length) && (n.push(o), t.push(n)), t);
}
function parseEthDateText(e) {
  const t = String(e || "")
    .trim()
    .match(/^(.+?)\s+(\d+),\s*(\d+)$/);
  if (!t) return null;
  const n =
      ETH_MONTHS.findIndex(
        (c) => c.am === t[1] || c.en.toLowerCase() === t[1].toLowerCase(),
      ) + 1,
    o = Number(t[2]),
    a = Number(t[3]);
  return n > 0 && o >= 1 && o <= ethMonthLen(a, n) ? { y: a, m: n, d: o } : null;
}
async function importCSV(e) {
  const t = e.target.files && e.target.files[0];
  if (((e.target.value = ""), !!t))
    try {
      const n = parseCsv(await t.text());
      if (!n.length) throw Error("empty");
      const o = n[0].map((b) => b.toLowerCase().trim()),
        a = (b) => o.indexOf(b),
        c = a("date (ethiopian)"),
        s = a("type"),
        i = a("category"),
        r = a("account"),
        l = a("to account"),
        m = a("amount"),
        f = a("note"),
        M = a("id");
      if (c < 0 || s < 0 || r < 0 || m < 0) throw Error("format");
      let p = 0,
        I = 0;
      (n.slice(1).forEach((b, B) => {
        const T = parseEthDateText(b[c]),
          F = (b[s] || "").toLowerCase().trim(),
          _ = Number(String(b[m] || "").replace(/,/g, "")),
          R =
            String((M >= 0 && b[M]) || "").trim() || "t" + Date.now() + "_" + B;
        if (
          !T ||
          !["income", "expense", "transfer"].includes(F) ||
          !Number.isFinite(_) ||
          _ <= 0 ||
          state.transactions.some((E) => E.id === R)
        ) {
          I++;
          return;
        }
        const Q =
          String(b[r] || "")
            .replace(/\s*→\s*.*/, "")
            .trim() || "Imported account";
        let O = state.accounts.find(
          (E) => E.name.toLowerCase() === Q.toLowerCase(),
        );
        if (
          (O ||
            ((O = {
              id: "a" + Date.now() + B,
              name: Q,
              icon: "wallet",
              color: COLOR_PALETTE[state.accounts.length % COLOR_PALETTE.length],
              start: 0,
              type: "regular",
              dashboard: !0,
            }),
            state.accounts.push(O)),
          F === "transfer")
        ) {
          const E = String((l >= 0 && b[l]) || "").trim();
          if (!E) {
            I++;
            return;
          }
          let P = state.accounts.find(
            (j) => j.name.toLowerCase() === E.toLowerCase(),
          );
          (P ||
            ((P = {
              id: "a" + Date.now() + "to" + B,
              name: E,
              icon: "wallet",
              color: COLOR_PALETTE[state.accounts.length % COLOR_PALETTE.length],
              start: 0,
              type: "regular",
              dashboard: !0,
            }),
            state.accounts.push(P)),
            state.transactions.push({
              id: R,
              type: F,
              accountId: O.id,
              toAccountId: P.id,
              amount: _,
              note: (f >= 0 && b[f]) || "",
              date: T,
            }),
            p++);
          return;
        }
        const g = F === "income" ? "income" : "expense",
          u = String((i >= 0 && b[i]) || "Other").trim() || "Other";
        let C = state.categories.find(
          (E) => E.type === g && E.name.toLowerCase() === u.toLowerCase(),
        );
        (C ||
          ((C = {
            id: "c" + Date.now() + B,
            type: g,
            name: u,
            icon: g === "income" ? "coin" : "other",
            color: g === "income" ? "#1F6E43" : "#6E637A",
          }),
          state.categories.push(C)),
          state.transactions.push({
            id: R,
            type: F,
            categoryId: C.id,
            accountId: O.id,
            amount: _,
            note: (f >= 0 && b[f]) || "",
            date: T,
          }),
          p++);
      }),
        saveState(),
        render(),
        toast(
          "Imported " +
            p +
            " transaction" +
            (p === 1 ? "" : "s") +
            (I ? " · skipped " + I : ""),
        ));
    } catch {
      toast("CSV import failed: use a Yene Birr export file");
    }
}
function iconSVG() {
  return (
    '<svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ibg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A1B3D"/><stop offset="0.55" stop-color="#4A2A55"/><stop offset="1" stop-color="#C9971A"/></linearGradient></defs><rect width="100" height="100" fill="url(#ibg)"/><g transform="translate(50,50)">' +
    [0, 90, 180, 270]
      .map(
        (e) =>
          '<path transform="rotate(' +
          e +
          ')" d="M0,0 L0,-34 A17,17 0 0 1 17,-17 Z" fill="#F3E9DD" opacity="0.95"/>',
      )
      .join("") +
    '<circle r="9" fill="#E0B93D"/></g></svg>'
  );
}
function renderIcons() {
  ((document.getElementById("homeIcon").innerHTML = iconSVG()),
    (document.getElementById("bigIcon").innerHTML = iconSVG()));
}
function render() {
  currentScreen === "home"
    ? renderHome()
    : currentScreen === "calendar"
      ? renderCalendar()
      : currentScreen === "ledger"
        ? renderLedger()
        : currentScreen === "analysis"
          ? renderAnalysis()
          : currentScreen === "more"
            ? renderThemeRow()
            : currentScreen === "budget"
              ? renderBudget()
              : currentScreen === "categories"
                ? renderCategories()
                : currentScreen === "category-detail"
                  ? renderCategoryDetail()
                  : currentScreen === "debts" && renderDebts();
}
document.body.setAttribute("data-theme", state.theme || "green");
F.initFeatures({
  get state() {
    return state;
  },
  fmt, catById, accById, accBalance, iconHTML, catTile, toast, go,
  ETH_MONTHS, todayEth, ethMonthLen, ethiopianToJDN, jdnToEthiopian, weekdayOfEth,
  openEditAccount, openAddAccount, openEditTx, toggleDashboardAccount,
  rankingDonut, rankingList,
});
calSelected = todayEth();
fillStaticIcons();
renderIcons();
render();
setTimeout(function () {
  const e = document.getElementById("splash");
  e && e.classList.add("hide");
}, 1600);
Object.assign(window, {
  go: go,
  openAdd: openAdd,
  closeAdd: closeAdd,
  closeSheet: closeSheet,
  exportCSV: exportCSV,
  importCSV: importCSV,
  calToday: calToday,
  calShift: calShift,
  calPick: calPick,
  openAddAccount: openAddAccount,
  openEditAccount: openEditAccount,
  pickAccIcon: pickAccIcon,
  saveAccount: saveAccount,
  deleteAccount: deleteAccount,
  toggleAccSaving: toggleAccSaving,
  toggleAccountDashboard: toggleAccountDashboard,
  toggleDashboardAccount: toggleDashboardAccount,
  categoryBack: F.categoryBack,
  openAddCategory: openAddCategory,
  pickCatIcon: pickCatIcon,
  pickCatColor: pickCatColor,
  setCatType: setCatType,
  saveCategory: saveCategory,
  deleteCategory: deleteCategory,
  setCatTab: setCatTab,
  promptBudget: promptBudget,
  setAddType: setAddType,
  pickAddCat: pickAddCat,
  pickAddAcc: pickAddAcc,
  pickAddToAcc: pickAddToAcc,
  setAmt: setAmt,
  kpPress: kpPress,
  kpBack: kpBack,
  saveTransaction: saveTransaction,
  openEditTx: openEditTx,
  deleteTransaction: deleteTransaction,
  setTheme: setTheme,
  toggleGregorian: toggleGregorian,
  clearAllTransactions: clearAllTransactions,
  resetApp: resetApp,
  dismissIntro: dismissIntro,
  analysisShift: analysisShift,
  toggleCategoryDetails: toggleCategoryDetails,
  openCategoryDetails: openCategoryDetails,
  openAddDebt: openAddDebt,
  saveDebt: saveDebt,
  toggleDebtSettled: toggleDebtSettled,
  deleteDebt: deleteDebt,
  pickDebtAccount: pickDebtAccount,
});
