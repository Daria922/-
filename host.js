const $ = s => document.querySelector(s), app = $("#app");
let code, peer, players = {}, qi = -1, order = [], phase = "lobby", timer, start, Q;
const list = () => Object.values(players);
const sendAll = m => list().forEach(p => p.c.open && p.c.send(m));
const tok = p => `<span class="tok"><i>${p.av}</i><b>${p.name}</b></span>`;

function init() {
  code = String(1000 + Math.floor(Math.random()*9000));
  peer = new Peer("ovoch-" + code);
  peer.on("open", lobby);
  peer.on("error", e => {
    if (e.type === "unavailable-id") { peer.destroy(); init(); }
    else app.innerHTML = `<p class="note msg">Немає зʼєднання (${e.type}). Перевірте інтернет і оновіть сторінку.</p>`;
  });
  peer.on("connection", c => c.on("data", d => onData(c, d)));
}

function lobby() {
  phase = "lobby";
  const base = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "") + "play.html";
  app.innerHTML = `<section class="lobby">
    <p class="lead">Відкрийте на телефоні й введіть код</p>
    <p class="url">${base}</p>
    <p class="code">${code}</p>
    <img alt="QR-код" src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data=${encodeURIComponent(base + "?c=" + code)}">
    <div id="roster" class="roster"></div>
    <button id="go" disabled>Почати гру</button></section>`;
  $("#go").onclick = nextQ;
  roster();
}
function roster() {
  const r = $("#roster"); if (!r) return;
  r.innerHTML = list().map(tok).join("") || `<span class="lead">Чекаємо на гравців…</span>`;
  $("#go").disabled = !list().length;
}

function onData(c, d) {
  let p = players[c.peer];
  if (d.t === "join") {
    if (p) return c.send({t:"welcome", name:p.name, av:p.av});
    if (phase !== "lobby") return c.send({t:"closed"});
    const n = makeName(list());
    p = players[c.peer] = {c, name:n.name, av:n.av, n:n.n, score:0, pick:null};
    c.send({t:"welcome", name:p.name, av:p.av});
    roster();
  }
  if (d.t === "pick" && p && phase === "q" && p.pick === null && d.i >= 0 && d.i < 3) {
    p.pick = d.i; p.t = Date.now();
    $("#col" + d.i + " .pool").insertAdjacentHTML("beforeend", tok(p));
    const k = list().filter(x => x.pick !== null).length;
    $("#cnt").textContent = k + " / " + list().length;
    if (k === list().length) setTimeout(reveal, 700);
  }
}

function nextQ() {
  if (++qi >= QUESTIONS.length) return podium();
  Q = QUESTIONS[qi]; order = shuffle([0,1,2]); phase = "q";
  list().forEach(p => p.pick = null);
  sendAll({t:"q", n:qi+1, total:QUESTIONS.length, opts:order.map(i => Q.o[i])});
  app.innerHTML = `<section class="game"><div class="bar"><span id="fill"></span></div>
    <p class="num">${qi+1} / ${QUESTIONS.length}</p><h1>${Q.q}</h1>
    <div class="cols">${order.map((i,c) => `<div class="col c${c}" id="col${c}"><p class="opt">${Q.o[i]}</p><div class="pool"></div></div>`).join("")}</div>
    <footer><span id="cnt" class="note">0 / ${list().length}</span><button id="nx" hidden>Далі</button></footer></section>`;
  start = Date.now(); clearInterval(timer); timer = setInterval(tick, 100);
}
function tick() {
  const left = Math.max(0, T*1000 - (Date.now() - start));
  $("#fill").style.width = left / T / 10 + "%";
  if (left <= 0) reveal();
}
function reveal() {
  if (phase !== "q") return;
  phase = "r"; clearInterval(timer);
  const ca = order.indexOf(Q.a);
  list().forEach(p => {
    const ok = p.pick === ca;
    p.pts = ok ? 100 + Math.round(100 * Math.max(0, T*1000 - (p.t - start)) / (T*1000)) : 0;
    p.score += p.pts;
  });
  list().sort((a,b) => b.score - a.score).forEach((p,i) => p.c.send({t:"res", ok:p.pts > 0, pts:p.pts, score:p.score, rank:i+1}));
  [0,1,2].forEach(c => $("#col" + c).classList.add(c === ca ? "yes" : "no"));
  $("#fill").style.width = "0";
  const nx = $("#nx"); nx.hidden = false;
  nx.textContent = qi + 1 === QUESTIONS.length ? "Подіум" : "Далі";
  nx.onclick = nextQ;
}
function podium() {
  phase = "end";
  const rk = list().sort((a,b) => b.score - a.score);
  rk.forEach((p,i) => p.c.send({t:"end", rank:i+1, score:p.score}));
  app.innerHTML = `<section class="podium"><h1>Подіум</h1><div class="steps">${
    [1,0,2].map(i => rk[i] ? `<div class="step s${i+1}"><div class="who"><i>${rk[i].av}</i><b>${rk[i].name}</b><em>${rk[i].score}</em></div><div class="blk">${i+1}</div></div>` : "").join("")
  }</div><p class="rest">${rk.slice(3).map((p,i) => `${i+4}. ${p.av} ${p.name} — ${p.score}`).join("<br>")}</p>
  <button onclick="location.reload()">Нова гра</button></section>`;
}
