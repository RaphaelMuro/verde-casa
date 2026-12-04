import { mountCoffeePour } from "./coffee-pour.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const brl = v => "R$ " + v.toFixed(2).replace(".", ",").replace(",00", "");
const WA = "5537998300471";

let lenis = null;
try { if (!RM && window.Lenis) { lenis = new Lenis({ lerp: 0.09, smoothWheel: true }); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); } } catch (e) { lenis = null; }
function goTo(sel){ const el = $(sel); if (!el) return; if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.6 }); else el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
$$("[data-scroll]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); goTo(a.getAttribute("href")); }));

$$(".photo img").forEach(img => {
  const ok = () => img.closest(".photo").classList.add("has-img");
  img.addEventListener("load", ok); img.addEventListener("error", () => img.remove());
  if (img.complete && img.naturalWidth) ok();
});

const top = $("#top");
const secs = ["cafes","cardapio","floricultura","visite"].map(id => document.getElementById(id));
const par = $$("[data-par]");
function onScroll(){
  top.classList.toggle("scrolled", scrollY > 40);
  let cur = "";
  secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.5) cur = s.id; });
  $$(".dock a").forEach(a => a.classList.toggle("on", a.dataset.sec === cur));
  if (!RM) par.forEach(f => { const img = f.querySelector("img"); if (!img) return; const r = f.getBoundingClientRect(); const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; img.style.transform = `translateY(${(-p * 5).toFixed(2)}%)`; });
}
addEventListener("scroll", onScroll, { passive: true });

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$(".rv").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else io.observe(el); });

