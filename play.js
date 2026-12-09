const $ = s => document.querySelector(s), app = $("#app");
let conn, me;
const show = h => app.innerHTML = h;
const wait = t => show(`<section class="me"><i>${me.av}</i><h2>${me.name}</h2><p class="note">${t}</p></section>`);

function login(c) {
  show(`<form id="f" class="login"><h1>Овочевий квіз</h1>
    <input id="code" inputmode="numeric" maxlength="4" placeholder="Код гри" value="${c}" autocomplete="off">
    <button>Увійти</button><p id="err" class="note"></p></form>`);
  $("#f").onsubmit = e => { e.preventDefault(); join($("#code").value.trim()); };
}
function join(code) {
  const err = t => { const e = $("#err"); if (e) e.textContent = t; };
  err("Підключаємось…");
  const peer = new Peer();
  const fail = () => err("Гру не знайдено. Перевірте код.");
  peer.on("error", fail);
  peer.on("open", () => {
    conn = peer.connect("ovoch-" + code, {reliable:true});
    const to = setTimeout(fail, 8000);
    conn.on("open", () => { clearTimeout(to); conn.send({t:"join"}); });
    conn.on("data", msg);
    conn.on("close", () => show(`<p class="note msg">Зʼєднання втрачено. Оновіть сторінку.</p>`));
  });
}
function msg(m) {
  if (m.t === "welcome") { me = m; wait("Чекайте на початок гри"); }
  if (m.t === "closed") show(`<p class="note msg">Гра вже розпочалась.</p>`);
  if (m.t === "q") {
    show(`<section class="pl"><p class="num">${m.n} / ${m.total}</p>
      <div class="btns">${m.opts.map((o,i) => `<button class="c${i}" data-i="${i}">${o}</button>`).join("")}</div></section>`);
    const bs = document.querySelectorAll(".btns button");
    bs.forEach(b => b.onclick = () => {
      conn.send({t:"pick", i:+b.dataset.i});
      bs.forEach(x => { x.disabled = true; if (x !== b) x.classList.add("off"); });
    });
  }
  if (m.t === "res") show(`<section class="me"><i>${m.ok ? "✅" : "❌"}</i><h2>${m.ok ? "Правильно" : "Не вірно"}</h2>
    <p class="pts">+${m.pts}</p><p class="note">Усього ${m.score} · місце ${m.rank}</p></section>`);
  if (m.t === "end") show(`<section class="me"><i>${me.av}</i><h2>Гру завершено</h2>
    <p class="pts">${m.rank} місце</p><p class="note">${m.score} балів</p></section>`);
}
