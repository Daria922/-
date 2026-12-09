const $ = s => document.querySelector(s), app = $("#app");
let conn, me, score = 0, Qm, sel = -1, left = 0, rate = 1, dur = 1, last = 0, raf = 0;
const show = h => { app.innerHTML = h; };
const rl = () => ({e:Math.floor(Math.random()*5), m:Math.floor(Math.random()*5)});
const frame = (h, c = "") => show(`<section class="ph ${c}"><header><span class="chip">${avatar(me.av, me.look)}<b>${me.name}</b></span><span class="sc">${score}</span></header>${h}</section>`);
const fast = () => document.body.classList.toggle("fast", rate > 1);

function login(c) {
  show(`<form id="f" class="login"><div class="trio">${[0,1,2].map(() => avatar(Math.floor(Math.random()*AV.length), rl())).join("")}</div>
    <h1 class="logo">Овочевий квіз</h1>
    <input id="code" inputmode="numeric" maxlength="4" placeholder="Код гри" value="${c}" autocomplete="off">
    <button class="btn">Увійти</button><p id="err" class="lead"></p></form>`);
  $("#f").onsubmit = e => { e.preventDefault(); join($("#code").value.trim()); };
}
function join(code) {
  const err = t => { const e = $("#err"); if (e) e.textContent = t; };
  err("Підключаємось…");
  const peer = new Peer(), fail = () => err("Гру не знайдено. Перевірте код.");
  peer.on("error", fail);
  peer.on("open", () => {
    conn = peer.connect("ovoch-" + code, {reliable:true});
    const to = setTimeout(fail, 8000);
    conn.on("open", () => { clearTimeout(to); conn.send({t:"join"}); });
    conn.on("data", msg);
    conn.on("close", () => show(`<p class="msg">Зʼєднання втрачено.<br>Оновіть сторінку.</p>`));
  });
}
function loop(t) {
  left -= (t - last) * rate; last = t;
  const f = $("#fill"); if (!f) return;
  f.style.width = Math.max(0, left / dur * 100) + "%"; $("#sec").textContent = Math.max(0, Math.ceil(left / 1000));
  if (left > 0) raf = requestAnimationFrame(loop);
}
function up(el, to) {
  const t0 = performance.now();
  (function f(t) { const k = Math.min(1, (t - t0) / 800); el.textContent = "+" + Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
}
function msg(m) {
  if (m.t === "welcome") { me = m; frame(`<div class="big">${avatar(me.av, me.look)}<h2>${me.name}</h2><p class="lead wait">Чекайте на початок гри<span>.</span><span>.</span><span>.</span></p></div>`); }
  if (m.t === "closed") show(`<p class="msg">Гра вже розпочалась.</p>`);
  if (m.t === "sync") { left = m.left; rate = m.rate; fast(); }
  if (m.t === "q") {
    Qm = m; sel = -1; left = m.left; rate = m.rate; dur = m.dur; fast();
    frame(`<div class="row"><span class="num">${m.n} / ${m.total}</span><b id="sec"></b></div><div class="tm"><i id="fill"></i></div>
      <div class="cards">${m.opts.map((o,i) => `<button class="card c${i}"><span class="sh">${SH[i]}</span><span>${o}</span><span class="ck">✓</span></button>`).join("")}</div>
      <p class="tip">Можна змінити відповідь, поки йде час</p>`);
    const cs = document.querySelectorAll(".card");
    cs.forEach((b,i) => b.onclick = () => {
      if (sel === i) return; sel = i; conn.send({t:"pick", i}); navigator.vibrate && navigator.vibrate(15);
      cs.forEach((x,k) => { x.classList.toggle("on", k === i); x.classList.toggle("off", k !== i); });
    });
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(loop);
  }
  if (m.t === "res") {
    cancelAnimationFrame(raf); rate = 1; fast(); score = m.score;
    frame(`<div class="big">${avatar(me.av, me.look, m.ok ? "happy" : "sad")}<h2>${m.ok ? "Правильно!" : "Не вірно"}</h2><p class="pt" id="pt">+0</p>
      ${m.ok ? "" : `<p class="lead">Правильно: ${Qm.opts[m.ca]}</p>`}<span class="rk">${m.rank} місце</span></div>`, m.ok ? "ok" : "no");
    up($("#pt"), m.pts);
  }
  if (m.t === "end") frame(`<div class="big">${avatar(me.av, me.look, "happy")}<h2>Гру завершено</h2><p class="pt">${["🥇","🥈","🥉"][m.rank-1] || m.rank + " місце"}</p><p class="lead">${m.score} балів</p></div>`, "ok");
}
