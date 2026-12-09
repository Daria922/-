// Персонажі: [тіло SVG, x обличчя, y обличчя, масштаб, низ тіла, пів-ширина]. Порядок як у NOUNS.
const L = "#3fa24f";
const AV = [
['<ellipse cx="50" cy="55" rx="34" ry="28" fill="#c9955f"/><circle cx="30" cy="42" r="2.5" fill="#a87440"/><circle cx="70" cy="70" r="3" fill="#a87440"/><circle cx="64" cy="38" r="2" fill="#a87440"/>',50,56,1,80,34],
['<path d="M38 28C62 24 74 50 64 82C60 94 46 94 44 80C40 62 30 44 38 28Z" fill="#e5392f"/><path d="M38 28C34 18 42 12 50 14C46 18 44 22 44 28Z" fill="'+L+'"/>',55,60,.8,90,22],
['<circle cx="50" cy="56" r="34" fill="#ee4b3b"/><path d="M50 24L40 14L48 20L50 10L54 20L62 14L56 24Z" fill="'+L+'"/>',50,58,1,88,34],
['<path d="M24 40C24 30 76 30 76 40C76 55 56 95 50 98C44 95 24 55 24 40Z" fill="#f4872e"/><path d="M50 32C40 18 36 10 40 6C46 12 48 20 50 32C52 20 56 10 62 8C62 16 56 24 50 32Z" fill="'+L+'"/>',50,48,.9,95,26],
['<path d="M30 38C30 24 70 24 70 38C74 62 68 92 50 92C32 92 26 62 30 38Z" fill="#6d3f9b"/><path d="M32 34C36 22 64 22 68 34C60 30 40 30 32 34ZM48 24L50 10L54 24Z" fill="'+L+'"/>',50,62,1,90,28],
['<path d="M40 70L38 94L62 94L60 70Z" fill="#a7d17a"/><g fill="#2e9d57"><circle cx="32" cy="48" r="18"/><circle cx="68" cy="48" r="18"/><circle cx="50" cy="34" r="20"/><circle cx="50" cy="56" r="20"/></g>',50,52,.95,92,38],
['<ellipse cx="50" cy="55" rx="36" ry="28" fill="#f7d93a"/><path d="M12 55L18 50L18 60ZM88 55L82 50L82 60Z" fill="#f7d93a"/><path d="M52 28C60 14 72 14 76 18C70 28 60 30 52 28Z" fill="'+L+'"/>',50,56,1,83,36],
['<path d="M50 90C20 70 16 44 26 36C36 28 44 34 50 38C56 34 64 28 74 36C84 44 80 70 50 90Z" fill="#e63a50"/><path d="M50 38L36 28L46 32L50 20L54 32L64 28Z" fill="'+L+'"/><g fill="#ffd1d6"><circle cx="34" cy="44" r="1.6"/><circle cx="66" cy="44" r="1.6"/><circle cx="40" cy="74" r="1.6"/><circle cx="60" cy="74" r="1.6"/></g>',50,56,1,88,34],
['<path d="M34 20C28 50 34 82 50 90C66 82 72 50 66 20Z" fill="#f9dc4a"/><rect x="42" y="12" width="16" height="12" rx="3" fill="#8a6a2f"/>',50,56,.9,88,18],
['<ellipse cx="50" cy="22" rx="6" ry="16" fill="'+L+'"/><ellipse cx="38" cy="26" rx="5" ry="14" transform="rotate(-30 38 26)" fill="#35904a"/><ellipse cx="62" cy="26" rx="5" ry="14" transform="rotate(30 62 26)" fill="#35904a"/><ellipse cx="50" cy="62" rx="26" ry="30" fill="#f2b632"/><path d="M30 48L70 84M24 62L62 92M70 46L32 84M76 62L42 92" stroke="#d98f1e" stroke-width="2" opacity=".5"/>',50,62,1,90,26],
['<circle cx="50" cy="56" r="34" fill="#8a6a3f"/><circle cx="50" cy="56" r="29" fill="#8fd14f"/><circle cx="50" cy="56" r="22" fill="#eaf7c4"/>',50,56,1,88,34],
['<path d="M50 36C50 20 58 10 70 8" stroke="#5d8c3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66 10C72 4 84 6 86 12C78 16 70 14 66 10Z" fill="'+L+'"/><circle cx="50" cy="62" r="28" fill="#c2203c"/>',50,62,1,88,28],
['<path d="M50 26C50 16 56 10 62 10" stroke="#5d8c3a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#7b4fb3"><circle cx="38" cy="36" r="14"/><circle cx="62" cy="36" r="14"/><circle cx="28" cy="52" r="14"/><circle cx="50" cy="52" r="14"/><circle cx="72" cy="52" r="14"/><circle cx="38" cy="68" r="14"/><circle cx="62" cy="68" r="14"/><circle cx="50" cy="82" r="13"/></g>',50,54,.85,92,38],
['<path d="M12 40A38 38 0 0 0 88 40Z" fill="#2e9d57"/><path d="M18 40A32 32 0 0 0 82 40Z" fill="#ff5f6d"/><g fill="#2a2a3a"><ellipse cx="30" cy="48" rx="2" ry="3"/><ellipse cx="70" cy="48" rx="2" ry="3"/><ellipse cx="50" cy="68" rx="2" ry="3"/></g>',50,50,.85,78,38],
['<path d="M50 10C70 10 76 40 80 62C84 84 66 94 50 94C34 94 16 84 20 62C24 40 30 10 50 10Z" fill="#3f7d3a"/><path d="M50 18C64 18 69 42 72 62C76 80 62 88 50 88C38 88 24 80 28 62C31 42 36 18 50 18Z" fill="#c8e08a"/><circle cx="50" cy="72" r="12" fill="#8a5a33"/>',50,50,.85,92,30],
['<path d="M50 90C30 80 22 60 24 44C34 60 44 70 50 90ZM50 90C70 80 78 60 76 44C66 60 56 70 50 90Z" fill="'+L+'"/><ellipse cx="50" cy="50" rx="22" ry="38" fill="#f8d548"/>',50,42,.9,88,22],
['<path d="M50 10C54 24 82 34 82 62C82 84 66 92 50 92C34 92 18 84 18 62C18 34 46 24 50 10Z" fill="#c78bd0"/><path d="M50 20C40 40 36 70 44 90M50 20C60 40 64 70 56 90" stroke="#a869b4" stroke-width="2" fill="none"/>',50,64,1,90,32],
['<circle cx="50" cy="56" r="33" fill="#ffa97a"/><circle cx="72" cy="48" r="10" fill="#ff8a63" opacity=".5"/><path d="M52 26C58 12 72 10 78 16C72 26 62 28 52 26Z" fill="'+L+'"/>',50,58,1,88,33],
['<path d="M50 12C60 12 62 28 66 40C84 52 86 90 50 92C14 90 16 52 34 40C38 28 40 12 50 12Z" fill="#b5d34a"/>',50,66,1,90,30],
['<path d="M50 30C50 20 54 14 58 10" stroke="#6b4a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M56 18C62 8 76 8 80 14C72 22 62 22 56 18Z" fill="'+L+'"/><path d="M50 30C34 18 12 32 16 60C20 84 38 94 50 88C62 94 80 84 84 60C88 32 66 18 50 30Z" fill="#e2403f"/>',50,62,1,88,34],
['<path d="M36 56V80Q36 92 50 92Q64 92 64 80V56Z" fill="#f5e6c8"/><path d="M10 58C10 22 90 22 90 58Z" fill="#e0453a"/><g fill="#fff"><circle cx="30" cy="46" r="6"/><circle cx="52" cy="36" r="7"/><circle cx="72" cy="47" r="5"/></g>',50,74,.7,90,14]
];
const SH = ['<svg viewBox="0 0 24 24"><path d="M12 3l10 18H2z"/></svg>','<svg viewBox="0 0 24 24"><path d="M12 2l10 10-10 10L2 12z"/></svg>','<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>'];
const INK = "#1b1f3a", ST = `stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"`;
const EYES = [
  `<g fill="${INK}"><circle cx="-11" cy="-3" r="4.2"/><circle cx="11" cy="-3" r="4.2"/></g><g fill="#fff"><circle cx="-12.3" cy="-4.5" r="1.4"/><circle cx="9.7" cy="-4.5" r="1.4"/></g>`,
  `<g fill="#fff"><circle cx="-11" cy="-3" r="6"/><circle cx="11" cy="-3" r="6"/></g><g fill="${INK}"><circle cx="-10" cy="-2" r="3"/><circle cx="12" cy="-2" r="3"/></g>`,
  `<path d="M-16 -2Q-11 -9 -6 -2M6 -2Q11 -9 16 -2" ${ST}/>`,
  `<g fill="${INK}"><circle cx="-11" cy="-3" r="4.2"/></g><path d="M6 -3Q11 -8 16 -3" ${ST}/>`,
  `<g fill="${INK}"><ellipse cx="-11" cy="-3" rx="3.6" ry="5"/><ellipse cx="11" cy="-3" rx="3.6" ry="5"/></g>`
];
const MOUTH = [
  `<path d="M-7 9Q0 16 7 9" ${ST}/>`,
  `<path d="M-8 8Q0 24 8 8Z" fill="${INK}"/>`,
  `<ellipse cy="12" rx="4" ry="5" fill="${INK}"/>`,
  `<path d="M-6 11Q2 14 8 7" ${ST}/>`,
  `<path d="M-8 8Q0 20 8 8Z" fill="${INK}"/><ellipse cy="14" rx="3.5" ry="3" fill="#ff6b81"/>`
];
function avatar(i, look, mood) {
  const [body, fx, fy, fs, b, w] = AV[i];
  const e = mood === "happy" ? 2 : mood === "sad" ? 1 : look.e;
  const m = mood === "happy" ? MOUTH[1] : mood === "sad" ? `<path d="M-7 15Q0 8 7 15" ${ST}/>` : MOUTH[look.m];
  const a = fy + 4;
  return `<svg viewBox="0 0 100 112" class="av" style="--d:${-look.e * .9}s">
  <path d="M${50-w} ${a}q-9 2-10 12M${50+w} ${a}q9 2 10 12M42 ${b-6}v12M58 ${b-6}v12" stroke="#ffe3c2" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="#fff"><ellipse cx="40" cy="${b+7}" rx="7" ry="3.2"/><ellipse cx="60" cy="${b+7}" rx="7" ry="3.2"/></g>${body}
  <g transform="translate(${fx} ${fy}) scale(${fs})"><g class="bl">${EYES[e]}</g>${m}<ellipse cx="-20" cy="6" rx="4.5" ry="3" fill="#ff7a90" opacity=".55"/><ellipse cx="20" cy="6" rx="4.5" ry="3" fill="#ff7a90" opacity=".55"/></g></svg>`;
}