(function glow(){
  const cv = $("#glow"), ctx = cv.getContext("2d"); let W, H, D, orbs = [], raf = 0, vis = true, mx = 0.5, my = 0.5;
  function build(){
    D = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D;
    const n = W < 700 ? 16 : 28; orbs = [];
    for (let i = 0; i < n; i++) orbs.push({ x: Math.random() * W, y: Math.random() * H, r: 20 + Math.random() * (W < 700 ? 70 : 120), a: 0.04 + Math.random() * 0.1, vx: (Math.random() - .5) * 0.12, vy: -0.05 - Math.random() * 0.12, ph: Math.random() * 6, warm: Math.random() < 0.75, z: 0.3 + Math.random() });
  }
  function draw(now){
    const t = now / 1000; ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
    for (const o of orbs) {
      if (!RM) { o.x += o.vx; o.y += o.vy; if (o.y < -o.r) { o.y = H + o.r; o.x = Math.random() * W; } if (o.x < -o.r) o.x = W + o.r; if (o.x > W + o.r) o.x = -o.r; }
      const ox = o.x + (mx - 0.5) * 30 * o.z, oy = o.y + (my - 0.5) * 20 * o.z;
      const al = o.a * (0.7 + 0.3 * Math.sin(t * 0.6 + o.ph));
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
      const c = o.warm ? "232,190,120" : "160,200,150";
      g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(0.6, `rgba(${c},${al * 0.35})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, o.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    if (!RM && vis) raf = requestAnimationFrame(draw);
  }
  cv.parentElement.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !RM) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } }).observe(cv);
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (Math.abs(cv.clientWidth - W) > 40) { build(); if (RM) draw(0); } }, 200); });
  build(); if (RM) draw(0); else raf = requestAnimationFrame(draw);
})();

const HOURS = { 0: null, 1: null, 2: [11, 19], 3: [11, 19], 4: [11, 19], 5: [11, 19], 6: [8, 14] };
const DN = ["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];
function spNow(){
  const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
  const get = t => p.find(x => x.type === t).value;
  return { wd: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(get("weekday")), h: (+get("hour") % 24) + (+get("minute")) / 60 };
}
function status(){
  const { wd, h } = spNow(); const t = HOURS[wd];
  if (t && h >= t[0] && h < t[1]) return { open: true, short: `Aberto agora · até ${t[1]}h`, long: `Aberto agora, até as ${t[1]}h. Venha tomar um café.` };
  for (let i = 0; i < 8; i++) { const d = (wd + i) % 7, s = HOURS[d]; if (s && (i > 0 || h < s[0])) { const when = i === 0 ? "hoje" : i === 1 ? "amanhã" : DN[d].toLowerCase(); return { open: false, short: `Fechado · abre ${when} às ${s[0]}h`, long: `Fechado agora. Abrimos ${when} às ${s[0]}h.` }; } }
  return { open: false, short: "Fechado", long: "Fechado agora." };
}
function renderHours(){
  const s = status(), st = $("#status"); st.classList.toggle("open", s.open); st.lastElementChild.textContent = s.short; $("#now").textContent = s.long;
  const { wd } = spNow();
  $("#hours").innerHTML = [2,3,4,5,6,0,1].map(d => { const t = HOURS[d]; return `<tr class="${d === wd ? "today" : ""}${t ? "" : " closed"}"><td>${DN[d]}</td><td>${t ? `${t[0]}h às ${t[1]}h` : "Fechado"}</td></tr>`; }).join("");
}
renderHours(); setInterval(renderHours, 60000);

const ADD = {};
mountCoffeePour(item => ADD.fn(item));

const MENU = {
  "Croissants": [
    { id: "cr1", n: "Croissant de queijo minas com goiabada ao vinho", d: "Massa folhada, queijo minas e goiabada reduzida no vinho.", p: 22, fav: "o queridinho da casa" },
    { id: "cr2", n: "Croissant de carne", d: "Carne desfiada bem temperada, servido quentinho.", p: 24, fav: "elogiado no Google" },
    { id: "cr3", n: "Croissant de frango com requeijão", d: "Frango cremoso com requeijão e ervas frescas.", p: 22 },
    { id: "cr4", n: "Croissant de chocolate", d: "Massa amanteigada com chocolate meio amargo.", p: 18 }
  ],
  "Bolos & doces": [
    { id: "bo1", n: "Bolo de milho com goiabada", d: "Bolo caseiro de milho com goiabada e cobertura de brigadeiro de milho.", p: 16, fav: "receita da casa" },
    { id: "bo2", n: "Bolo do dia", d: "Pergunte no balcão qual saiu do forno hoje.", p: 12 },
    { id: "bo3", n: "Brownie", d: "Denso, úmido e com casquinha crocante.", p: 12 },
    { id: "bo4", n: "Torta da semana", d: "Fatia da torta doce feita aqui mesmo.", p: 17 }
  ],
  "Salgados": [
    { id: "pq1", n: "Pão de queijo especial", d: "Casquinha crocante e miolo macio, do jeito mineiro.", p: 8, fav: "especial da casa" },
    { id: "pq2", n: "Pão de queijo recheado", d: "Pernil, linguiça ou requeijão com goiabada.", p: 14 },
    { id: "pq3", n: "Quiche", d: "Massa amanteigada com o recheio do dia.", p: 19 },
    { id: "pq4", n: "Torrada da casa", d: "Pão de fermentação natural, manteiga de ervas e queijo.", p: 21 }
  ],
  "Gelados": [
    { id: "ge1", n: "Iced latte", d: "Espresso, leite gelado e gelo.", p: 16 },
    { id: "ge2", n: "Chá gelado de hibisco", d: "Hibisco com laranja e um toque de canela.", p: 12 },
    { id: "ge3", n: "Soda italiana", d: "Xarope da casa, água com gás e gelo.", p: 15 },
    { id: "ge4", n: "Suco natural", d: "Fruta da estação, batido na hora.", p: 12 }
  ]
};
const tabs = $("#tabs"), dishes = $("#dishes"); let curTab = Object.keys(MENU)[0];
tabs.innerHTML = Object.keys(MENU).map((k, i) => `<button role="tab" type="button" aria-selected="${i === 0}" data-t="${k}">${k}</button>`).join("");
function renderMenu(){
  dishes.innerHTML = MENU[curTab].map(d => `<article class="dish"><div class="row"><h3>${d.n}</h3><span class="dots" aria-hidden="true"></span><span class="price">${brl(d.p)}</span></div><button class="add" type="button" data-add="${d.id}" aria-label="Adicionar ${d.n} ao pedido"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button><p>${d.d}</p>${d.fav ? `<span class="fav">${d.fav}</span>` : ""}</article>`).join("");
}
tabs.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b || b.dataset.t === curTab) return; curTab = b.dataset.t; $$("[data-t]", tabs).forEach(x => x.setAttribute("aria-selected", x === b)); if (RM) { renderMenu(); return; } dishes.classList.add("fade"); setTimeout(() => { renderMenu(); dishes.classList.remove("fade"); }, 300); });
renderMenu();
dishes.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (!b) return; const d = Object.values(MENU).flat().find(x => x.id === b.dataset.add); ADD.fn({ id: d.id, name: d.n, price: d.p }); b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 900); });

const tray = new Map(), fab = $("#fab");
try { JSON.parse(localStorage.getItem("vc2-tray") || "[]").forEach(x => tray.set(x.id, x)); } catch (e) {}
function renderTray(){
  const arr = [...tray.values()], n = arr.reduce((a, b) => a + b.q, 0), tot = arr.reduce((a, b) => a + b.q * b.price, 0);
  $("#fabCnt").textContent = n; $("#fabTot").textContent = brl(tot); $("#traySum").textContent = brl(tot); fab.classList.toggle("show", n > 0);
  $("#trayList").innerHTML = arr.length ? arr.map(x => `<li><div><b>${x.name}</b><small>${brl(x.price)} cada</small></div><div class="qty"><button type="button" data-dec="${x.id}" aria-label="Remover um">−</button><span>${x.q}</span><button type="button" data-inc="${x.id}" aria-label="Adicionar um">+</button></div></li>`).join("") : `<li class="empty-row"><p class="empty">Seu pedido está vazio.</p></li>`;
  const msg = "Olá, Verde Casa! Gostaria de pedir:\n" + arr.map(x => `• ${x.q}x ${x.name}`).join("\n") + `\nTotal estimado: ${brl(tot)}`;
  $("#traySend").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  try { localStorage.setItem("vc2-tray", JSON.stringify(arr)); } catch (e) {}
}
ADD.fn = item => { const c = tray.get(item.id); tray.set(item.id, c ? { ...c, q: c.q + 1 } : { ...item, q: 1 }); renderTray(); };
$("#trayList").addEventListener("click", e => { const i = e.target.closest("[data-inc]"), d = e.target.closest("[data-dec]"); if (i) tray.get(i.dataset.inc).q++; if (d) { const x = tray.get(d.dataset.dec); x.q--; if (x.q <= 0) tray.delete(x.id); } renderTray(); });
const openD = o => { document.body.classList.toggle("open-drawer", o); $("#drawer").setAttribute("aria-hidden", !o); if (lenis) o ? lenis.stop() : lenis.start(); if (o) $("#dx").focus(); };
fab.addEventListener("click", () => openD(true)); $("#dx").addEventListener("click", () => openD(false)); $("#dbg").addEventListener("click", () => openD(false));
addEventListener("keydown", e => { if (e.key === "Escape") openD(false); });
renderTray();

const QUOTES = [
  ["Experiência muito agradável, um belo café em meio às flores.", "Avaliação no Google"],
  ["Atendentes são incríveis, gentis, além da comida e o espaço serem impecáveis.", "Avaliação no Google"],
  ["A proposta do ambiente é interessante e o croissant de carne é muito bom!", "Avaliação no Google"],
  ["Um verdadeiro refúgio em meio à cidade!", "O Casal de Divi"]
];
$("#slides").innerHTML = QUOTES.map(([q, a], i) => `<figure class="slide${i ? "" : " on"}" aria-hidden="${i ? "true" : "false"}"><q>${q}</q><span>${a}</span></figure>`).join("");
$("#dots").innerHTML = QUOTES.map((_, i) => `<button type="button" aria-label="Avaliação ${i + 1}" aria-current="${!i}"></button>`).join("");
let qi = 0, qt;
function showQ(i){ qi = (i + QUOTES.length) % QUOTES.length; $$(".slide").forEach((s, k) => { s.classList.toggle("on", k === qi); s.setAttribute("aria-hidden", k !== qi); }); $$("#dots button").forEach((b, k) => b.setAttribute("aria-current", k === qi)); clearInterval(qt); if (!RM) qt = setInterval(() => showQ(qi + 1), 6500); }
$$("#dots button").forEach((b, k) => b.addEventListener("click", () => showQ(k)));
showQ(0);

$$("[data-copy]").forEach(b => b.addEventListener("click", () => {
  const done = () => { b.textContent = "Copiado"; b.classList.add("ok"); setTimeout(() => { b.textContent = "Copiar"; b.classList.remove("ok"); }, 1600); };
  const sel = () => { const el = b.parentElement.querySelector("b"); const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  try { navigator.clipboard.writeText(b.dataset.copy).then(done, sel); } catch (e) { sel(); }
}));

onScroll();
