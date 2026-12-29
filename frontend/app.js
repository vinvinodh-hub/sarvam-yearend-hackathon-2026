const app = document.querySelector("#app");
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    (v || 0) / 100,
  );
const quant = (q) =>
  Number(q / 1000).toLocaleString("en-IN", { maximumFractionDigits: 3 });
const languages = [
  ["bn", "Bengali", "bn-IN"], ["en", "English (India)", "en-IN"],
  ["gu", "Gujarati", "gu-IN"], ["hi", "Hindi", "hi-IN"],
  ["kn", "Kannada", "kn-IN"], ["ml", "Malayalam", "ml-IN"],
  ["mr", "Marathi", "mr-IN"], ["od", "Odia", "od-IN"],
  ["pa", "Punjabi", "pa-IN"], ["ta", "Tamil", "ta-IN"],
  ["te", "Telugu", "te-IN"],
];
const storedLanguage = localStorage.getItem("pilot-language");
const initialLanguage = languages.some(([code]) => code === storedLanguage) ? storedLanguage : "en";
const languageCode = () => languages.find(([code]) => code === state.lang)[2];
const languageSelect = () => '<label class="language-select">Language <select data-language aria-label="Interface and voice language">' + languages.map(([code, name, api]) => '<option value="' + code + '" ' + (state.lang === code ? 'selected' : '') + '>' + name + ' (' + api + ')</option>').join('') + '</select>' + (['en','ta'].includes(state.lang) ? '' : '<small>Some interface text remains in English.</small>') + '</label>';
const state = {
  backendAvailable: false,
  user: null,
  page: "home",
  lang: initialLanguage,
  products: [],
  orders: [],
  sales: [],
  history: [],
  historyMeta: {page:1,pageSize:20,total:0,totalPages:0,hasPrevious:false,hasNext:false},
  historyQuery: "",
  historyDateFrom: "",
  historyDateTo: "",
  historyPayment: "",
  historyLoading: false,
  historyError: "",
  build: { version: "local", build: "local development" },
  invoices: [],
  summary: {},
  cart: new Map(),
  invalidCart: new Set(),
  payment: null,
  clarification: null,
  draft: null,
  receipt: null,
  notice: "",
  error: false,
  modal: null,
  invoice: null,
  po: "",
  received: new Map(),
  selectedSupplier: "",
  poCart: new Map(),
  ai: false,
  recording: false,
  busy: false,
};
const ta = {
  Home: "முகப்பு",
  Billing: "விற்பனை",
  Inventory: "சரக்கு",
  Orders: "கொள்முதல்",
  Receiving: "வரவு",
  "Create bill": "பில் உருவாக்கு",
  "Check stock": "சரக்கு காண்க",
  "Purchase orders": "கொள்முதல்",
  "Receive goods": "சரக்கு பெறுக",
  "Today’s sales": "இன்றைய விற்பனை",
  "Low stock": "குறைந்த சரக்கு",
  "Open orders": "நிலுவை ஆர்டர்கள்",
  "How can I help?": "என்ன உதவி வேண்டும்?",
  "Speak or type your request in Tamil or English.":
    "தமிழ் அல்லது ஆங்கிலத்தில் பேசுங்கள் அல்லது எழுதுங்கள்.",
  "Ask Pilot": "கேட்கவும்",
  "Quick actions": "விரைவு செயல்கள்",
  Dashboard: "முகப்பு",
  "Confirm & generate receipt": "உறுதிசெய்து பில் உருவாக்கு",
  "Search catalogue": "பொருள் தேடுக",
  "Sign out": "வெளியேறு",
};
const t = (x) => (state.lang === "ta" ? ta[x] || x : x);
const nav = [
  ["home", "Home", "⌂"],
  ["billing", "Billing", "▤"],
  ["bill-history", "Bill history", "▣"],
  ["inventory", "Inventory", "▦"],
  ["orders", "Orders", "▣"],
  ["receiving", "Receiving", "⇩"],
];
async function api(path, method = "GET", body, extra = {}) {
  const headers = { ...extra };
  let payload = body;
  if (body !== undefined && !(body instanceof Blob)) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  const r = await fetch("/api/v1" + path, { method, headers, body: payload });
  const v = await r.json();
  if (!r.ok) throw Error(v.error || "Request failed");
  return v;
}
function msg(message, error = false) {
  state.notice = message;
  state.error = error;
  render();
}
async function action(fn) {
  if (state.busy) return;
  state.busy = true;
  try {
    await fn();
  } catch (e) {
    state.notice = e.message;
    state.error = true;
  } finally {
    state.busy = false;
    render();
  }
}
async function refresh() {
  const [products, orders, summary, sales, invoices] =
    await Promise.all([
      api("/products"),
      api("/purchase-orders"),
      api("/reports/daily"),
      api("/sales"),
      api("/invoices"),
    ]);
  state.products=products; state.orders=orders; state.summary=summary; state.sales=sales.items; state.invoices=invoices;
}
const product = (sku) => state.products.find((p) => p.sku === sku);
function validQuantity(p, value) {
  const text = String(value ?? "");
  return (
    /^\d{1,5}(?:\.\d{1,3})?$/.test(text) &&
    Number(text) >= 1 &&
    (p?.unit !== "piece" || Number.isInteger(Number(text)))
  );
}
function addToCart(sku, quantity) {
  const p = product(sku);
  if (!p || !validQuantity(p, quantity)) return false;
  const previous = Number(state.cart.get(sku) || 0),
    next = Math.round((previous + Number(quantity)) * 1000) / 1000;
  if (!validQuantity(p, next)) return false;
  state.cart.set(sku, String(next));
  return true;
}
function cartReady() {
  return (
    state.cart.size > 0 &&
    state.invalidCart.size === 0 &&
    !state.clarification?.unresolved.length &&
    !state.clarification?.unmatched?.length &&
    ["cash", "upi"].includes(state.payment) &&
    [...state.cart].every(([sku, quantity]) =>
      validQuantity(product(sku), quantity),
    )
  );
}

const buildInfo = () =>
  "<span>Version " +
  esc(state.build.version) +
  " · Build " +
  esc(state.build.build) +
  "</span>";
const credits = () =>
  "<p>Built by ZVERZE SOLUTIONS PVT. LTD.<br>Powered by Sarvam AI</p>";
const loginFooter = () =>
  '<footer class="login-footer" aria-label="Credits"><span>Built by <a href="https://www.zverzesolutions.com/">ZVERZE SOLUTIONS PVT. LTD.</a></span><span class="credit-divider" aria-hidden="true"> | </span><span>Powered by <a href="https://www.sarvam.ai/">Sarvam AI</a></span></footer>';
const passwordEye = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/><path class="eye-slash" d="M3 3 21 21"/></svg>';
const billNumber = (sale) =>
  sale?.receipt
    ? "Bill number: " + esc(sale.receipt)
    : "Draft bill · number assigned after confirmation";
const pill = (text, kind = "") =>
  '<span class="pill ' + kind + '">' + esc(text) + "</span>";
const title = (h, sub, button = "") =>
  '<div class="titlebar"><div><h1>' +
  esc(t(h)) +
  '</h1><p class="sub">' +
  esc(sub) +
  "</p></div>" +
  button +
  "</div>";
const empty = (text) => '<div class="empty">' + esc(text) + "</div>";
const button = (label, action, cls = "", data = "") =>
  '<button class="' +
  cls +
  '" data-action="' +
  action +
  '" ' +
  data +
  ">" +
  esc(t(label)) +
  "</button>";
