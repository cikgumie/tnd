/* Projek 2: Promo Saji */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const PAGE = "p2";
  const mark = id => TD.progress.mark(PAGE, id);
  const say = (el, cls, msg) => { el.className = "status " + cls; el.innerHTML = msg; };

  /* =========================================================
     2. PINGGAN SIHAT
     ========================================================= */
  const FOODS = [
    ["🥦", "Brokoli", "V"], ["🥕", "Lobak merah", "V"], ["🍅", "Tomato", "V"], ["🥒", "Timun", "V"], ["🍌", "Pisang", "V"], ["🍉", "Tembikai", "V"], ["🥬", "Sawi", "V"],
    ["🍚", "Nasi", "K"], ["🍞", "Roti gandum", "K"], ["🍠", "Ubi keledek", "K"], ["🍜", "Mi", "K"],
    ["🐟", "Ikan bakar", "P"], ["🍗", "Ayam kukus", "P"], ["🥚", "Telur rebus", "P"], ["🫘", "Kekacang", "P"],
    ["🍟", "Kentang goreng", "X", "tinggi lemak & garam"], ["🥤", "Air bergas manis", "X", "tinggi gula"], ["🍩", "Donat bergula", "X", "tinggi gula & lemak"], ["🍘", "Keropok", "X", "tinggi garam"]
  ];
  const NEED = { V: 2, K: 1, P: 1 }, MAX = { V: 4, K: 2, P: 2 };
  let plate, glasses = 0;
  const ZPOS = { V: [8, 18, 38, 64], K: [56, 16, 32, 26], P: [56, 58, 32, 26] };
  function plateInit() {
    plate = { V: 0, K: 0, P: 0 }; $$(".on-plate").forEach(e => e.remove());
    const pool = $("#foodPool"); pool.innerHTML = "";
    TD.shuffle(FOODS).forEach(f => {
      const c = document.createElement("span"); c.className = "chip"; c.textContent = f[0] + " " + f[1]; pool.append(c);
      TD.makeDraggable(c, {
        targets: ".plate-zone", onDrop(el, z) {
          const st = $("#plateStatus");
          if (f[2] === "X") { say(st, "warn", `⚠️ ${f[1]} ${f[3]}. Hadkan pengambilan — pilih alternatif yang lebih sihat!`); TD.beep("bad"); el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); return; }
          if (z.dataset.z !== f[2]) { const nm = { V: "sayur & buah", K: "karbohidrat", P: "protein" }; say(st, "bad", `${f[1]} ialah sumber <b>${nm[f[2]]}</b>. Letakkan di bahagian yang betul.`); TD.beep("bad"); return; }
          if (plate[f[2]] >= MAX[f[2]]) { say(st, "warn", "Bahagian ini sudah penuh. Ingat konsep <b>sederhana</b> — jangan berlebihan!"); TD.beep("bad"); return; }
          plate[f[2]]++; el.remove(); TD.beep("ok");
          const [x, y, w, h] = ZPOS[f[2]], e = document.createElement("div"); e.className = "on-plate"; e.textContent = f[0];
          e.style.left = `calc(${x + Math.random() * w}% - 6px)`; e.style.top = `calc(${y + Math.random() * h}% - 6px)`; $("#plateWrap").append(e);
          plateUpdate();
        }
      });
    });
    plateUpdate();
  }
  function plateUpdate() {
    ["V", "K", "P"].forEach(k => { $("#m" + k).textContent = `${plate[k]}/${NEED[k]}`; $("#b" + k).style.width = Math.min(100, plate[k] / NEED[k] * 100) + "%"; });
    $("#glassTxt").textContent = `${glasses} gelas ${glasses >= 6 ? "✅ (cadangan 6–8 gelas)" : "— cadangan 6–8 gelas sehari"}`;
    const ok = plate.V >= 2 && plate.K >= 1 && plate.P >= 1;
    const st = $("#plateStatus");
    if (ok && glasses >= 6) { say(st, "ok", "🏆 Pinggan seimbang! Separuh sayur & buah, suku karbohidrat, suku protein + air kosong mencukupi."); mark("pinggan"); TD.confetti(50); }
    else if (ok) say(st, "warn", "Pinggan sudah seimbang — sekarang klik gelas untuk minum sekurang-kurangnya 6 gelas air kosong.");
  }
  const gl = $("#glasses");
  for (let i = 0; i < 8; i++) { const b = document.createElement("button"); b.className = "glass"; b.setAttribute("aria-label", `Gelas ${i + 1}`); b.onclick = () => { glasses = i + 1; $$(".glass", gl).forEach((g, j) => g.classList.toggle("full", j <= i)); TD.beep("tick"); plateUpdate(); }; gl.append(b); }
  $("#plateReset").onclick = () => { glasses = 0; $$(".glass").forEach(g => g.classList.remove("full")); plateInit(); say($("#plateStatus"), "", "Seret makanan ke pinggan."); };
  plateInit();

  /* =========================================================
     3. PENCARI BAHAYA DAPUR
     ========================================================= */
  const HZ = {
    lalat: ["Biologi", "Makanan terdedah dihinggapi lalat — bakteria boleh merebak.", "Tutup makanan dan kawal serangga."],
    silang: ["Biologi", "Ayam mentah & salad di atas landas cincang yang sama — pencemaran silang!", "Guna landas cincang berasingan & berkod warna."],
    pencuci: ["Kimia", "Bahan pencuci diletak bersebelahan makanan.", "Simpan bahan kimia jauh daripada makanan."],
    kaca: ["Fizikal", "Serpihan kaca berhampiran makanan.", "Buang serpihan dengan selamat; periksa makanan."],
    rambut: ["Fizikal", "Pengendali tanpa penutup kepala — rambut boleh jatuh ke dalam makanan.", "Pakai penutup kepala & apron yang bersih."],
    tikus: ["Biologi", "Tikus di dapur membawa kuman & penyakit.", "Kawal perosak; pastikan dapur bersih & tertutup."],
    racun: ["Kimia", "Racun serangga disimpan bersama tepung.", "Asingkan bahan kimia daripada bahan makanan."],
    mentah: ["Biologi", "Ikan mentah dibiarkan pada suhu bilik terlalu lama — bakteria membiak.", "Simpan bahan mudah rosak dalam peti sejuk."]
  };
  const hzFound = new Set(), kit = $("#kitchen"), hzPop = $("#hzPop");
  $$(".hz").forEach(g => {
    const open = e => {
      const id = g.dataset.h, st = $("#hzStatus");
      if (id === "ok1") { say(st, "ok", "👍 Singki bersih — amalan sanitasi yang baik."); return; }
      if (hzFound.has(id)) return;
      const r = kit.getBoundingClientRect(); const x = (e && e.clientX ? e.clientX : g.getBoundingClientRect().left) - r.left, y = (e && e.clientY ? e.clientY : g.getBoundingClientRect().top) - r.top;
      hzPop.innerHTML = `<b>⚠️ ${HZ[id][1]}</b><p class="small muted">Jenis pencemaran?</p><div class="row">${["Fizikal", "Kimia", "Biologi"].map(t => `<button class="btn sm soft" data-t="${t}">${t}</button>`).join("")}</div>`;
      hzPop.classList.remove("hide"); const pw = Math.min(300, r.width - 20);
      hzPop.style.left = Math.max(10, Math.min(x, r.width - pw - 10)) + "px"; hzPop.style.top = Math.max(10, y - 20) + "px";
      $$("[data-t]", hzPop).forEach(b => b.onclick = () => {
        if (b.dataset.t !== HZ[id][0]) { b.classList.add("wrong"); TD.beep("bad"); say(st, "bad", "Fikir semula: objek asing = fizikal, bahan kimia = kimia, kuman/bakteria/perosak = biologi."); return; }
        hzFound.add(id); hzPop.classList.add("hide"); TD.beep("ok");
        const b2 = g.getBBox(); const t = document.createElementNS("http://www.w3.org/2000/svg", "g");
        t.innerHTML = `<circle cx="${b2.x + b2.width}" cy="${b2.y}" r="13" fill="#14945a" stroke="#fff" stroke-width="3"/><text x="${b2.x + b2.width}" y="${b2.y + 5}" text-anchor="middle" font-size="14" fill="#fff" font-weight="800">✓</text>`;
        $("#hzTags").append(t); $("#hzN").textContent = hzFound.size;
        say(st, "ok", `✅ Pencemaran <b>${HZ[id][0]}</b>. Tindakan: ${HZ[id][2]}`);
        if (hzFound.size === 8) { say(st, "ok", "🏆 Semua 8 amalan tidak selamat dikenal pasti! Anda pemeriksa keselamatan makanan yang teliti."); mark("keselamatan"); TD.confetti(); }
      });
    };
    g.addEventListener("click", open); g.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
  });

  /* =========================================================
     4. RANCANG MENU
     ========================================================= */
  const NUT = ["Karbohidrat", "Protein", "Lemak", "Vitamin", "Mineral", "Serat", "Air"];
  const DISH = [
    ["🍚", "Nasi putih", "K", 1.00, "K", ""], ["🍞", "Roti gandum", "K", 0.72, "K S", ""], ["🫓", "Capati", "K", 1.20, "K S", ""],
    ["🐟", "Ikan bakar", "P", 3.50, "P L M", ""], ["🍗", "Ayam kukus", "P", 3.00, "P L", ""], ["🥚", "Telur rebus", "P", 0.66, "P L M", ""], ["🟨", "Tauhu", "P", 1.00, "P M", ""],
    ["🥦", "Sayur kukus", "V", 1.20, "V M S", ""], ["🌿", "Ulam-ulaman", "V", 0.80, "V M S", ""], ["🥗", "Salad", "V", 1.50, "V S A", ""],
    ["🍉", "Tembikai", "V", 1.00, "V S A", ""], ["🍌", "Pisang", "V", 0.50, "K V M S", ""],
    ["💧", "Air kosong", "W", 0, "A", ""], ["🥛", "Susu rendah lemak", "W", 1.50, "P L M A", ""],
    ["🍗", "Ayam goreng tepung", "P", 4.00, "P L", "digoreng — tinggi lemak"], ["🍟", "Kentang goreng", "K", 3.00, "K L", "digoreng — tinggi lemak & garam"], ["🥤", "Air sirap", "W", 1.20, "A", "tinggi gula"]
  ];
  const NK = { K: "Karbohidrat", P: "Protein", L: "Lemak", V: "Vitamin", M: "Mineral", S: "Serat", A: "Air" };
  const chosen = new Set();
  $("#menuPick").innerHTML = DISH.map((d, i) => `<button data-i="${i}"><span class="emo">${d[0]}</span>${d[1]}<small>RM${d[3].toFixed(2)}</small></button>`).join("");
  $$("#menuPick button").forEach(b => b.onclick = () => { const i = +b.dataset.i; chosen.has(i) ? chosen.delete(i) : chosen.add(i); b.classList.toggle("on"); menuEval(); });
  $("#budget").oninput = menuEval;
  function menuEval() {
    const items = [...chosen].map(i => DISH[i]);
    const have = new Set(items.flatMap(d => d[4].split(" ").map(k => NK[k])));
    $("#nutBars").innerHTML = NUT.map(n => `<div class="row small" style="gap:8px;margin-bottom:4px"><span style="width:96px">${n}</span><span style="flex:1;height:10px;border-radius:9px;background:${have.has(n) ? "var(--ok)" : "var(--surface-2)"};transition:background .3s"></span><span>${have.has(n) ? "✅" : "—"}</span></div>`).join("");
    const st = $("#menuStatus");
    if (!items.length) return say(st, "", "Pilih sekurang-kurangnya satu hidangan.");
    const cost = items.reduce((s, d) => s + d[3], 0), budget = +$("#budget").value || 0;
    const g = k => items.filter(d => d[2] === k).length, bad = items.filter(d => d[5]);
    const msgs = [];
    if (!g("K")) msgs.push("tambah sumber <b>karbohidrat</b> (¼ pinggan)");
    if (!g("P")) msgs.push("tambah sumber <b>protein</b> (¼ pinggan)");
    if (!g("V")) msgs.push("tambah <b>sayur/buah</b> (½ pinggan)");
    if (g("K") > 2) msgs.push("terlalu banyak karbohidrat");
    const miss = NUT.filter(n => !have.has(n)); if (miss.length) msgs.push("nutrien belum ada: " + miss.join(", "));
    bad.forEach(d => msgs.push(`${d[1]} ${d[5]} — pilih kaedah sihat (kukus/bakar/rebus)`));
    if (cost > budget) msgs.push(`kos RM${cost.toFixed(2)} melebihi bajet RM${budget.toFixed(2)}`);
    if (!msgs.length) { say(st, "ok", `🏆 Menu lengkap & seimbang! Semua 7 nutrien, kaedah masakan sihat, kos RM${cost.toFixed(2)} (dalam bajet).`); mark("menu"); TD.beep("win"); }
    else say(st, "warn", `Kos: <b>RM${cost.toFixed(2)}</b>. Cadangan: ` + msgs.join("; ") + ".");
  }
  menuEval();

  /* =========================================================
     5. PERALATAN
     ========================================================= */
  const EQ = [["🔪 Pisau dapur", "Memotong bahan mentah seperti tomato dan timun"], ["🟩 Landas cincang hijau", "Permukaan khas untuk memotong sayur-sayuran"], ["🍲 Periuk kecil", "Merebus telur"],
    ["🍴 Garpu", "Menghancurkan telur rebus kepada cebisan kecil"], ["🥄 Sudu", "Menggaul inti & menyendukkannya ke atas roti"], ["🥣 Mangkuk", "Mencampurkan telur dengan mayonis, garam & lada sulah"],
    ["🧈 Pisau mentega", "Menyapu mentega pada permukaan roti"], ["🥢 Penyepit", "Mengambil & menyusun salad, timun dan tomato tanpa sentuhan tangan"]];
  let eqOk = 0;
  $("#eqDrops").innerHTML = TD.shuffle(EQ).map(e => `<div class="drop" data-eq="${e[0]}"><div class="small">${e[1]}</div></div>`).join("");
  TD.shuffle(EQ).forEach(e => {
    const c = document.createElement("span"); c.className = "chip"; c.textContent = e[0]; $("#eqPool").append(c);
    TD.makeDraggable(c, { onDrop(el, d) {
      if (!d.dataset.eq) return;
      if (d.dataset.eq === e[0] && !d.querySelector(".chip")) { el.classList.add("placed", "right"); d.prepend(el); eqOk++; TD.beep("ok"); }
      else { el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); }
      const s = $("#eqStatus"); s.textContent = `${eqOk} / 8 dipadankan.`; if (eqOk === 8) { say(s, "ok", "✅ Semua peralatan dipadankan dengan fungsinya!"); mark("peralatan"); TD.confetti(40); }
    } });
  });

  /* =========================================================
     6. KOS
     ========================================================= */
  let fc = [["Roti", 5.00, 14, "keping", 2], ["Telur", 10.00, 30, "biji", 2], ["Salad", 4.00, 10, "helai", 2], ["Timun", 4.00, 1000, "g", 20],
    ["Tomato", 6.00, 1000, "g", 60], ["Mayonis", 10.00, 1000, "g", 30], ["Mentega", 8.50, 250, "g", 5]];
  let fcTouched = false;
  function fcDraw() {
    $("#fcTable tbody").innerHTML = fc.map((r, i) => `<tr><td><input type="text" data-i="${i}" data-c="0" value="${r[0]}"></td><td><input type="number" step="0.01" min="0" data-i="${i}" data-c="1" value="${r[1].toFixed(2)}"></td>
      <td><input type="number" min="1" data-i="${i}" data-c="2" value="${r[2]}"></td><td style="width:80px"><input type="text" data-i="${i}" data-c="3" value="${r[3]}"></td>
      <td class="mono" data-u="${i}"></td><td><input type="number" min="0" data-i="${i}" data-c="4" value="${r[4]}"></td><td class="mono" data-k="${i}"></td></tr>`).join("");
    $$("#fcTable input").forEach(inp => inp.oninput = () => { const i = +inp.dataset.i, c = +inp.dataset.c; fc[i][c] = c === 0 || c === 3 ? inp.value : (+inp.value || 0); fcCalc(); if (!fcTouched) { fcTouched = true; mark("kos"); } });
    fcCalc();
  }
  function fcCalc() {
    const n = Math.max(1, +$("#serv").value || 1); let tot = 0;
    fc.forEach((r, i) => { const u = r[2] ? r[1] / r[2] : 0, k = u * r[4] * n; tot += k; $(`[data-u="${i}"]`).textContent = u.toFixed(3); $(`[data-k="${i}"]`).textContent = k.toFixed(2); });
    $("#fcTotal").textContent = "RM " + tot.toFixed(2);
    say($("#fcVerdict"), tot / n <= 5 ? "ok" : "warn", `Kos seorang: <b>RM${(tot / n).toFixed(2)}</b> • ${n} hidangan: <b>RM${tot.toFixed(2)}</b>. ${tot / n <= 5 ? "Menjimatkan & menepati bajet sarapan. 👍" : "Agak tinggi — pertimbang ubah suai bahan."}`);
  }
  $("#serv").oninput = fcCalc;
  $("#fcAdd").onclick = () => { fc.push(["", 0, 1, "unit", 1]); fcDraw(); };
  $("#fcCsv").onclick = () => {
    const n = Math.max(1, +$("#serv").value || 1);
    const rows = [["Bahan", "Harga runcit (RM)", "Kuantiti pek", "Unit", "Kos seunit (RM)", "Diguna/hidangan", "Kos (RM)"]].concat(fc.map(r => [r[0], r[1].toFixed(2), r[2], r[3], (r[1] / r[2]).toFixed(3), r[4], (r[1] / r[2] * r[4] * n).toFixed(2)]));
    TD.download("kos-menu.csv", "﻿" + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n"), "text/csv;charset=utf-8");
  };
  fcDraw();

  /* =========================================================
     7. SANDWIC TELUR
     ========================================================= */
  TD.SeqSim($("#sandSim"), {
    id: "sandwic", title: "Stesen memasak: sandwic telur", start: "Bahan & peralatan di stesen. Apakah langkah pertama?", done: "Sandwic telur sihat siap dihidang! 🥪",
    steps: [
      { t: "🧼 Basuh tangan, pakai apron & penutup kepala", hint: "Kebersihan diri pengendali makanan diutamakan.", why: "Tangan bersih — amalan sanitasi diri." },
      { t: "🔍 Semak bahan: roti tidak berkulat, telur tidak retak", hint: "Pastikan bahan selamat sebelum digunakan.", why: "Bahan segar & selamat." },
      { t: "🥬 Basuh salad, tomato & timun dengan air mengalir", hint: "Sayur perlu dibersihkan sebelum dipotong.", why: "Sayur bersih." },
      { t: "🥚 Rebus telur selama 8–10 minit", hint: "Telur perlu dimasak dahulu sebelum dikupas.", why: "Telur dimasak sempurna (8–10 minit)." },
      { t: "🥄 Kupas telur dan lenyekkan isinya", hint: "Telur yang telah direbus perlu dikupas.", why: "Telur dilenyek dengan garpu." },
      { t: "🥣 Gaul inti: mayonis, sedikit garam & lada sulah", hint: "Inti perlu disediakan sebelum diletak pada roti.", why: "Inti telur siap — guna sudu bersih & kering." },
      { t: "🧈 Sapu mentega pada roti", hint: "Roti disediakan sebelum inti diletakkan.", why: "Mentega disapu nipis." },
      { t: "🥪 Letak inti & hirisan timun/tomato (guna penyepit)", hint: "Masukkan inti sebelum menutup roti.", why: "Inti & sayur disusun kemas." },
      { t: "🔪 Tutup dengan sekeping roti & potong", hint: "Sandwic ditutup sebelum dipotong.", why: "Sandwic dipotong dua." },
      { t: "🍽️ Hidang secara kreatif", hint: "Hidangan ialah langkah terakhir.", why: "Dihidang dengan menarik!" }
    ],
    art(s) {
      let g = `<svg viewBox="0 0 600 300"><rect y="210" width="600" height="90" fill="#bcaaa4" opacity=".7"/><rect y="204" width="600" height="10" fill="#8d6e63"/>`;
      if (s >= 1) g += `<text x="30" y="60" font-size="34">🧼</text><text x="30" y="90" font-size="11" fill="currentColor">bersih ✓</text>`;
      // periuk
      g += `<rect x="70" y="150" width="110" height="56" rx="8" fill="#90a4ae"/><rect x="60" y="146" width="130" height="10" rx="4" fill="#78909c"/>`;
      if (s === 3 || s === 4) { g += `<circle class="bubble" cx="100" cy="140" r="5" fill="#b3e5fc"/><circle class="bubble" cx="130" cy="140" r="4" fill="#b3e5fc" style="animation-delay:.4s"/><circle class="bubble" cx="155" cy="140" r="5" fill="#b3e5fc" style="animation-delay:.7s"/><path d="M80 140 q-6 -10 0 -20" class="steam" stroke="#cfd8dc" stroke-width="3" fill="none"/>`; }
      if (s === 4) g += `<g transform="translate(205 120)"><circle r="26" fill="#fff" stroke="#e53935" stroke-width="4"/><line x1="0" y1="0" x2="0" y2="-18" stroke="#333" stroke-width="3"/><line class="spin" x1="0" y1="0" x2="14" y2="0" stroke="#e53935" stroke-width="2"/><text y="44" text-anchor="middle" font-size="12" fill="currentColor">8–10 min</text></g>`;
      if (s < 4) g += `<ellipse cx="125" cy="${s === 3 ? 165 : 196}" rx="13" ry="16" fill="#fff8e1" stroke="#d7ccc8"/><ellipse cx="155" cy="${s === 3 ? 168 : 196}" rx="12" ry="15" fill="#fff8e1" stroke="#d7ccc8"/>`;
      // mangkuk inti
      if (s >= 5) g += `<path d="M260 170 h90 q-5 40 -45 40 q-40 0 -45 -40 z" fill="#e3f2fd" stroke="#90caf9"/><ellipse cx="305" cy="172" rx="40" ry="8" fill="${s >= 6 ? "#fff59d" : "#fffde7"}"/>`;
      // sayur
      g += `<g transform="translate(400 170)">${s >= 3 ? `<circle cx="0" cy="20" r="14" fill="#e53935"/><rect x="20" y="10" width="40" height="18" rx="9" fill="#66bb6a"/><path d="M70 30 q20 -30 40 0 z" fill="#9ccc65"/>` : `<circle cx="0" cy="20" r="14" fill="#e53935" opacity=".6"/><rect x="20" y="10" width="40" height="18" rx="9" fill="#66bb6a" opacity=".6"/>`}${s === 3 ? `<text x="30" y="0" font-size="14">💦</text>` : ""}</g>`;
      // roti / sandwic
      const bx = 230, by = 60;
      if (s < 7) g += `<rect x="${bx}" y="${by}" width="80" height="70" rx="12" fill="#ffe0b2" stroke="#d7a86e" stroke-width="4"/><rect x="${bx + 100}" y="${by}" width="80" height="70" rx="12" fill="#ffe0b2" stroke="#d7a86e" stroke-width="4"/>`;
      if (s === 7) g += `<rect x="${bx}" y="${by}" width="80" height="70" rx="12" fill="#fff3c4" stroke="#d7a86e" stroke-width="4"/><rect x="${bx + 100}" y="${by}" width="80" height="70" rx="12" fill="#fff3c4" stroke="#d7a86e" stroke-width="4"/>`;
      if (s === 8) g += `<rect x="${bx}" y="${by}" width="80" height="70" rx="12" fill="#fff59d" stroke="#d7a86e" stroke-width="4"/><circle cx="${bx + 25}" cy="${by + 30}" r="10" fill="#e53935"/><rect x="${bx + 40}" y="${by + 30}" width="30" height="12" rx="6" fill="#66bb6a"/><rect x="${bx + 100}" y="${by}" width="80" height="70" rx="12" fill="#fff3c4" stroke="#d7a86e" stroke-width="4"/>`;
      if (s === 9) g += `<rect x="${bx + 40}" y="${by}" width="90" height="74" rx="12" fill="#ffe0b2" stroke="#d7a86e" stroke-width="4"/><line x1="${bx + 40}" y1="${by + 74}" x2="${bx + 130}" y2="${by}" stroke="#a1887f" stroke-width="3"/>`;
      if (s >= 10) g += `<ellipse cx="300" cy="120" rx="130" ry="40" fill="#fff" stroke="#cfd8dc" stroke-width="3"/><path d="M220 120 l40 -50 l40 50 z" fill="#ffe0b2" stroke="#d7a86e" stroke-width="3"/><path d="M300 120 l40 -50 l40 50 z" fill="#ffe0b2" stroke="#d7a86e" stroke-width="3"/><path d="M226 112 h68 M306 112 h68" stroke="#fff176" stroke-width="5"/><circle cx="210" cy="125" r="9" fill="#e53935"/><circle cx="392" cy="125" r="9" fill="#66bb6a"/><text x="300" y="190" text-anchor="middle" font-size="15" font-weight="800" fill="#14945a">✔ Siap dihidang</text>`;
      return g + `</svg>`;
    }
  });

  /* =========================================================
     8. MEDIA & POSTER
     ========================================================= */
  const MEDIA = [["🎬", "Video"], ["🕶️", "Realiti Maya (VR)"], ["📱", "Realiti Terimbuh (AR)"], ["🎞️", "Animasi 2D/3D"], ["🎙️", "Podcast"], ["🖼️", "Poster digital"], ["🖥️", "Persembahan multimedia"]];
  const MQ = TD.shuffle([
    ["Anda mahu menunjukkan langkah demi langkah cara menyediakan sandwic telur, lengkap dengan suara penerangan.", "Video"],
    ["Pengguna menghalakan telefon ke menu kantin dan model 3D hidangan muncul di atas meja sebenar.", "Realiti Terimbuh (AR)"],
    ["Murid memakai set kepala khas dan 'berjalan' di dalam dapur maya tiga dimensi.", "Realiti Maya (VR)"],
    ["Infografik bergerak tentang kandungan nutrien dengan watak sayur yang bercerita.", "Animasi 2D/3D"],
    ["Siri rancangan audio temu bual bersama pakar pemakanan untuk didengar dalam perjalanan.", "Podcast"],
    ["Mesej ringkas di skrin papan kenyataan kantin yang mudah dilihat sepintas lalu.", "Poster digital"],
    ["Slaid pembentangan katalog menu yang menggabungkan teks, grafik, audio dan video.", "Persembahan multimedia"]
  ]);
  let mi = 0, ms = 0;
  function mediaDraw() {
    const st = $("#mediaStatus"); st.classList.add("hide");
    if (mi >= MQ.length) { $("#mediaQ").innerHTML = `🏁 Skor: <b>${ms}/${MQ.length}</b>`; $("#mediaOpts").innerHTML = `<button class="on" style="grid-column:1/-1">↺ Main lagi</button>`; $("#mediaOpts button").onclick = () => { mi = 0; ms = 0; mediaDraw(); }; if (ms >= 5) mark("promosi"); return; }
    $("#mediaQ").textContent = `(${mi + 1}/${MQ.length}) ${MQ[mi][0]}`;
    $("#mediaOpts").innerHTML = MEDIA.map(m => `<button data-m="${m[1]}"><span class="emo">${m[0]}</span>${m[1]}</button>`).join("");
    $$("#mediaOpts button").forEach(b => b.onclick = () => {
      const ok = b.dataset.m === MQ[mi][1]; if (ok) ms++;
      $$("#mediaOpts button").forEach(x => { x.disabled = true; if (x.dataset.m === MQ[mi][1]) x.classList.add("on"); });
      TD.beep(ok ? "ok" : "bad"); st.classList.remove("hide");
      say(st, ok ? "ok" : "bad", (ok ? "✅ Tepat! " : `❌ Lebih sesuai: <b>${MQ[mi][1]}</b>. `) + `<button class="btn sm" style="margin-left:6px">Seterusnya →</button>`);
      st.querySelector(".btn").onclick = () => { mi++; mediaDraw(); };
    });
  }
  mediaDraw();

  // Studio poster
  const cv = $("#posterCanvas"), ctx = cv.getContext("2d");
  const BGS = [["#1e9e5a", "#a8e063"], ["#ff7e5f", "#feb47b"], ["#2f5bea", "#6dd5ed"], ["#6b3fd6", "#e96bd2"], ["#f7b733", "#fc4a1a"], ["#ffffff", "#e8f5e9"]];
  let bg = 0, icons = [{ e: "🥪", x: 300, y: 380, s: 200 }, { e: "🥚", x: 140, y: 300, s: 80 }, { e: "🍅", x: 470, y: 470, s: 80 }];
  $("#pBg").innerHTML = BGS.map((b, i) => `<button style="background:linear-gradient(135deg,${b[0]},${b[1]})" data-b="${i}" aria-label="Warna ${i + 1}"></button>`).join("");
  $$("#pBg button").forEach(b => b.onclick = () => { bg = +b.dataset.b; drawPoster(); });
  $("#pEmo").innerHTML = ["🥪", "🥗", "🍎", "🥚", "🍅", "🥒", "🥛", "⭐", "💪", "❤️", "🌿", "🍉"].map(e => `<button>${e}</button>`).join("");
  $$("#pEmo button").forEach(b => b.onclick = () => { icons.push({ e: b.textContent, x: 120 + Math.random() * 360, y: 260 + Math.random() * 260, s: 90 }); drawPoster(); });
  $("#pClear").onclick = () => { icons = []; drawPoster(); };
  ["pTitle", "pCap", "pInfo", "pCredit"].forEach(id => $("#" + id).oninput = drawPoster);
  function wrap(text, x, y, maxW, lh) {
    const words = text.split(" "); let line = ""; const lines = [];
    words.forEach(w => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }); lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return lines.length;
  }
  function drawPoster() {
    const [c1, c2] = BGS[bg], light = bg === 5;
    const gr = ctx.createLinearGradient(0, 0, 600, 800); gr.addColorStop(0, c1); gr.addColorStop(1, c2); ctx.fillStyle = gr; ctx.fillRect(0, 0, 600, 800);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.arc(300, 400, 230, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "center"; ctx.fillStyle = light ? "#1b5e20" : "#fff";
    ctx.font = "800 58px 'Plus Jakarta Sans', sans-serif"; wrap($("#pTitle").value, 300, 100, 540, 62);
    ctx.textBaseline = "middle";
    icons.forEach(ic => { ctx.font = `${ic.s}px serif`; ctx.fillText(ic.e, ic.x, ic.y); });
    ctx.textBaseline = "alphabetic";
    ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = light ? "#2e7d32" : "#fff"; wrap($("#pCap").value, 300, 650, 520, 38);
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(0, 700, 600, 60);
    ctx.fillStyle = "#fff"; ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif"; ctx.fillText($("#pInfo").value, 300, 738);
    ctx.font = "500 15px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = light ? "#33691e" : "rgba(255,255,255,.9)"; ctx.fillText($("#pCredit").value, 300, 786);
  }
  // seret ikon pada kanvas
  let dragIc = null, dOff = [0, 0];
  const cpos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 800 / r.height]; };
  cv.addEventListener("pointerdown", e => { const [x, y] = cpos(e); for (let i = icons.length - 1; i >= 0; i--) { const ic = icons[i]; if (Math.abs(x - ic.x) < ic.s / 2 && Math.abs(y - ic.y) < ic.s / 2) { dragIc = ic; dOff = [x - ic.x, y - ic.y]; cv.setPointerCapture(e.pointerId); break; } } });
  cv.addEventListener("pointermove", e => { if (!dragIc) return; const [x, y] = cpos(e); dragIc.x = x - dOff[0]; dragIc.y = y - dOff[1]; drawPoster(); });
  cv.addEventListener("pointerup", () => dragIc = null);
  $$(".eth").forEach(c => c.onchange = () => { $("#pDl").disabled = $$(".eth:checked").length < 5; });
  $("#pDl").onclick = () => { drawPoster(); const a = document.createElement("a"); a.download = "poster-promo-saji.png"; a.href = cv.toDataURL("image/png"); a.click(); mark("promosi"); TD.toast("Poster dimuat turun. Kongsi di pelantar yang sesuai!"); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPoster); drawPoster();

  /* =========================================================
     9. PERANAN AI & MAKLUM BALAS
     ========================================================= */
  const ROLES = [["Menjana cadangan resipi inovatif berdasarkan prompt", "ai"], ["Menganalisis maklumat nutrisi bahan atau hidangan", "ai"], ["Mencipta visual penyajian & draf promosi", "ai"],
    ["Menapis & menilai cadangan AI (realistik, selamat, halal)", "murid"], ["Mengubah suai rasa & bahan mengikut lokaliti", "murid"], ["Melaksanakan uji cuba & memastikan keselamatan makanan", "murid"], ["Bertanggungjawab atas hasil kerja akhir", "murid"]];
  let roleOk = 0, fbOk = 0;
  TD.shuffle(ROLES).forEach(([t, r]) => { const c = document.createElement("span"); c.className = "chip"; c.textContent = t; $("#roleP").append(c);
    TD.makeDraggable(c, { onDrop(el, d) { if (!d.dataset.r) return; if (d.dataset.r === r) { el.classList.add("placed", "right"); d.append(el); roleOk++; TD.beep("ok"); } else { el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); }
      const s = $("#roleS"); s.textContent = `${roleOk} / 7`; if (roleOk === 7) { say(s, "ok", "✅ Tepat! AI ialah alat bantu — murid tetap pembuat keputusan."); fbDone(); } } }); });
  const FB = [["Maklumat yang dipaparkan ringkas dan mudah difahami.", "pos"], ["Poster ini mempunyai susun atur yang kemas dan menarik.", "pos"], ["Gambar sandwic nampak sangat menyelerakan!", "pos"], ["Kapsyen kreatif dan mudah diingat.", "pos"],
    ["Warna poster menarik tetapi teksnya agak kecil.", "imp"], ["Kuantiti bahan tidak dinyatakan dengan jelas.", "imp"], ["Harga hidangan tidak dipaparkan.", "imp"]];
  TD.shuffle(FB).forEach(([t, f]) => { const c = document.createElement("span"); c.className = "chip"; c.textContent = "💬 " + t; $("#fbP").append(c);
    TD.makeDraggable(c, { onDrop(el, d) { if (!d.dataset.f) return; if (d.dataset.f === f) { el.classList.add("placed", "right"); d.append(el); fbOk++; TD.beep("ok"); } else { el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); }
      if (fbOk === 7) { $("#fbSum").innerHTML = `<h4>Rumusan analisis</h4><p class="small"><b>Kekuatan (4):</b> ringkas, kemas, menyelerakan, kapsyen kreatif.</p><p class="small"><b>Penambahbaikan (3):</b> besarkan saiz teks, nyatakan kuantiti bahan, paparkan harga.</p><p class="small"><b>Tindakan:</b> kemas kini poster, kemudian kumpul maklum balas semula.</p>`; fbDone(); } } }); });
  function fbDone() { if (roleOk === 7 && fbOk === 7) { mark("maklumbalas"); TD.confetti(40); } }
  TD.barChart($("#likert"), [{ l: "S.Tidak", v: 1, c: "#d23b3b" }, { l: "Tidak", v: 2, c: "#f2a541" }, { l: "Neutral", v: 5, c: "#9e9e9e" }, { l: "Faham", v: 12, c: "#66bb6a" }, { l: "S.Faham", v: 10, c: "#1e9e5a" }], { label: "Skala Likert" });

  /* =========================================================
     10. KUIZ
     ========================================================= */
  TD.Quiz($("#quizBox"), [
    { q: "Konsep Pinggan Sihat Malaysia 'Suku-Suku Separuh' bermaksud…", o: ["½ sayur & buah, ¼ karbohidrat, ¼ protein", "½ nasi, ¼ sayur, ¼ daging", "½ protein, ½ karbohidrat", "¼ buah, ¾ nasi"], a: 0, e: "Separuh pinggan sayur-sayuran & buah-buahan; suku karbohidrat; suku protein." },
    { q: "Nutrien yang menjadi sumber tenaga utama badan ialah…", o: ["Karbohidrat", "Vitamin", "Mineral", "Serat"], a: 0, e: "Contoh: nasi, roti, mi, ubi, bijirin." },
    { q: "Berapakah gelas air kosong yang disarankan sehari?", o: ["6 hingga 8 gelas", "1 hingga 2 gelas", "12 hingga 15 gelas", "Tidak perlu"], a: 0, e: "Malaysian Dietary Guidelines 2020 menyarankan 6–8 gelas air kosong sehari." },
    { q: "Rambut di dalam makanan ialah contoh pencemaran…", o: ["Fizikal", "Kimia", "Biologi", "Silang"], a: 0, e: "Objek asing seperti rambut, kaca, kuku dan plastik ialah pencemaran fizikal." },
    { q: "Memotong ayam mentah dan salad di atas landas cincang yang sama boleh menyebabkan…", o: ["Pencemaran silang", "Makanan lebih berkhasiat", "Pencemaran fizikal", "Makanan cepat masak"], a: 0, e: "Bakteria berpindah daripada ayam mentah ke sayur yang dimakan mentah." },
    { q: "Landas cincang berwarna HIJAU digunakan untuk…", o: ["Sayur-sayuran", "Roti", "Daging mentah", "Ikan"], a: 0, e: "Buku teks: hijau untuk sayur, putih untuk roti sandwic." },
    { q: "Harga sebuku roti RM5.00 untuk 14 keping. Kos 2 keping roti ialah lebih kurang…", o: ["RM0.72", "RM2.50", "RM0.36", "RM5.00"], a: 0, e: "5.00 ÷ 14 = 0.357 seunit; × 2 ≈ RM0.72." },
    { q: "Media yang paling sesuai untuk memaparkan model makanan 3D dalam persekitaran sebenar melalui skrin telefon ialah…", o: ["Realiti Terimbuh (AR)", "Podcast", "Poster digital", "Realiti Maya (VR)"], a: 0, e: "AR memaparkan objek maya di atas persekitaran sebenar; VR mencipta persekitaran maya sepenuhnya." },
    { q: "Amalan BERETIKA semasa menghasilkan poster promosi ialah…", o: ["Menyatakan sumber gambar dan muzik", "Menyalin gambar daripada internet tanpa izin", "Membuat dakwaan kesihatan palsu", "Memaparkan wajah orang tanpa izin"], a: 0, e: "Hormati hak cipta, nyatakan sumber, maklumat tepat dan hormati privasi." },
    { q: "Peranan MURID semasa menggunakan AI untuk mencipta menu baharu ialah…", o: ["Menapis dan menilai cadangan AI supaya realistik, selamat dan halal", "Menerima semua cadangan AI tanpa semakan", "Membiarkan AI memasak", "Memasukkan nombor kad pengenalan ke dalam AI"], a: 0, e: "AI hanya memberi idea asas; murid membuat penilaian akhir." },
    { q: "Kaedah mengumpul maklum balas yang menjangkau ramai responden, jimat kos dan mesra alam ialah…", o: ["Borang soal selidik dalam talian", "Surat bertulis tangan", "Menunggu responden datang", "Tidak mengumpul maklum balas"], a: 0, e: "Maklum balas dalam talian mudah dikumpul dan dianalisis dengan hamparan elektronik." },
    { q: "Langkah pertama menganalisis maklum balas ialah…", o: ["Mengumpul semua maklum balas yang diterima", "Terus mengubah poster", "Memadam komen negatif", "Mencetak semua komen"], a: 0, e: "Kumpul → kategorikan (positif/penambahbaikan) → nilai ikut keperluan → buat penambahbaikan." }
  ], { page: PAGE, id: "p2quiz", sec: "kuiz" });
})();
