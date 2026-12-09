const $ = s => document.querySelector(s), app = $("#app");
let code, peer, players = {}, uid = 0, qi = -1, order = [], phase = "lobby", timer, Q, left, rate, last;
const list = () => Object.values(players);
const sendAll = m => list().forEach(p => p.c.open && p.c.send(m));
const mk = p => { const d = document.createElement("div"); d.className = "tok"; d.id = "t" + p.id; d.innerHTML = avatar(p.av, p.look) + `<b>${p.name}</b>`; return d; };
const pool = c => $("#col" + c + " .pool");

function init() {
  code = String(1000 + Math.floor(Math.random()*9000));
  peer = new Peer("ovoch-" + code);
  peer.on("open", lobby);
  peer.on("error", e => {
    if (e.type === "unavailable-id") { peer.destroy(); init(); }
    else app.innerHTML = `<p class="msg">Немає зʼєднання (${e.type}).<br>Перевірте інтернет і оновіть сторінку.</p>`;
  });
  peer.on("connection", c => c.on("data", d => onData(c, d)));
}
function lobby() {
  phase = "lobby";
  const base = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "") + "play.html";
  app.innerHTML = `<section class="lobby"><h1 class="logo">Овочевий квіз</h1><p class="lead">Безпечні зимові канікули</p>
    <div class="join"><div><p class="lead">Відкрийте на телефоні</p><p class="url">${base}</p><p class="code">${code}</p></div>
    <img class="qr" alt="QR-код" src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(base + "?c=" + code)}"></div>
    <div id="roster" class="roster"></div><p id="hint" class="lead">Чекаємо на гравців…</p>
    <button id="go" class="btn" disabled>Почати гру</button></section>`;
  $("#go").onclick = nextQ;
}
const taken = () => list().map(p => p.name);
function onData(c, d) {
  let p = players[c.peer];
  if (d.t === "join") {
    if (p) return c.send({t:"welcome", name:p.name, av:p.av, look:p.look});
    if (phase !== "lobby") return c.send({t:"closed"});
    return c.send({t:"choose", taken:taken()});
  }
  if (d.t === "char" && !p && phase === "lobby") {
    const nm = NAMES[d.av] && NAMES[d.av][d.ni];
    if (!nm || taken().includes(nm)) return c.send({t:"choose", taken:taken(), err:1});
    const lk = d.look || {};
    p = players[c.peer] = {c, id:++uid, name:nm, av:d.av, look:{e:Math.abs(lk.e|0)%5, m:Math.abs(lk.m|0)%5}, score:0, pick:null};
    c.send({t:"welcome", name:p.name, av:p.av, look:p.look});
    $("#roster").append(mk(p)); $("#hint").hidden = true; $("#go").disabled = false;
    document.documentElement.style.setProperty("--ts", (list().length <= 8 ? 76 : list().length <= 16 ? 58 : 46) + "px");
  }
  if (d.t === "pick" && p && phase === "q" && d.i >= 0 && d.i < 3 && d.i !== p.pick) {
    p.pick = d.i; p.left = left; place(p, d.i); counts();
  }
}
function place(p, c) {
  let el = $("#t" + p.id), from = el && el.getBoundingClientRect();
  if (!el) el = mk(p);
  pool(c).append(el);
  if (from) { const to = el.getBoundingClientRect(); el.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},{transform:"none"}], {duration:500, easing:"cubic-bezier(.2,.9,.2,1)"}); }
}
function counts() {
  [0,1,2].forEach(c => $("#n" + c).textContent = list().filter(p => p.pick === c).length || "");
  $("#cnt").textContent = `Відповіли: ${list().filter(p => p.pick !== null).length} / ${list().length}`;
}
function nextQ() {
  if (++qi >= QUESTIONS.length) return podium();
  Q = QUESTIONS[qi]; order = shuffle([0,1,2]); phase = "q"; left = T*1000; rate = 1; last = performance.now();
  list().forEach(p => p.pick = null);
  sendAll({t:"q", n:qi+1, total:QUESTIONS.length, opts:order.map(i => Q.o[i]), left, rate, dur:T*1000});
  app.innerHTML = `<section class="game"><div class="top"><span class="num">${qi+1} / ${QUESTIONS.length}</span>
    <div class="bar"><i id="fill"></i></div><b id="sec">${T}</b><button id="x2" class="pill">×2</button></div>
    <h1>${Q.q}</h1><div class="cols">${order.map((i,c) => `<div class="col c${c}" id="col${c}">
    <div class="hd"><span class="sh">${SH[c]}</span><b id="n${c}"></b></div><p class="opt">${Q.o[i]}</p><div class="pool"></div></div>`).join("")}</div>
    <footer><span id="cnt" class="lead"></span><button id="nx" class="btn">Показати відповідь</button></footer></section>`;
  counts();
  $("#x2").onclick = e => { rate = rate === 1 ? 2 : 1; e.target.classList.toggle("on", rate === 2); sendAll({t:"sync", left, rate}); };
  $("#nx").onclick = reveal;
  clearInterval(timer); timer = setInterval(tick, 100);
}
function tick() {
  const now = performance.now(); left -= (now - last) * rate; last = now;
  if (left <= 0) return reveal();
  $("#fill").style.width = left / T / 10 + "%"; $("#sec").textContent = Math.ceil(left / 1000);
}
function reveal() {
  if (phase !== "q") return;
  phase = "r"; clearInterval(timer);
  const ca = order.indexOf(Q.a);
  list().forEach(p => {
    p.ok = p.pick === ca;
    p.pts = p.ok ? 100 + Math.round(100 * p.left / (T*1000)) : 0;
    p.score += p.pts;
  });
  list().sort((a,b) => b.score - a.score).forEach((p,i) => p.c.send({t:"res", ok:p.ok, pts:p.pts, score:p.score, rank:i+1, ca}));
  [0,1,2].forEach(c => $("#col" + c).classList.add(c === ca ? "yes" : "no"));
  list().forEach(p => { const el = $("#t" + p.id); if (!el) return; el.classList.add(p.ok ? "win" : "lose"); if (p.ok) el.insertAdjacentHTML("beforeend", `<span class="pts">+${p.pts}</span>`); });
  $("#fill").style.width = "0"; $("#x2").hidden = true;
  const nx = $("#nx"); nx.textContent = qi + 1 === QUESTIONS.length ? "Подіум" : "Далі"; nx.onclick = nextQ;
}
function podium() {
  phase = "end";
  const rk = list().sort((a,b) => b.score - a.score);
  rk.forEach((p,i) => p.c.send({t:"end", rank:i+1, score:p.score}));
  app.innerHTML = `<section class="podium"><h1 class="logo">Подіум</h1><div class="steps">${
    [1,0,2].map(i => { const p = rk[i]; return p ? `<div class="step s${i+1}"><div class="who">${i === 0 ? '<u>👑</u>' : ""}${avatar(p.av, p.look, "happy")}<b>${p.name}</b><em>${p.score}</em></div><div class="blk">${i+1}</div></div>` : ""; }).join("")
  }</div><p class="rest">${rk.slice(3).map((p,i) => `${i+4}. ${p.name} — ${p.score}`).join("<br>")}</p>
  <button class="btn" onclick="location.reload()">Нова гра</button></section>`;
  const f = document.createElement("div"); f.className = "conf";
  for (let i = 0; i < 44; i++) { const s = document.createElement("i"); s.style.cssText = `left:${Math.random()*100}%;background:${rnd(["#5b8cff","#ffb52e","#38d39f","#ff6b81"])};animation-delay:${Math.random()*2}s;animation-duration:${3+Math.random()*3}s`; f.append(s); }
  document.body.append(f);
}