function navHTML() {
  return nav
    .map(
      ([id, label, icon]) =>
        '<button class="' +
        (state.page === id ? "active" : "") +
        '" data-page="' +
        id +
        '"><span class="nav-icon">' +
        icon +
        "</span>" +
        esc(t(label)) +
        "</button>",
    )
    .join("");
}
function login() {
  return (
    '<main class="login"><div class="panel"><div class="brand"><span class="brandmark">✦</span><div>Shop Pilot AI</div></div><h1>Welcome back</h1><p class="sub">Sign in to manage your electrical shop.</p>' +
    (state.notice
      ? '<div class="notice error">' + esc(state.notice) + "</div>"
      : "") +
    languageSelect() + '<form id="login"><label>Account<select name="username"><option value="owner">Owner</option><option value="staff">Staff</option></select></label><label>Password<span class="password-field"><input id="login-password" type="password" name="password" required autocomplete="current-password"><button type="button" class="password-toggle" data-action="toggle-password" aria-label="Show password" aria-controls="login-password" aria-pressed="false" title="Show password">' + passwordEye + '</button></span></label><button class="primary">Sign in</button></form><p class="build-info login-build">' + buildInfo() + '</p></div>' + loginFooter() + '</main>'
  );
}
function staticPreview() {
  return '<main class="login"><section class="panel"><div class="brand"><span class="brandmark">✦</span><div>Shop Pilot AI</div></div><h1>Frontend preview</h1><p class="sub">The Shop Pilot interface is live.</p><div class="notice" role="status">The backend is not deployed yet. Sign-in, shop data, billing, AI, and invoice uploads are unavailable in this preview.</div><p class="note">This page serves the frontend only. Backend connection will be configured later.</p></section></main>';
}
function render() {
  state.invalidCart.clear();
  document.documentElement.lang = state.lang;
  if (!state.user) {
    app.innerHTML = state.backendAvailable ? login() : staticPreview();
    return;
  }
  const page =
    state.page === "receipt"
      ? receipt()
      : (
          { home, billing, "bill-history": billHistory, inventory, orders, receiving }[
            state.page
          ] || home
        )();
  app.innerHTML =
    '<div class="shell"><aside class="side"><div class="brand"><span class="brandmark">✦</span><div>Shop Pilot AI<small>Sri Pilot Electricals</small></div></div><nav>' +
    navHTML() +
    '</nav><div class="sidefoot">' +
    buildInfo() +
    credits() +
    '</div></aside><main class="main"><header class="top"><div class="shop"><span class="mobile-brand">Shop Pilot AI</span> Sri Pilot Electricals<small>Single shop workspace · INR</small></div><div class="controls">' +
    pill(
      state.ai ? "AI configured" : "Manual mode",
      state.ai ? "" : "neutral",
    ) +
    '<button data-action="language">' +
    (state.lang === "en" ? "தமிழ்" : "English") +
    '</button>' + languageSelect() + '<span class="role">' +
    esc(state.user.role) +
    "</span>" +
    button("Sign out", "logout") +
    '</div></header><div class="content">' +
    (state.notice
      ? '<div class="notice ' +
        (state.error ? "error" : "") +
        '" role="status">' +
        esc(state.notice) +
        " " +
        button("Dismiss", "dismiss", "light") +
        "</div>"
      : "") +
    clarificationHTML() +
    page +
    '</div></main><nav class="bottom">' +
    navHTML() +
    "</nav></div>" +
    (state.modal ? modalHTML() : "");
}
function clarificationChoiceAllowed(entry, sku) {
  const q = String(entry.search ?? "")
    .trim()
    .toLocaleLowerCase();
  const p = product(sku);
  return (
    !!p &&
    (q
      ? [p.name, p.sku, p.category, p.aliases]
          .join(" ")
          .toLocaleLowerCase()
          .includes(q)
      : entry.options.some((x) => x.sku === sku))
  );
}
function clarificationChoices(entry, index) {
  const q = String(entry.search ?? "")
    .trim()
    .toLocaleLowerCase();
  const matches = q
    ? state.products
        .filter((p) =>
          [p.name, p.sku, p.category, p.aliases]
            .join(" ")
            .toLocaleLowerCase()
            .includes(q),
        )
        .slice(0, 18)
    : entry.options.filter((option) => product(option.sku));
  return matches.length
    ? '<div class="inline">' +
        matches
          .map((p) =>
            button(
              p.name + " · " + p.sku,
              "choose-candidate",
              "light",
              'data-index="' + index + '" data-sku="' + esc(p.sku) + '"',
            ),
          )
          .join("") +
        "</div>"
    : '<p role="status">No catalogue matches. Try another search or remove this item.</p>';
}
function clarificationHTML() {
  const c = state.clarification;
  if (!c) return "";
  return (
    '<section class="notice" role="status" aria-label="Products needing attention"><strong>Products needing attention</strong>' +
    c.unresolved
      .map(
        (entry, index) =>
          '<div class="match-issue"><span class="unmatched" aria-label="Unmatched product: ' +
          esc(entry.phrase) +
          '">' +
          esc(entry.phrase) +
          "</span><label>Quantity for " +
          esc(entry.phrase) +
          '<input type="number" min="0.001" step="0.001" value="' +
          esc(entry.quantity ?? "") +
          '" data-unresolved-quantity="' +
          index +
          '" aria-label="Quantity for unmatched product ' +
          esc(entry.phrase) +
          '"></label><label>Search catalogue for ' +
          esc(entry.phrase) +
          '<input type="search" value="' +
          esc(entry.search ?? "") +
          '" data-unresolved-search="' +
          index +
          '" aria-label="Search catalogue for ' +
          esc(entry.phrase) +
          '"></label><div data-unresolved-results="' +
          index +
          '">' +
          clarificationChoices(entry, index) +
          "</div>" +
          button(
            "Remove item",
            "remove-unresolved",
            "danger",
            'data-index="' + index + '"',
          ) +
          "</div>",
      )
      .join("") +
    (c.unmatched || [])
      .map(
        (phrase) =>
          '<p><span class="unmatched" aria-label="Unmatched product: ' +
          esc(phrase) +
          '">' +
          esc(phrase) +
          "</span></p>",
      )
      .join("") +
    "</section>"
  );
}

