/* ---- One setting to change -------------------------------------------
   WhatsApp Business number with country code, digits only. Example: "919812345678"
   While it is empty, the buttons scroll to the early-access section. */
const WHATSAPP_NUMBER = "";
const WHATSAPP_MESSAGE = "Hi, I would like early access to Canvas Layer.";
/* Optional. Each one switches itself on when you fill it in. */
const CONTACT_EMAIL = "";   // e.g. "hello@your-domain.com"
const PRIVACY_URL = "";     // link to your privacy policy
const TERMS_URL = "";       // link to your terms
const FOUNDER = { name: "", role: "", line: "" };   // shows a short note from the founder under "Our rules"

const REDUCED = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function $(s, r){ return (r || document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function el(tag, cls, text){
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function daxBubble(text, time){
  const li = el("li", "msg msg--dax msg--new");
  li.append(el("b", "", "Dax"), document.createTextNode(text));
  if (time) li.append(el("time", "", time));
  return li;
}

/* WhatsApp buttons, the request builder, and the optional settings above */
const WA_DIGITS = WHATSAPP_NUMBER.replace(/\D/g, "");
function waUrl(text){ return "https://wa.me/" + WA_DIGITS + "?text=" + encodeURIComponent(text); }
function external(a, url){ a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
(function wireWhatsApp(){
  if (!WA_DIGITS) { $("#setupNote").hidden = false; return; }
  $$("[data-wa]").forEach(function(a){ external(a, waUrl(WHATSAPP_MESSAGE)); });
})();
(function requestBuilder(){
  const form = $("#reqForm");
  if (!form) return;
  const preview = $("#reqPreview"), send = $("#ctaMain"), state = $("#copyState");
  function message(){
    const biz = $('input[name="biz"]:checked', form);
    const ch = $$('input[name="ch"]:checked', form).map(function(i){ return i.value; });
    let m = WHATSAPP_MESSAGE;
    if (biz) m += " Business: " + biz.value + ".";
    if (ch.length) m += " Channels: " + ch.join(", ") + ".";
    return m;
  }
  function paint(){
    const m = message();
    preview.textContent = m;
    state.textContent = "";
    if (WA_DIGITS) external(send, waUrl(m));
  }
  form.addEventListener("change", paint);
  form.addEventListener("submit", function(e){ e.preventDefault(); });
  $("#copyMsg").addEventListener("click", function(){
    const done = function(){ state.textContent = "Copied"; };
    const fail = function(){ state.textContent = "Could not copy. Select the message above and copy it."; };
    try { navigator.clipboard.writeText(message()).then(done, fail); } catch (err) { fail(); }
  });
  paint();
})();
(function siteSettings(){
  function show(id, url, text){
    const a = document.getElementById(id);
    if (!a || !url) return;
    a.href = url; if (text) a.textContent = text; a.hidden = false;
  }
  show("privacyLink", PRIVACY_URL);
  show("termsLink", TERMS_URL);
  if (CONTACT_EMAIL) show("emailLink", "mailto:" + CONTACT_EMAIL, CONTACT_EMAIL);
  if (FOUNDER.name && FOUNDER.line) {
    $("#founderLine").textContent = FOUNDER.line;
    $("#founderName").textContent = FOUNDER.name;
    $("#founderRole").textContent = FOUNDER.role;
    $("#founderInitial").textContent = FOUNDER.name.trim().charAt(0).toUpperCase();
    $("#founderBlock").hidden = false;
  }
})();

/* Mobile menu */
(function mobileMenu(){
  const btn = $("#menuBtn"), nav = $("#nav");
  function set(open){
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.addEventListener("click", function(){ set(!nav.classList.contains("is-open")); });
  nav.addEventListener("click", function(e){ if (e.target.closest("a")) set(false); });
})();

/* Scroll progress, header shadow, current section in the menu */
(function pageChrome(){
  const top = $(".top"), bar = $("#progress");
  let ticking = false;
  function update(){
    ticking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const y = window.scrollY || doc.scrollTop || 0;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    top.classList.toggle("is-scrolled", y > 8);
  }
  window.addEventListener("scroll", function(){
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
  if (!("IntersectionObserver" in window)) return;
  const links = {};
  $$("#nav a").forEach(function(a){ links[a.getAttribute("href").slice(1)] = a; });
  const spy = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function(id){ links[id].removeAttribute("aria-current"); });
      if (links[e.target.id]) links[e.target.id].setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  $$("main > section").forEach(function(s){ spy.observe(s); });
})();

/* Hero: the conversation plays once on load, then the approval card works */
(function hero(){
  const log = $("#chatLog"), card = $("#approval"), chip = $("#approvalChip"), note = $("#approvalNote");
  const actions = $("#approvalActions"), reset = $("#resetBtn"), replay = $("#replayBtn"), toast = $("#leadToast");
  const base = $$(".msg", log);
  let timers = [];
  const outcomes = {
    approved: {
      chip: ["chip chip--ok", "Approved by front desk"],
      note: "Ran once, exactly as approved.",
      reply: "You are confirmed for Friday at 6:30 pm with Dr. Mehta. See you then."
    },
    declined: {
      chip: ["chip chip--stop", "Declined by front desk"],
      note: "Nothing was booked. The chat is now with the front desk.",
      reply: "The clinic could not confirm that time. A team member will reply here with other options."
    }
  };
  function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function resetApproval(){
    card.dataset.state = "pending";
    chip.className = "chip chip--soon";
    chip.textContent = "Approval needed";
    note.textContent = "Runs only if these details stay exactly the same.";
    actions.hidden = false;
    reset.hidden = true;
    $$("[data-demo]", log).forEach(function(n){ n.remove(); });
  }
  function settle(){
    clearTimers();
    base.forEach(function(m){ m.classList.remove("is-wait", "is-typing"); });
    card.classList.remove("is-wait");
    toast.classList.remove("is-wait");
  }
  function decide(state){
    settle();
    const o = outcomes[state];
    card.dataset.state = state;
    chip.className = o.chip[0];
    chip.textContent = o.chip[1];
    note.textContent = o.note;
    actions.hidden = true;
    reset.hidden = false;
    const li = daxBubble(o.reply, "9:51 pm");
    li.dataset.demo = "1";
    log.append(li);
    reset.focus();
  }
  function play(){
    if (REDUCED) return;
    clearTimers();
    resetApproval();
    base.forEach(function(m){ m.classList.remove("msg--new", "is-typing"); m.classList.add("is-wait"); });
    card.classList.remove("is-in"); card.classList.add("is-wait");
    toast.classList.remove("is-in"); toast.classList.add("is-wait");
    let t = 300;
    base.forEach(function(m, i){
      if (m.classList.contains("msg--dax")) {
        later(function(){ m.classList.remove("is-wait"); m.classList.add("is-typing"); }, t); t += 720;
        later(function(){ m.classList.remove("is-typing"); m.classList.add("msg--new"); }, t); t += 460;
      } else {
        later(function(){ m.classList.remove("is-wait"); m.classList.add("msg--new"); }, t); t += 560;
      }
      if (i === 2) later(function(){ toast.classList.remove("is-wait"); toast.classList.add("is-in"); }, t - 200);
    });
    later(function(){ card.classList.remove("is-wait"); card.classList.add("is-in"); }, t);
  }
  $("#approveBtn").addEventListener("click", function(){ decide("approved"); });
  $("#declineBtn").addEventListener("click", function(){ decide("declined"); });
  reset.addEventListener("click", function(){ resetApproval(); $("#approveBtn").focus(); });
  if (REDUCED) replay.hidden = true; else replay.addEventListener("click", play);
  play();
})();

/* Tabs: the feature tabs and the industry tabs share this */
(function tabSets(){
  $$("[data-tabs]").forEach(function(list){
    const tabs = $$('[role="tab"]', list);
    const panels = tabs.map(function(t){ return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus, animate){
      tabs.forEach(function(t, k){
        const on = k === i;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (!animate || REDUCED) return;
      const p = panels[i];
      p.classList.remove("pane-in"); void p.offsetWidth; p.classList.add("pane-in");
      $$(".msg, .sysline", p).forEach(function(m, k){
        m.classList.remove("msg--new"); void m.offsetWidth;
        m.style.animationDelay = (150 + k * 160) + "ms";
        m.classList.add("msg--new");
      });
    }
    list.hidden = false;
    tabs.forEach(function(t, i){
      t.addEventListener("click", function(){ select(i, false, true); });
      t.addEventListener("keydown", function(e){
        let next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        select(next, true, true);
        tabs[next].scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    });
    select(0, false, false);
  });
})();

/* Sections rise in as they enter the screen. Anything already on screen is left alone. */
(function reveal(){
  if (REDUCED || !("IntersectionObserver" in window)) return;
  const targets = $$([
    ".head", ".split__copy", ".split__visual", ".trio > li", ".also > li", ".rules > li", ".road > li",
    ".adapt > li", ".hub__col", ".core", ".hubkey", ".tabs", ".tabpanels", ".showtabs", ".faq details", ".cta", ".steps > li"
  ].join(","));
  const vh = window.innerHeight;
  const io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      const n = e.target;
      io.unobserve(n);
      const idx = Array.prototype.indexOf.call(n.parentNode.children, n) % 6;
      n.style.transitionDelay = (idx * 70) + "ms";
      n.classList.add("reveal-in");
      n.classList.remove("reveal-pre");
      setTimeout(function(){ n.classList.remove("reveal-in"); n.style.transitionDelay = ""; }, 1300);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
  targets.forEach(function(n){
    if (n.getBoundingClientRect().top < vh * 0.92) return;
    n.classList.add("reveal-pre");
    io.observe(n);
  });
})();

/* Knowledge review: the buttons in the illustration work */
(function knowledge(){
  const count = $("#kCount");
  if (!count) return;
  const n = { a: 3, p: 1, q: 1 };
  function paint(){
    count.textContent = n.a + " approved, " + n.p + " pending, " + n.q + (n.q === 1 ? " question" : " questions");
  }
  function approved(row){
    $(".kact", row).replaceChildren(el("span", "chip chip--ok msg--new", "Approved"));
  }
  $("#kApprove").addEventListener("click", function(){
    approved($("#kRowPending"));
    $("#kPendingNote").textContent = "Approved. Now used in answers.";
    n.a += 1; n.p -= 1; paint();
  });
  $$("#kRowQuestion [data-answer]").forEach(function(b){
    b.addEventListener("click", function(){
      $("#kQuestionText").textContent = b.dataset.answer === "yes" ? "Home visits are offered" : "Home visits are not offered";
      $("#kQuestionNote").textContent = "From your answer. Now used in answers.";
      approved($("#kRowQuestion"));
      n.a += 1; n.q -= 1; paint();
    });
  });
})();

/* Chat widget demo: fixed answers taken from this page */
(function widgetDemo(){
  const fab = $("#widgetFab"), panel = $("#widgetPanel"), log = $("#widgetLog"), chips = $("#widgetChips"), close = $("#widgetClose");
  if (!fab) return;
  const qa = [
    ["What does Canvas Layer do?", "It puts an AI assistant on your WhatsApp and website chat. It answers from facts you approved, qualifies leads and proposes bookings. A person confirms every action."],
    ["Is it available now?", "Canvas Layer is pre-release. We are taking early-access requests."],
    ["What if it does not know an answer?", "It says so or passes the chat to your team. It never invents prices, timings or policies."],
    ["How do I get early access?", "Use the Request early access button on this page and message us on WhatsApp."]
  ];
  let started = false, busy = false;
  function toEnd(){ log.scrollTop = log.scrollHeight; }
  function ask(pair, b){
    if (busy) return;
    busy = true;
    b.dataset.asked = "1";
    log.append(el("li", "msg msg--them msg--new", pair[0]));
    const wait = el("li", "msg msg--dax is-typing");
    log.append(wait);
    toEnd();
    setTimeout(function(){ wait.replaceWith(daxBubble(pair[1])); toEnd(); busy = false; }, REDUCED ? 0 : 750);
  }
  function start(){
    if (started) return;
    started = true;
    log.append(daxBubble("Hi, I am Dax. This is a demo of the chat bubble a business can add to its website. Pick a question."));
    qa.forEach(function(pair){
      const b = el("button", "", pair[0]);
      b.type = "button";
      b.addEventListener("click", function(){ ask(pair, b); });
      chips.append(b);
    });
  }
  function open(v){
    panel.hidden = !v;
    fab.setAttribute("aria-expanded", String(v));
    fab.setAttribute("aria-label", v ? "Close the chat widget demo" : "Open the chat widget demo");
    if (v) { start(); close.focus(); } else { fab.focus(); }
  }
  fab.addEventListener("click", function(){ open(panel.hidden); });
  close.addEventListener("click", function(){ open(false); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && !panel.hidden) open(false); });
})();
