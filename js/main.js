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
  "Cafés & chás": [
    { id: "q1", n: "Coado tradicional", d: "", p: 6 },
    { id: "q2", n: "Prensa francesa", d: "", p: 8 },
    { id: "q3", n: "Café italiano", d: "", p: 8 },
    { id: "q4", n: "Moca Nutella Verde Casa", d: "Café italiano, leite vaporizado e Nutella.", p: 14 },
    { id: "q5", n: "Moca Mineiro Verde Casa", d: "Café italiano, leite vaporizado e doce de leite.", p: 14 },
    { id: "q6", n: "Capuccino Brasileiro", d: "Leite vaporizado com preparado de capuccino feito na casa. Já vai adoçado.", p: 12 },
    { id: "q7", n: "Capuccino Mineiro", d: "Leite vaporizado com preparado de capuccino feito na casa, adoçado e com doce de leite.", p: 14 },
    { id: "q8", n: "Latte da Casa", d: "Café coado tradicional com leite vaporizado.", p: 10 },
    { id: "q9", n: "Latte da Casa Veg", d: "Café coado com bebida vegetal vaporizada. Não possui leite animal, castanhas ou soja.", p: 12 },
    { id: "q10", n: "Chá do dia", d: "Consulte o sabor do dia.", p: 6 },
    { id: "q11", n: "Chocolate quente tradicional", d: "", p: 15 },
    { id: "q12", n: "Chocolate quente com chantilly", d: "", p: 18 }
  ],
  "Gelados": [
    { id: "g1", n: "Café Mousse", d: "Creme de café com leite.", p: 13 },
    { id: "g2", n: "Café Mousse Caramelo", d: "Creme de café com leite e caramelo salgado da casa.", p: 15 },
    { id: "g3", n: "Café Mousse Veg", d: "Creme de café com bebida vegetal feita na casa. Não possui leite animal, castanhas ou soja.", p: 15 },
    { id: "g4", n: "Capuccino Gelado", d: "Feito com sorvete artesanal da casa e finalizado com chantilly.", p: 15 },
    { id: "g5", n: "Orange Coffee", d: "Café na prensa francesa, suco de laranja, toque de mel e gelo.", p: 15 },
    { id: "g6", n: "Affogato", d: "Café na prensa francesa com sorvete artesanal da casa.", p: 15 },
    { id: "g7", n: "Chocolate gelado com chantilly", d: "", p: 18 },
    { id: "g8", n: "Soda italiana", d: "Consulte os sabores disponíveis no dia.", p: 16 },
    { id: "g9", n: "Limonada suíça", d: "", p: 20 },
    { id: "g10", n: "Suco natural", d: "Sem adição de açúcar. Abacaxi com hortelã, amora, mirtilo, morango, frutas vermelhas, laranja com acerola, limão com capim cidreira, manga, maracujá e outros. Consulte os sabores do dia.", p: 20 },
    { id: "g11", n: "Água sem gás", d: "", p: 4 },
    { id: "g12", n: "Água com gás", d: "", p: 6 }
  ],
  "Toasts & sanduíches": [
    { id: "t1", n: "Toast queijo e mel", d: "Fatias de pão rústico artesanal, queijo tostado com toque de mel.", p: 20 },
    { id: "t2", n: "Toast Margherita", d: "Fatias de pão rústico artesanal, queijo cremoso, tomatinhos confitados e pesto da casa.", p: 20 },
    { id: "t3", n: "Toast abacate com ovos", d: "Sazonal. Pão rústico artesanal, creme de abacate e ovo frito. Escolha o ponto da sua gema.", p: 20 },
    { id: "t4", n: "Brie com parma", d: "Sanduíche no pão rústico artesanal com queijo brie, presunto parma e geleia de bacon.", p: 30 },
    { id: "t5", n: "Brie com damascos", d: "Sanduíche no pão rústico artesanal com queijo brie e geleia de damascos.", p: 30 },
    { id: "t6", n: "Maçã de peito cremosa", d: "Sanduíche no pão rústico artesanal com maçã de peito desfiada e mix de queijos.", p: 30 },
    { id: "t7", n: "Croque Madame", d: "Sanduíche no pão petrópolis artesanal, cremoso, com muito queijo e presunto, finalizado com ovo frito.", p: 30 },
    { id: "t8", n: "Focaccia peito de peru", d: "Focaccia artesanal, creme de queijo, peito de peru, tomatinhos, pesto e picles de cebola.", p: 30 },
    { id: "t9", n: "Focaccia vegana", d: "Focaccia artesanal com antepasto de abobrinha com cogumelos feito na casa.", p: 30 },
    { id: "t10", n: "Focaccia frango cremoso", d: "Focaccia artesanal, creme de queijo e frango desfiado.", p: 30 },
    { id: "t11", n: "Ovos mexidos", d: "Ovos mexidos cremosos servidos com fatias de pão rústico artesanal.", p: 15 },
    { id: "t12", n: "Brunch especial", d: "Ovos mexidos cremosos, tomatinhos confit e antepasto de abobrinha com cogumelos.", p: 18 }
  ],
  "Croissants & pão de queijo": [
    { id: "c1", n: "Croissant tradicional", d: "Quentinho, perfeito para acompanhar uma bebida.", p: 17 },
    { id: "c2", n: "Croissant peito de peru", d: "Mix de queijos, peito de peru e tomatinhos confitados.", p: 30 },
    { id: "c3", n: "Croissant carne poró", d: "Maçã de peito desfiada e patê de alho-poró.", p: 30 },
    { id: "c4", n: "Croissant carne e gorgonzola", d: "Maçã de peito desfiada e creme de queijo gorgonzola.", p: 30 },
    { id: "c5", n: "Pão de queijo tradicional", d: "Pão de queijo artesanal feito na casa, servido quentinho.", p: 6 },
    { id: "c6", n: "Pão de queijo carne poró", d: "Recheado com maçã de peito desfiada e patê de alho-poró.", p: 15 },
    { id: "c7", n: "Pão de queijo frango cheese", d: "Recheado com frango desfiado e cream cheese.", p: 15 },
    { id: "c8", n: "Crepioca frango cheese", d: "Recheada com frango desfiado e cream cheese.", p: 25 },
    { id: "c9", n: "Crepioca maçã de peito", d: "Recheada com maçã de peito desfiada e patê de alho-poró.", p: 25 }
  ],
  "Doces": [
    { id: "d1", n: "Bolo caseiro tradicional", d: "Consulte os sabores do dia. Todos os bolos são feitos na casa.", p: 12 },
    { id: "d2", n: "Bolo caseiro com cobertura", d: "Consulte os sabores do dia. Todos os bolos são feitos na casa.", p: 15 },
    { id: "d3", n: "Brownie com sorvete artesanal", d: "Brownie com sorvete artesanal da casa.", p: 20 },
    { id: "d4", n: "Gelato Verde Casa", d: "Morango, manga e frutas vermelhas.", p: 18 },
    { id: "d5", n: "Bolo gelado de capim-santo", d: "Geladinho e refrescante, acompanhado de caramelo salgado da casa.", p: 20 },
    { id: "d6", n: "Creme de papaya com cassis e amêndoas", d: "", p: 20 },
    { id: "d7", n: "Croissant doce recheado", d: "Romeu e Julieta, doce de leite com queijo ou Nutella.", p: 28 },
    { id: "d8", n: "Pão de queijo doce recheado", d: "Romeu e Julieta, doce de leite ou Nutella.", p: 10 }
  ]
};
const tabs = $("#tabs"), dishes = $("#dishes"); let curTab = Object.keys(MENU)[0];
tabs.innerHTML = Object.keys(MENU).map((k, i) => `<button role="tab" type="button" aria-selected="${i === 0}" data-t="${k}">${k}</button>`).join("");
function renderMenu(){
  dishes.innerHTML = MENU[curTab].map(d => `<article class="dish"><div class="row"><h3>${d.n}</h3><span class="dots" aria-hidden="true"></span><span class="price">${brl(d.p)}</span></div><button class="add" type="button" data-add="${d.id}" aria-label="Adicionar ${d.n} ao pedido"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>${d.d ? `<p>${d.d}</p>` : ""}</article>`).join("");
}
tabs.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b || b.dataset.t === curTab) return; curTab = b.dataset.t; $$("[data-t]", tabs).forEach(x => x.setAttribute("aria-selected", x === b)); if (RM) { renderMenu(); return; } dishes.classList.add("fade"); setTimeout(() => { renderMenu(); dishes.classList.remove("fade"); }, 300); });
renderMenu();
dishes.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (!b) return; const d = Object.values(MENU).flat().find(x => x.id === b.dataset.add); ADD.fn({ id: d.id, name: d.n, price: d.p }); b.classList.add("done"); setTimeout(() => b.classList.remove("done"), 900); });