function voiceWidget() {
  return (
    '<div class="voice"><button class="mic ' +
    (state.recording ? "recording" : "") +
    '" data-action="record" title="' +
    (state.recording ? "Stop recording" : "Record command") +
    '" aria-label="Record or stop command">' +
    (state.recording ? "■" : "🎙") +
    '</button><div class="voice-body"><h2>' +
    t("How can I help?") +
    "</h2><p>" +
    (state.lang === "en" || state.lang === "ta" ? t("Speak or type your request in Tamil or English.") : "Speak or type in the selected language; product names still need catalogue matches.") +
    '</p><form id="command"><input name="text" aria-label="AI command" placeholder="2 LED bulbs, 5 metres of 1.5 wire, UPI" required><button class="primary">' +
    t("Ask Pilot") +
    "</button></form></div></div>"
  );
}
function home() {
  const s = state.summary,
    low = state.products.filter((p) => p.stock < p.threshold);
  return (
    title("Dashboard", "Your shop operations, at a glance.") +
    '<div class="grid3">' +
    [
      ["₹", t("Today’s sales"), money(s.total), s.count + " confirmed bills"],
      ["⚠", t("Low stock"), s.low || 0, "Products below reorder level"],
      ["▣", t("Open orders"), s.open || 0, "Approved or outstanding"],
    ]
      .map(
        ([icon, label, value, note]) =>
          '<div class="panel metric"><span class="symbol">' +
          icon +
          '</span><span class="muted">' +
          esc(label) +
          "</span><strong>" +
          esc(value) +
          "</strong><small>" +
          esc(note) +
          "</small></div>",
      )
      .join("") +
    "</div>" +
    voiceWidget() +
    '<div class="section"><h2>' +
    t("Quick actions") +
    '</h2></div><div class="grid4">' +
    [
      ["billing", "▤", "Create bill"],
      ["inventory", "▦", "Check stock"],
      ["orders", "▣", "Purchase orders"],
      ["receiving", "⇩", "Receive goods"],
    ]
      .map(
        ([id, icon, label]) =>
          '<button class="quick panel" data-page="' +
          id +
          '"><span>' +
          icon +
          "</span>" +
          t(label) +
          "</button>",
      )
      .join("") +
    '</div><div class="section"><h2>Needs attention</h2>' +
    button("View inventory", "low", "light") +
    '</div><div class="panel">' +
    (low.length
      ? low
          .slice(0, 5)
          .map(
            (p) =>
              '<div class="row"><div><strong>' +
              esc(p.name) +
              "</strong><small>" +
              esc(p.sku) +
              "</small></div>" +
              pill(quant(p.stock) + " " + p.unit + " left", "warn") +
              "</div>",
          )
          .join("")
      : empty("No low-stock products.")) +
    '</div><div class="section"><h2>Recent bills</h2><button data-page="bill-history">View bill history</button></div><div class="panel">' +
    (state.sales.length
      ? state.sales
          .slice(0, 5)
          .map(
            (s) =>
              '<div class="row"><div><strong>' +
              billNumber(s) +
              "</strong><small>" +
              esc(s.payment.toUpperCase()) +
              "</small></div><strong>" +
              money(s.total) +
              "</strong>" +
              button("View", "view-receipt", "", 'data-id="' + s.id + '"') +
              "</div>",
          )
          .join("")
      : empty("No sales recorded yet. Create your first bill.")) +
    "</div>"
  );
}
function billing() {
  const lines = [...state.cart]
    .map(([sku, quantity]) => ({ p: product(sku), quantity }))
    .filter((x) => x.p);
  const total = lines.reduce(
    (a, { p, quantity }) => a + Math.round(Number(quantity) * p.price),
    0,
  );
  return (
    title(
      "Billing",
      "Build a cart, review verified prices and confirm your sale.",
    ) +
    (lines.length ? voiceWidget() : "") +
    '<div class="split billing-split"><div class="panel bill-panel"><h2>Current bill</h2><p class="note">' +
    billNumber() +
    '</p><p class="note">Every line uses the catalogue price. Review all quantities before confirming.</p>' +
    (lines.length
      ? lines
          .map(
            ({ p, quantity }, index) =>
              '<div class="row bill-row"><span class="serial" aria-label="Item ' +
              (index + 1) +
              '">' +
              (index + 1) +
              ".</span><div><strong>" +
              esc(p.name) +
              "</strong><small>" +
              money(p.price) +
              " / " +
              esc(p.unit) +
              '</small></div><div class="qty-controls"><button type="button" data-action="quantity-step" data-sku="' +
              esc(p.sku) +
              '" data-direction="minus" aria-label="Decrease quantity for ' +
              esc(p.name) +
              '" title="Decrease quantity">−</button><input type="number" min="' +
              "1" +
              '" step="' +
              (p.unit === "piece" ? "1" : "0.001") +
              '" value="' +
              esc(quantity) +
              '" aria-label="Quantity for ' +
              esc(p.name) +
              '" data-cart="' +
              esc(p.sku) +
              '"><button type="button" data-action="quantity-step" data-sku="' +
              esc(p.sku) +
              '" data-direction="plus" aria-label="Increase quantity for ' +
              esc(p.name) +
              '" title="Increase quantity">+</button></div><div class="right"><strong>' +
              money(Number(quantity) * p.price) +
              '</strong><button type="button" class="danger icon-remove" data-action="remove" data-sku="' +
              esc(p.sku) +
              '" aria-label="Remove ' +
              esc(p.name) +
              ' from bill" title="Remove ' +
              esc(p.name) +
              '">×</button></div></div>',
          )
          .join("")
      : empty("Add items from the catalogue or ask Pilot.")) +
    '<div class="section"><h3>Payment method</h3></div><div class="inline">' +
    ["cash", "upi"]
      .map((p) =>
        button(
          p.toUpperCase(),
          "payment",
          state.payment === p ? "primary" : "",
          'data-value="' + p + '"',
        ),
      )
      .join("") +
    '</div><div class="cart-total"><span>Total</span><span>' +
    money(total) +
    '</span></div><button class="primary wide" data-action="sale-review" ' +
    (cartReady() ? "" : "disabled") +
    '>Review bill</button><p class="note">Cash / UPI are recorded payments only. No payment is initiated.</p></div><div class="panel catalogue-panel"><h2>' +
    t("Search catalogue") +
    '</h2><div class="search"><input id="product-search" placeholder="Search by name, SKU or Tamil alias" aria-label="Product search"></div><div id="product-results">' +
    productResults("") +
    "</div></div></div>"
  );
}
function productResults(query) {
  const q = query.toLowerCase();
  return (
    state.products
      .filter((p) =>
        [p.name, p.sku, p.aliases, p.category]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 18)
      .map(
        (p) =>
          '<div class="row"><div><strong>' +
          esc(p.name) +
          "</strong><small>" +
          esc(p.sku) +
          " · " +
          quant(p.stock) +
          " " +
          p.unit +
          " in stock</small></div><strong>" +
          money(p.price) +
          "</strong>" +
          button("+ Add", "add", "light", 'data-sku="' + esc(p.sku) + '"') +
          "</div>",
      )
      .join("") || empty("No matching products.")
  );
}
function billHistory() {
  const found = state.history;
  return (
    title("Bill history", "Search confirmed bills and review their receipts.") +
    '<div class="panel stack"><form id="history-search" class="search"><input name="query" type="search" aria-label="Search by bill number or item name" placeholder="Bill number or item name" value="' +
    esc(state.historyQuery) +
    '"><button class="primary">Search</button></form><div class="history-filters"><label>From date<input type="date" data-history-filter="from" value="' +
    esc(state.historyDateFrom) +
    '"></label><label>To date<input type="date" data-history-filter="to" value="' +
    esc(state.historyDateTo) +
    '"></label><label>Payment<select data-history-filter="payment"><option value="">All payments</option><option value="cash" ' +
    (state.historyPayment === "cash" ? "selected" : "") +
    '>Cash</option><option value="upi" ' +
    (state.historyPayment === "upi" ? "selected" : "") +
    ">UPI</option></select></label>" +
    button("Clear search and filters", "clear-history", "light") +
    '</div><div id="history-results" role="status">' +
    (state.historyLoading
      ? empty("Loading bills…")
      : state.historyError
        ? empty("Could not load bill history: " + state.historyError)
        : found.length
          ? found
              .map(
                (s) =>
                  '<div class="row history-row"><div><strong>' +
                  billNumber(s) +
                  "</strong><small>" +
                  esc(
                    new Date(s.created).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    }),
                  ) +
                  " IST · " +
                  esc(s.payment.toUpperCase()) +
                  "</small><small>" +
                  esc(
                    s.lines
                      .map((l) => l.name + " × " + quant(l.quantity))
                      .join(", "),
                  ) +
                  "</small></div><strong>" +
                  money(s.total) +
                  "</strong>" +
                  button(
                    "Details",
                    "view-receipt",
                    "light",
                    'data-id="' + esc(s.id) + '"',
                  ) +
                  "</div>",
              )
              .join("")
          : empty("No bills match this search and filters.")) +
    '</div><div class="history-pages"><span>Page ' + state.historyMeta.page + ' of ' + Math.max(1,state.historyMeta.totalPages) + ' · ' + state.historyMeta.total + ' bills</span><button type="button" data-action="history-page" data-page-number="' + (state.historyMeta.page-1) + '" ' + (state.historyMeta.hasPrevious && !state.historyLoading ? '' : 'disabled') + '>Previous</button><button type="button" data-action="history-page" data-page-number="' + (state.historyMeta.page+1) + '" ' + (state.historyMeta.hasNext && !state.historyLoading ? '' : 'disabled') + '>Next</button></div></div>'
  );
}
let historyRequest = 0;
async function loadHistory(page=1) {
  const request = ++historyRequest;
  state.historyLoading = true;
  state.historyError = "";
  render();
  try {
    const params = new URLSearchParams({query:state.historyQuery,from:state.historyDateFrom,to:state.historyDateTo,payment:state.historyPayment,page:String(page),page_size:'20'});
    const result = await api("/sales?"+params);
    if (request !== historyRequest) return;
    state.history = result.items;
    state.historyMeta = result;
  } catch (e) {
    if (request !== historyRequest) return;
    state.historyError = e.message;
    state.history = [];
    state.historyMeta = {page:1,pageSize:20,total:0,totalPages:0,hasPrevious:false,hasNext:false};
  } finally {
    if (request !== historyRequest) return;
    state.historyLoading = false;
    render();
  }
}
function inventory() {
  return (
    title(
      "Inventory",
      "Track available quantities and every stock movement.",
      state.user.role === "owner"
        ? button("+ Add product", "new-product", "primary")
        : "",
    ) +
    '<div class="panel"><div class="search"><input id="inventory-search" placeholder="Search product, SKU or category"><select id="inventory-filter"><option value="all">All stock</option><option value="low" ' +
    (state.lowOnly ? "selected" : "") +
    '>Low stock</option></select></div><div class="tablewrap"><table><thead><tr><th>Product</th><th>Unit price</th><th>On hand</th><th>Status</th><th>Actions</th></tr></thead><tbody id="inventory-rows">' +
    inventoryRows("", state.lowOnly ? "low" : "all") +
    "</tbody></table></div></div>"
  );
}
function inventoryRows(q, filter) {
  return state.products
    .filter(
      (p) =>
        (filter !== "low" || p.stock < p.threshold) &&
        [p.name, p.sku, p.aliases, p.category]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .map(
      (p) =>
        "<tr><td><strong>" +
        esc(p.name) +
        "</strong><small>" +
        p.sku +
        " · " +
        esc(p.category) +
        "</small></td><td>" +
        money(p.price) +
        "</td><td><strong>" +
        quant(p.stock) +
        " " +
        p.unit +
        "</strong></td><td>" +
        pill(
          p.stock < p.threshold ? "Low stock" : "In stock",
          p.stock < p.threshold ? "warn" : "",
        ) +
        '</td><td><div class="inline">' +
        button("History", "history", "", 'data-sku="' + esc(p.sku) + '"') +
        (state.user.role === "owner"
          ? button("Adjust", "adjust", "", 'data-sku="' + esc(p.sku) + '"')
          : "") +
        "</div></td></tr>",
    )
    .join("");
}
function orders() {
  const suppliers = [...new Set(state.products.map((p) => p.supplier))];
  return (
    title(
      "Orders",
      "Save a draft, have the owner approve it, then mark it ordered after placing it with the supplier.",
      button("+ New order", "new-po", "primary"),
    ) +
    '<div class="split"><div class="stack">' +
    (state.orders.length
      ? state.orders
          .map(
            (o) =>
              '<div class="panel"><div class="row"><div><h2>' +
              esc(o.number) +
              "</h2><small>" +
              esc(o.supplier) +
              "</small></div>" +
              pill(
                o.status.replaceAll("_", " "),
                o.status === "received" ? "" : "neutral",
              ) +
              "</div>" +
              o.lines
                .map(
                  (l) =>
                    '<div class="row"><div><strong>' +
                    esc(l.name) +
                    "</strong><small>" +
                    quant(l.received) +
                    " received / " +
                    quant(l.ordered) +
                    " " +
                    l.unit +
                    " ordered</small></div><strong>" +
                    money(l.cost) +
                    "</strong></div>",
                )
                .join("") +
              '<div class="actions">' +
              (state.user.role === "owner" && o.status === "draft"
                ? button(
                    "Approve order",
                    "approve",
                    "primary",
                    'data-id="' + o.id + '"',
                  )
                : state.user.role === "owner" && o.status === "approved"
                  ? button(
                      "Mark ordered",
                      "mark",
                      "primary",
                      'data-id="' + o.id + '"',
                    )
                  : ["ordered", "partially_received"].includes(o.status)
                    ? button(
                        "Receive goods",
                        "receive-po",
                        "primary",
                        'data-id="' + o.id + '"',
                      )
                    : "") +
              "</div></div>",
          )
          .join("")
      : '<div class="panel">' +
        empty("No purchase orders yet. Create a draft to get started.") +
        "</div>") +
    '</div><div class="panel"><h2>Reorder suggestions</h2><p class="sub">Target minus stock and outstanding orders.</p>' +
    state.products
      .filter((p) => p.stock < p.threshold)
      .map((p) => {
        const outstanding = state.orders
            .filter((o) =>
              ["draft", "approved", "ordered", "partially_received"].includes(
                o.status,
              ),
            )
            .flatMap((o) => o.lines)
            .filter((l) => l.sku === p.sku)
            .reduce((a, l) => a + l.ordered - l.received, 0),
          q = Math.max(0, p.target - p.stock - outstanding);
        return (
          '<div class="row"><div><strong>' +
          esc(p.name) +
          "</strong><small>" +
          esc(p.supplier) +
          " · " +
          quant(q) +
          " " +
          p.unit +
          " suggested</small></div>" +
          button(
            "Draft",
            "reorder",
            "light",
            'data-sku="' + p.sku + '" data-qty="' + q + '"',
          ) +
          "</div>"
        );
      })
      .join("") +
    "</div></div>"
  );
}
function extractionReview(invoice, order) {
  const e = invoice.extraction;
  if (!e) return "";
  const items = Array.isArray(e.items) ? e.items : [];
  return (
    '<h3>Extracted invoice — verify against source</h3><div class="row"><div><strong>' +
    esc(e.supplier || "Supplier not identified") +
    "</strong><small>" +
    esc(e.invoice_number || "No invoice number") +
    " · " +
    esc(e.invoice_date || "Date unknown") +
    "</small></div><strong>" +
    money(Number(e.total || 0) * 100) +
    "</strong></div>" +
    (order &&
    e.supplier &&
    e.supplier.toLowerCase().trim() !== order.supplier.toLowerCase().trim()
      ? '<p class="warning">Supplier name differs from the selected PO. Verify manually before receiving.</p>'
      : "") +
    items
      .map((item) => {
        const query = String(item.supplier_sku || item.description || "")
          .toLowerCase()
          .trim();
        const matches = state.products.filter(
          (p) =>
            query &&
            [p.sku, p.name, ...p.aliases.split("|")].some(
              (v) => v.toLowerCase().trim() === query,
            ),
        );
        const p = matches.length === 1 ? matches[0] : null;
        const poLine = p && order?.lines.find((l) => l.sku === p.sku);
        return (
          '<div class="row"><div><strong>' +
          esc(item.description || item.supplier_sku || "Unidentified item") +
          "</strong><small>" +
          esc(item.quantity ?? "?") +
          " " +
          esc(item.unit || "") +
          " · " +
          money(Number(item.unit_price || 0) * 100) +
          "</small><small>" +
          esc(p ? "SKU: " + p.sku : "Unknown or ambiguous SKU — map manually") +
          "</small></div>" +
          pill(
            poLine
              ? "Review against PO"
              : p
                ? "Not matched to PO"
                : "Needs review",
            "warn",
          ) +
          "</div>"
        );
      })
      .join("") +
    '<p class="note">Document AI results are suggestions only. Compare to the source, map the correct PO items and enter physically accepted quantities.</p>'
  );
}
function receiving() {
  const available = state.orders.filter((o) =>
      ["ordered", "partially_received"].includes(o.status),
    ),
    o = available.find((o) => o.id === state.po);
  return (
    title(
      "Receiving",
      "Select an ordered PO, enter physically accepted quantities, then review and confirm the receipt.",
    ) +
    '<div class="split"><div class="panel stack"><h2>Supplier invoice</h2><div class="upload"><label>Upload authorized PDF, PNG or JPEG<input id="invoice-file" type="file" accept=".pdf,.png,.jpg,.jpeg"></label><p class="note">Synthetic or explicitly authorized documents only. Files are processed by Sarvam Document AI if configured. Uploading an invoice alone does not update inventory.</p></div>' +
    (state.invoices.length
      ? '<label>Saved invoices<select id="saved-invoice"><option value="">Choose saved invoice</option>' +
        state.invoices
          .map(
            (i) =>
              '<option value="' +
              i.id +
              '" ' +
              (state.invoice?.id === i.id ? "selected" : "") +
              ">" +
              esc(i.filename + " · " + i.status) +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "") +
    (state.invoice
      ? '<div class="row"><div><strong>' +
        esc(state.invoice.filename) +
        "</strong><small>" +
        esc(state.invoice.status) +
        "</small></div>" +
        button("Refresh status", "poll-invoice", "light") +
        "</div>" +
        (state.invoice.message
          ? '<p class="note">' + esc(state.invoice.message) + "</p>"
          : "") +
        extractionReview(state.invoice, o)
      : '<p class="note">You can receive directly against a PO without an invoice upload.</p>') +
    '</div><div class="panel stack"><h2>Physical goods receipt</h2><label>Outstanding purchase order<select id="receive-po"><option value="">Select a PO</option>' +
    available
      .map(
        (o) =>
          '<option value="' +
          o.id +
          '" ' +
          (state.po === o.id ? "selected" : "") +
          ">" +
          esc(o.number + " · " + o.supplier) +
          "</option>",
      )
      .join("") +
    '</select></label><label>Supplier invoice number (required with upload)<input id="invoice-number" value="' +
    esc(
      state.invoiceNumber ?? state.invoice?.extraction?.invoice_number ?? "",
    ) +
    '" placeholder="e.g. INV-001"></label>' +
    (o
      ? o.lines
          .map(
            (l) =>
              '<div class="row"><div><strong>' +
              esc(l.name) +
              "</strong><small>" +
              quant(l.ordered - l.received) +
              " " +
              l.unit +
              ' outstanding</small></div><label>Accepted<input type="number" min="0" max="' +
              (l.ordered - l.received) / 1000 +
              '" step="' +
              (l.unit === "piece" ? "1" : "0.001") +
              '" value="' +
              esc(state.received.get(l.sku) || "0") +
              '" data-receive="' +
              l.sku +
              '"></label></div>',
          )
          .join("")
      : empty("Select an ordered PO first.")) +
    '<button class="primary wide" data-action="review-receipt" ' +
    (receiptReady(o) ? "" : "disabled") +
    '>Review goods receipt</button><p class="note">Enter physically accepted quantities only. Invoice quantities alone do not increase stock.</p></div></div>'
  );
}
function receiptReady(order) {
  if (!order || !["ordered", "partially_received"].includes(order.status)) return false;
  let accepted = false;
  for (const line of order.lines) {
    const value = String(state.received.get(line.sku) ?? "0");
    if (!/^\d{1,5}(?:\.\d{1,3})?$/.test(value)) return false;
    const quantity = Number(value);
    if (line.unit === "piece" && !Number.isInteger(quantity)) return false;
    if (quantity * 1000 > line.ordered - line.received) return false;
    if (quantity > 0) accepted = true;
  }
  return accepted;
}
function receipt() {
  const r = state.receipt;
  if (!r) return empty("No receipt selected.");
  return (
    title(
      "Receipt",
      "Sale successfully recorded.",
      button("New bill", "new-bill", "primary"),
    ) +
    '<div class="panel receipt"><div class="center"><h2>Sri Pilot Electricals</h2><p class="muted">Sales receipt · Synthetic demo</p><p><strong>' +
    billNumber(r) +
    "</strong></p><small>" +
    esc(
      new Date(r.created).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    ) +
    " IST</small></div><table><thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead><tbody>" +
    r.lines
      .map(
        (l) =>
          "<tr><td>" +
          esc(l.name) +
          "<small>" +
          money(l.price) +
          " / " +
          l.unit +
          "</small></td><td>" +
          quant(l.quantity) +
          "</td><td>" +
          money(l.total) +
          "</td></tr>",
      )
      .join("") +
    '</tbody></table><div class="cart-total"><span>Total</span>' +
    money(r.total) +
    '</div><div class="row"><span>Recorded payment</span><strong>' +
    esc(r.payment.toUpperCase()) +
    '</strong></div><p class="note">Not a GST tax invoice. Thank you for shopping!</p><div class="actions no-print">' +
    button("Print / PDF", "print", "primary") +
    button("Speak confirmation", "speak", "light") +
    "</div></div>"
  );
}
function modalHTML() {
  const m = state.modal;
  let inner = "";
  if (m.type === "sale" || m.type === "receipt") {
    inner =
      "<h2>" +
      (m.type === "sale" ? "Review sale" : "Review accepted goods") +
      '</h2><p class="sub">Verify these quantities before confirming. Stock changes only after confirmation.</p>' +
      m.draft.lines
        .map(
          (l) =>
            '<div class="row"><div><strong>' +
            esc(l.name) +
            "</strong><small>" +
            quant(l.quantity) +
            " " +
            l.unit +
            "</small></div><strong>" +
            money(l.total) +
            "</strong></div>",
        )
        .join("") +
      (m.type === "sale"
        ? '<p class="note">Draft bill · number assigned after confirmation</p><div class="cart-total"><span>Total</span>' +
          money(m.draft.total) +
          '</div><p class="note">Payment: ' +
          esc(m.draft.payment.toUpperCase()) +
          "</p>"
        : "") +
      button(
        m.type === "sale"
          ? "Confirm & generate receipt"
          : "Confirm receipt and update inventory",
        "confirm",
        "primary wide",
      );
  } else if (m.type === "history") {
    inner =
      "<h2>" +
      esc(m.p.name) +
      '</h2><p class="sub">Stock movement history</p>' +
      m.moves
        .map(
          (x) =>
            '<div class="row"><div><strong>' +
            esc(x.type) +
            "</strong><small>" +
            esc(x.reason || x.reference.slice(0, 8)) +
            "</small></div><strong>" +
            (x.delta > 0 ? "+" : "") +
            quant(x.delta) +
            "</strong></div>",
        )
        .join("");
  } else if (m.type === "adjust") {
    inner =
      "<h2>Adjust " +
      esc(m.p.name) +
      '</h2><form id="adjust-form" class="stack"><label>Physical count<input name="quantity" type="number" min="0" step="' +
      (m.p.unit === "piece" ? "1" : "0.001") +
      '" value="' +
      m.p.stock / 1000 +
      '" required></label><label>Reason<input name="reason" required minlength="3" maxlength="200"></label><button class="primary">Review adjustment</button></form>';
  } else if (m.type === "adjust-confirm") {
    inner =
      '<h2>Review stock adjustment</h2><div class="row"><span>Previous quantity</span>' +
      quant(m.draft.previous) +
      '</div><div class="row"><span>New quantity</span>' +
      quant(m.draft.quantity) +
      '</div><p class="sub">' +
      esc(m.draft.reason) +
      "</p>" +
      button("Confirm adjustment", "confirm", "primary wide");
  } else if (m.type === "product") {
    inner =
      '<h2>Add catalogue product</h2><form id="product-form" class="stack"><label>Unique SKU<input name="sku" required maxlength="32"></label><label>Name<input name="name" required maxlength="100"></label><label>Category<input name="category" required maxlength="40"></label><label>Supplier<input name="supplier" required maxlength="80"></label><label>Unit<select name="unit"><option value="piece">Piece</option><option value="metre">Metre</option></select></label><label>Selling price (₹)<input name="price" type="number" min="0" step="0.01" required></label><label>Purchase cost (₹)<input name="cost" type="number" min="0" step="0.01" required></label><label>Opening quantity<input name="stock" type="number" min="0" step="0.001" required></label><label>Reorder threshold<input name="threshold" type="number" min="0" step="0.001" required></label><label>Target stock<input name="target" type="number" min="0" step="0.001" required></label><label>Search aliases (separate with |)<input name="aliases" maxlength="500"></label><button class="primary">Save product</button></form>';
  } else if (m.type === "po") {
    const list = state.products.filter(
      (p) => p.supplier === state.selectedSupplier,
    );
    inner =
      '<h2>New purchase order</h2><p class="sub">Save a draft. The owner must approve it, then mark it ordered after placing it with the supplier. Inventory changes only after a reviewed receipt is confirmed.</p><form id="po-form" class="stack"><label>Supplier<select id="supplier"><option value="">Select supplier</option>' +
      [...new Set(state.products.map((p) => p.supplier))]
        .map(
          (s) =>
            "<option " +
            (s === state.selectedSupplier ? "selected" : "") +
            ">" +
            esc(s) +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      list
        .map(
          (p) =>
            '<div class="row"><div><strong>' +
            esc(p.name) +
            "</strong><small>" +
            money(p.cost) +
            " / " +
            p.unit +
            '</small></div><input type="number" min="0" step="' +
            (p.unit === "piece" ? "1" : "0.001") +
            '" value="' +
            esc(state.poCart.get(p.sku) || 0) +
            '" data-po-qty="' +
            p.sku +
            '" aria-label="' +
            esc(p.name) +
            ' quantity"></div>',
        )
        .join("") +
      '<button class="primary">Create draft</button></form>';
  }
  return (
    '<div class="modal" role="dialog" aria-modal="true"><div class="panel stack"><div class="inline">' +
    button("Close", "close", "light") +
    "</div>" +
    (state.notice && state.error
      ? '<div class="notice error">' + esc(state.notice) + "</div>"
      : "") +
    inner +
    "</div></div>"
  );
}
function go(page) {
  state.page = page;
  state.notice = "";
  state.modal = null;
  render();
  if (page === "bill-history") loadHistory();
}
function finishClarification() {
  if (state.clarification?.unresolved.length) return;
  for (const item of state.clarification?.pending || []) addToCart(item.sku, item.quantity);
  if (state.clarification?.payment) state.payment = state.clarification.payment;
  state.clarification = null;
}
async function assist(text) {
  const result = await api("/assistant/interpret", "POST", { text, language: languageCode() });
  if (result.intent === "edit_sale") {
    if (result.action === "change_payment") state.payment = result.payment;
    else {
      const item = result.items?.[0];
      if (!item || !product(item.sku)) throw Error("Product unavailable.");
      if (result.action === "remove") {
        if (!state.cart.has(item.sku))
          throw Error("Product is not in the current bill.");
        state.cart.delete(item.sku);
      } else if (result.action === "set_quantity") {
        if (
          !state.cart.has(item.sku) ||
          !validQuantity(product(item.sku), item.quantity)
        )
          throw Error("Confirm a valid quantity for a product in this bill.");
        state.cart.set(item.sku, String(item.quantity));
      } else if (result.action === "add" && !addToCart(item.sku, item.quantity))
        throw Error("Confirm a valid quantity.");
    }
    state.page = "billing";
    state.notice = "Bill edited. Review before confirming.";
    state.error = false;
    return;
  }
  if (result.intent === "clarify" && result.unresolved?.[0]?.action) {
    state.clarification = { unresolved: result.unresolved };
    state.page = "billing";
    state.notice = result.message;
    return;
  }
  state.clarification = null;
  if (
    result.intent === "prepare_sale" ||
    (result.intent === "clarify" && result.unresolved?.length)
  ) {
    if (!result.unresolved?.length)
      for (const i of result.items || []) addToCart(i.sku, i.quantity);
    if (result.payment && !result.unresolved?.length) state.payment = result.payment;
    state.page = "billing";
    state.clarification = result.unresolved?.length
      ? { unresolved: result.unresolved, pending: result.items || [], payment: result.payment }
      : null;
    state.notice =
      result.message || "Review the cart and choose payment before confirming.";
  } else if (result.intent === "clarify") {
    state.clarification = { unresolved: [], unmatched: result.unmatched || [] };
    state.notice = result.message;
  } else if (result.intent === "query_stock") {
    state.notice = result.data
      .map((p) => p.name + ": " + quant(p.stock) + " " + p.unit)
      .join(" · ");
  } else if (result.intent === "daily_summary") {
    state.notice =
      "Today: " +
      money(result.data.total) +
      " across " +
      result.data.count +
      " bills. " +
      result.data.low +
      " low-stock items.";
  } else if (result.intent === "list_low_stock") {
    state.page = "orders";
    state.notice =
      "Reorder suggestions are based on current database quantities.";
  }
  state.error = false;
}
let recorder, recordStream, recordTimer;
async function record() {
  if (recorder?.state === "recording") {
    recorder.stop();
    return;
  }
  if (!state.ai)
    throw Error(
      "Sarvam AI is not configured. Use manual billing or catalogue search.",
    );
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
    throw Error("Microphone requires HTTPS or localhost.");
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  recordStream = stream;
  recorder = new MediaRecorder(stream);
  const chunks = [];
  recorder.ondataavailable = (e) => chunks.push(e.data);
  recorder.onstop = () => {
    clearTimeout(recordTimer);
    stream.getTracks().forEach((t) => t.stop());
    state.recording = false;
    render();
    action(async () => {
      const blob = new Blob(chunks, { type: recorder.mimeType });
      state.notice = "Transcribing with Saaras…";
      render();
      const r = await api(
        "/voice/transcribe?language=" +
          encodeURIComponent(languageCode()),
        "POST",
        blob,
        { "Content-Type": blob.type },
      );
      await assist(r.transcript);
      state.notice = "Heard: " + r.transcript + " · " + state.notice;
    });
  };
  recorder.start();
  state.recording = true;
  recordTimer = setTimeout(() => {
    if (recorder.state === "recording") recorder.stop();
  }, 28000);
  render();
}
app.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.page) {
    go(b.dataset.page);
    return;
  }
  const a = b.dataset.action;
  if (!a) return;
  const d = b.dataset;
  const p = product(d.sku);
  if (a === "remove-unresolved") {
    const index = Number(d.index);
    if (!Number.isInteger(index) || !state.clarification?.unresolved[index])
      return;
    state.clarification.unresolved.splice(index, 1);
    finishClarification();
    state.notice = "Unmatched item removed. Review the remaining bill.";
    render();
    return;
  }
  if (a === "choose-candidate") {
    const entry = state.clarification?.unresolved[Number(d.index)];
    if (!entry || !p || !clarificationChoiceAllowed(entry, d.sku)) return;
    if (entry.action === "remove" && !state.cart.has(p.sku)) {
      state.notice = "Choose a product already in the bill.";
      state.error = true;
      render();
      return;
    }
    if (entry.action === "set_quantity" && (!state.cart.has(p.sku) || !validQuantity(p, entry.quantity))) {
      state.notice = "Choose a bill product and enter a valid quantity.";
      state.error = true;
      render();
      return;
    }
    if (entry.action === "remove" && state.cart.has(p.sku))
      state.cart.delete(p.sku);
    else if (
      entry.action === "set_quantity" &&
      state.cart.has(p.sku) &&
      validQuantity(p, entry.quantity)
    )
      state.cart.set(p.sku, String(entry.quantity));
    else if (
      entry.action &&
      entry.action !== "add" &&
      entry.action !== "remove" &&
      entry.action !== "set_quantity"
    )
      return;
    else if (!entry.action || entry.action === "add") {
      if (!validQuantity(p, entry.quantity)) {
        state.notice = "Confirm a valid quantity for " + entry.phrase;
        state.error = true;
        render();
        return;
      }
      if (!entry.action) state.clarification.pending.push({sku:p.sku,quantity:entry.quantity});
      else addToCart(p.sku, entry.quantity);
    }
    if (
      (entry.action === "remove" && state.cart.has(p.sku)) ||
      (entry.action === "set_quantity" && !state.cart.has(p.sku))
    ) {
      state.notice = "Choose a product already in the bill.";
      state.error = true;
      render();
      return;
    }
    state.clarification.unresolved.splice(Number(d.index), 1);
    finishClarification();
    state.notice =
      "Product selected. Review quantity, price and payment before confirming.";
    render();
    return;
  }
  if (a === "toggle-password") {
    const input = document.querySelector("#login [name=password]");
    input.type = input.type === "password" ? "text" : "password";
    const visible = input.type === "text";
    b.classList.toggle("is-visible", visible);
    b.setAttribute("aria-pressed", String(visible));
    b.setAttribute(
      "aria-label",
      (visible ? "Hide" : "Show") + " password",
    );
    b.title = b.getAttribute("aria-label");
    return;
  }
  if (a === "quantity-step") {
    const input = document.querySelector(
      '[data-cart="' + CSS.escape(d.sku) + '"]',
    );
    if (!input || !p) return;
    const step = p.unit === "piece" ? 1 : 0.001;
    const current = Number(input.value);
    const next =
      Math.round((current + (d.direction === "plus" ? step : -step)) * 1000) /
      1000;
    if (!validQuantity(p, next)) return;
    input.value = String(next);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  if (a === "clear-history") {
    state.historyQuery = "";
    state.historyDateFrom = "";
    state.historyDateTo = "";
    state.historyPayment = "";
    loadHistory(1);
    return;
  }
  if (a === "history-page") {
    const page = Number(d.pageNumber);
    if (Number.isInteger(page) && page > 0 && !state.historyLoading) loadHistory(page);
    return;
  }
  if (a === "language") {
    state.lang = state.lang === "en" ? "ta" : "en";
    localStorage.setItem("pilot-language", state.lang);
    render();
    return;
  }
  if (a === "dismiss") {
    state.notice = "";
    render();
    return;
  }
  if (a === "close") {
    state.modal = null;
    render();
    return;
  }
  if (a === "print") {
    window.print();
    return;
  }
  if (a === "low") {
    state.lowOnly = true;
    go("inventory");
    return;
  }
  if (a === "new-bill") {
    state.cart.clear();
    state.payment = null;
    state.clarification = null;
    go("billing");
    return;
  }
  if (a === "add") {
    addToCart(d.sku, 1);
    render();
    return;
  }
  if (a === "remove") {
    state.cart.delete(d.sku);
    render();
    return;
  }
  if (a === "payment") {
    state.payment = d.value;
    render();
    return;
  }
  if (a === "new-po" || a === "reorder") {
    state.poCart = new Map();
    state.selectedSupplier = p?.supplier || "";
    if (p) state.poCart.set(p.sku, Number(d.qty) / 1000);
    state.modal = { type: "po" };
    render();
    return;
  }
  if (a === "receive-po") {
    state.po = d.id;
    state.received.clear();
    go("receiving");
    return;
  }
  if (a === "new-product") {
    state.modal = { type: "product" };
    render();
    return;
  }
  if (a === "adjust") {
    state.modal = { type: "adjust", p };
    render();
    return;
  }
  action(async () => {
    switch (a) {
      case "logout":
        await api("/auth/logout", "POST", {});
        state.user = null;
        state.notice = "";
        state.cart.clear();
        state.clarification = null;
        state.payment = null;
        state.modal = null;
        state.receipt = null;
        state.invoice = null;
        state.received.clear();
        state.page = "home";
        break;
      case "record":
        await record();
        break;
      case "sale-review": {
        if (!cartReady())
          throw Error(
            "Resolve products, quantities and payment before review.",
          );
        const items = [...state.cart].map(([sku, quantity]) => ({
          sku,
          quantity,
        }));
        const draft = await api("/sales/drafts", "POST", {
          items,
          payment: state.payment,
        });
        state.modal = { type: "sale", draft, key: crypto.randomUUID() };
        break;
      }
      case "confirm": {
        const m = state.modal;
        const route =
          m.type === "sale"
            ? "/sales/"
            : m.type === "receipt"
              ? "/goods-receipts/"
              : "/inventory/adjustments/";
        const result = await api(
          route + m.draft.id + "/confirm",
          "POST",
          { draft_version: m.draft.version },
          { "Idempotency-Key": m.key },
        );
        state.modal = null;
        await refresh();
        if (m.type === "sale") {
          state.receipt = result;
          state.cart.clear();
          state.page = "receipt";
        } else if (m.type === "receipt") {
          state.received.clear();
          state.po = "";
          state.invoice = null;
          state.invoiceNumber = "";
          state.notice =
            "Goods receipt confirmed. Inventory and PO refreshed. PO status: " +
            result.status.replaceAll("_", " ");
        } else state.notice = "Stock count updated.";
        state.error = false;
        break;
      }
      case "history":
        state.modal = {
          type: "history",
          p,
          moves: await api("/inventory/" + p.sku + "/movements"),
        };
        break;
      case "approve":
      case "mark":
        await api(
          "/purchase-orders/" +
            d.id +
            "/" +
            (a === "approve" ? "approve" : "mark-ordered"),
          "POST",
          {},
        );
        await refresh();
        state.notice =
          a === "approve"
            ? "Order approved. Mark ordered only after placing it with supplier."
            : "Order marked as ordered.";
        state.error = false;
        break;
      case "review-receipt": {
        const order = state.orders.find((o) => o.id === state.po);
        if (!receiptReady(order)) throw Error("Select an ordered PO and enter at least one valid accepted quantity before review.");
        const items = [...state.received]
          .filter(([, q]) => Number(q) > 0)
          .map(([sku, quantity]) => ({ sku, quantity }));
        const draft = await api("/goods-receipts/drafts", "POST", {
          po: state.po,
          items,
          invoice: state.invoice?.id,
          invoiceNumber:
            state.invoiceNumber ??
            state.invoice?.extraction?.invoice_number ??
            "",
        });
        state.modal = { type: "receipt", draft, key: crypto.randomUUID() };
        break;
      }
      case "poll-invoice":
        state.invoice = await api("/invoices/" + state.invoice.id);
        state.invoices = await api("/invoices");
        break;
      case "view-receipt":
        state.receipt = await api("/sales/" + d.id + "/receipt");
        go("receipt");
        break;
      case "speak": {
        if (!["en", "ta"].includes(state.lang)) throw Error("Spoken confirmation text is not yet translated for this language. Use the visible receipt.");
        const r = await api("/voice/speak", "POST", {
          text:
            state.lang === "ta"
              ? "விற்பனை பதிவு செய்யப்பட்டது. நன்றி."
              : "Sale recorded successfully. Thank you.",
          language: languageCode(),
        });
        if (!r.audios?.[0]) throw Error("No audio returned.");
        await new Audio("data:audio/wav;base64," + r.audios[0]).play();
        break;
      }
    }
  });
});
app.addEventListener("input", (e) => {
  const x = e.target;
  if (x.dataset.unresolvedSearch !== undefined) {
    const index = Number(x.dataset.unresolvedSearch),
      entry = state.clarification?.unresolved[index];
    if (entry) {
      entry.search = x.value;
      document.querySelector(
        '[data-unresolved-results=\"' + index + '\"]',
      ).innerHTML = clarificationChoices(entry, index);
    }
  }
  if (x.dataset.unresolvedQuantity !== undefined) {
    const entry =
      state.clarification?.unresolved[Number(x.dataset.unresolvedQuantity)];
    if (entry) entry.quantity = x.value;
  }
  if (x.id === "product-search")
    document.querySelector("#product-results").innerHTML = productResults(
      x.value,
    );
  if (x.id === "inventory-search" || x.id === "inventory-filter")
    document.querySelector("#inventory-rows").innerHTML = inventoryRows(
      document.querySelector("#inventory-search").value,
      document.querySelector("#inventory-filter").value,
    );
  if (x.dataset.cart) {
    const valid = validQuantity(product(x.dataset.cart), x.value);
    if (valid) { state.cart.set(x.dataset.cart, x.value); state.invalidCart.delete(x.dataset.cart); }
    else state.invalidCart.add(x.dataset.cart);
    x.setCustomValidity(
      valid
        ? ""
        : "Enter at least 1 with the correct unit precision.",
    );
    const p = product(x.dataset.cart);
    x.closest(".row").querySelector(".right strong").textContent = valid ? money(Number(x.value) * p.price) : "—";
    document.querySelector(".cart-total span:last-child").textContent = money(
      [...state.cart].reduce(
        (sum, [sku, q]) => sum + Math.round(Number(q) * product(sku).price),
        0,
      ),
    );
    document.querySelector("[data-action=sale-review]").disabled = !cartReady();
  }
  if (x.dataset.receive) {
    state.received.set(x.dataset.receive, x.value);
    const order = state.orders.find((o) => o.id === state.po);
    document.querySelector('[data-action="review-receipt"]').disabled = !receiptReady(order);
  }
  if (x.dataset.poQty) state.poCart.set(x.dataset.poQty, x.value);
  if (x.id === "invoice-number") state.invoiceNumber = x.value;
});
app.addEventListener("change", (e) => {
  const x = e.target;
  if (x.dataset.language !== undefined) {
    if (languages.some(([code]) => code === x.value)) {
      const focused = document.activeElement === x;
      state.lang = x.value;
      localStorage.setItem("pilot-language", state.lang);
      render();
      if (focused) document.querySelector("[data-language]")?.focus();
    }
    return;
  }
  if (x.dataset.historyFilter) {
    if (x.dataset.historyFilter === "from") state.historyDateFrom = x.value;
    if (x.dataset.historyFilter === "to") state.historyDateTo = x.value;
    if (x.dataset.historyFilter === "payment") state.historyPayment = x.value;
    loadHistory(1);
    return;
  }
  if (x.id === "receive-po") {
    state.po = x.value;
    state.received.clear();
    render();
  }
  if (x.id === "supplier") {
    state.selectedSupplier = x.value;
    state.poCart.clear();
    render();
  }
  if (x.id === "saved-invoice") {
    if (x.value)
      action(async () => {
        state.invoice = await api("/invoices/" + x.value);
        state.invoiceNumber = undefined;
      });
    else {
      state.invoice = null;
      state.invoiceNumber = "";
      render();
    }
  }
  if (x.id === "invoice-file" && x.files[0])
    action(async () => {
      const f = x.files[0];
      state.invoice = await api("/invoices", "POST", f, {
        "Content-Type": f.type,
        "X-Filename": encodeURIComponent(f.name),
      });
      state.invoiceNumber = undefined;
      state.invoices = await api("/invoices");
      state.notice = "Invoice saved. Inventory is unchanged; review extraction and enter physically accepted quantities.";
      state.error = false;
    });
});
app.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    data = Object.fromEntries(new FormData(f));
  action(async () => {
    if (f.id === "login") {
      state.user = await api("/auth/login", "POST", data);
      await refresh();
      state.notice = "";
      state.error = false;
    } else if (f.id === "history-search") {
      state.historyQuery = data.query || "";
      state.historyDateFrom = "";
      state.historyDateTo = "";
      state.historyPayment = "";
      loadHistory(1);
    } else if (f.id === "command") {
      await assist(data.text);
    } else if (f.id === "adjust-form") {
      const draft = await api("/inventory/adjustments/drafts", "POST", {
        ...data,
        sku: state.modal.p.sku,
      });
      state.modal = { type: "adjust-confirm", draft, key: crypto.randomUUID() };
    } else if (f.id === "product-form") {
      await api("/products", "POST", data);
      state.modal = null;
      await refresh();
      state.notice = "Catalogue product created.";
      state.error = false;
    } else if (f.id === "po-form") {
      const items = [...state.poCart]
        .filter(([, q]) => Number(q) > 0)
        .map(([sku, quantity]) => ({ sku, quantity }));
      await api("/purchase-orders/drafts", "POST", {
        supplier: state.selectedSupplier,
        items,
      });
      state.modal = null;
      state.notice = "Purchase order draft saved.";
      state.error = false;
      await refresh();
    }
  });
});
try {
  const health = await api("/health");
  state.ai = health.aiConfigured;
  state.build = { version: health.version, build: health.build };
  state.backendAvailable = true;
  state.user = await api("/auth/me");
  await refresh();
} catch {}
render();