const tray = new Map(), fab = $("#fab");
try { JSON.parse(localStorage.getItem("vc3-tray") || "[]").forEach(x => tray.set(x.id, x)); } catch (e) {}
function renderTray(){
  const arr = [...tray.values()], n = arr.reduce((a, b) => a + b.q, 0), tot = arr.reduce((a, b) => a + b.q * b.price, 0);
  $("#fabCnt").textContent = n; $("#fabTot").textContent = brl(tot); $("#traySum").textContent = brl(tot); fab.classList.toggle("show", n > 0);
  $("#trayList").innerHTML = arr.length ? arr.map(x => `<li><div><b>${x.name}</b><small>${brl(x.price)} cada</small></div><div class="qty"><button type="button" data-dec="${x.id}" aria-label="Remover um">−</button><span>${x.q}</span><button type="button" data-inc="${x.id}" aria-label="Adicionar um">+</button></div></li>`).join("") : `<li class="empty-row"><p class="empty">Seu pedido está vazio.</p></li>`;
  const msg = "Olá, Verde Casa! Gostaria de pedir:\n" + arr.map(x => `• ${x.q}x ${x.name}`).join("\n") + `\nTotal estimado: ${brl(tot)}`;
  $("#traySend").href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  try { localStorage.setItem("vc3-tray", JSON.stringify(arr)); } catch (e) {}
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
