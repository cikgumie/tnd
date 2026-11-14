/* Projek 3: Adiwira Digital */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const PAGE = "p3";
  const mark = id => TD.progress.mark(PAGE, id);
  const say = (el, cls, msg) => { el.className = "status " + cls; el.innerHTML = msg; };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- pembantu isihan seret & lepas ---------- */
  function sorter(items, poolSel, attr, stSel, total, onDone) {
    let ok = 0;
    TD.shuffle(items).forEach(([t, k]) => {
      const c = document.createElement("span"); c.className = "chip"; c.textContent = t; $(poolSel).append(c);
      TD.makeDraggable(c, { onDrop(el, d) {
        if (!d.dataset[attr]) return;
        if (d.dataset[attr] === k) { el.classList.add("placed", "right"); d.append(el); ok++; TD.beep("ok"); }
        else { el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); }
        const s = $(stSel); s.className = "status" + (ok === total ? " ok" : ""); s.textContent = ok === total ? "✅ Semua betul!" : `${ok} / ${total}`;
        if (ok === total) { TD.confetti(40); onDone && onDone(); }
      } });
    });
  }

  /* 1. MDA */
  sorter([["Pergerakan watak", "M"], ["Sistem mata", "M"], ["Bilangan nyawa", "M"], ["Musuh mengejar watak", "D"], ["Tahap menjadi semakin sukar", "D"], ["Pemain berlumba dengan masa", "D"],
    ["Pemain berasa seronok", "A"], ["Pemain berasa teruja", "A"], ["Pemain berasa tercabar", "A"]], "#mdaPool", "m", "#mdaSt", 9, () => mark("konsep"));

  /* 2. Jenis permainan */
  const TYPES = [["Strategi", "Merancang strategi & membuat keputusan untuk capai matlamat"], ["Perlumbaan", "Bersaing untuk menamatkan saingan di tempat pertama"], ["Sukan", "Meniru aktiviti sukan sebenar secara digital"],
    ["Simulasi", "Meniru situasi atau pekerjaan sebenar dalam kehidupan"], ["Main peranan", "Mengawal watak untuk menyelesaikan misi"], ["Aksi", "Menguji kepantasan, refleks & kawalan watak"], ["Puzzle", "Menguji pemikiran melalui teka-teki"]];
  $("#typeDrops").innerHTML = TD.shuffle(TYPES).map(t => `<div class="drop" data-ty="${t[0]}"><div class="small">${t[1]}</div></div>`).join("");
  sorter(TYPES.map(t => ["🎮 " + t[0], t[0]]), "#typePool", "ty", "#typeSt", 7, () => mark("jenis"));

  /* 3. Etika & amalan sihat */
  sorter([["Pilih permainan ikut peringkat umur", "etika"], ["Bahasa & komunikasi yang baik", "etika"], ["Jaga privasi data peribadi", "etika"], ["Tidak menipu", "etika"], ["Semangat kesukanan", "etika"],
    ["Postur badan yang betul", "sihat"], ["Minum air secukupnya", "sihat"], ["Tidur yang mencukupi", "sihat"], ["Rehat berkala & regangan", "sihat"], ["Hadkan masa skrin", "sihat"]], "#ethPool", "e", "#ethSt", 10, () => mark("etika"));
  function health() {
    const h = +$("#hrs").value; $("#hrsV").textContent = h;
    const miss = $$(".hb").filter(c => !c.checked).length;
    const v = Math.max(5, Math.min(100, 100 - Math.max(0, h - 2) * 12 - miss * 10));
    const bar = $("#hpBar"); bar.style.width = v + "%"; bar.style.background = v >= 70 ? "var(--ok)" : v >= 40 ? "var(--warn)" : "var(--bad)";
    $("#hpTxt").innerHTML = `Meter kesihatan: <b>${v}%</b> — ` + (v >= 70 ? "Seimbang! Teruskan tabiat baik. 😊" : v >= 40 ? "Berhati-hati: mata letih & badan lesu. 😐" : "Bahaya: risiko sakit belakang, mata kering & kurang tidur. 😵");
  }
  $("#hrs").oninput = health; $$(".hb").forEach(c => c.onchange = health); health();

  /* 4. IPO */
  let hx = 10, coins = 0, jumping = false;
  const hero = $("#heroSp"), coin = $("#coin");
  function ipo(i, p, o) {
    ["I", "P", "O"].forEach((k, n) => { const b = $("#b" + k); b.classList.remove("lit"); setTimeout(() => { b.classList.add("lit"); $("#t" + k).textContent = [i, p, o][n]; }, n * 260); });
  }
  function move(d) {
    if (d === "jump") { if (jumping) return; jumping = true; hero.style.bottom = "70px"; setTimeout(() => { hero.style.bottom = "14px"; jumping = false; }, 380);
      ipo("Pemain menekan kekunci Space", "Sistem mengubah kedudukan y watak ke atas, kemudian turun semula", "Watak melompat di skrin"); TD.beep("tick"); return; }
    hx = Math.max(2, Math.min(86, hx + d * 8)); hero.style.left = hx + "%";
    ipo(`Pemain menekan anak panah ${d > 0 ? "kanan" : "kiri"}`, `Sistem menukar kedudukan x watak sebanyak ${d > 0 ? "+" : "−"}10`, `Watak bergerak ke ${d > 0 ? "kanan" : "kiri"} pada skrin`);
    const cx = parseFloat(coin.style.left);
    if (Math.abs(cx - hx) < 7) {
      coins++; $("#miniSc").textContent = "Markah: " + coins; TD.beep("ok");
      setTimeout(() => ipo("Watak menyentuh syiling", "Sistem mengesan sentuhan, menambah markah +1 & menghapuskan syiling", "Markah bertambah & syiling hilang dari skrin"), 900);
      coin.style.left = (hx > 50 ? 8 + Math.random() * 30 : 55 + Math.random() * 30) + "%";
      if (coins >= 3) mark("ipo");
    }
  }
  $$("[data-mv]").forEach(b => b.onclick = () => move(b.dataset.mv === "jump" ? "jump" : +b.dataset.mv));
  const inView = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };

  /* 5. GDD */
  const flow = TD.makeSortable($("#flowList")); flow.shuffle();
  $("#flowChk").onclick = () => { const n = flow.check(["a", "b", "c", "d", "e", "f"]); say($("#flowSt"), n === 6 ? "ok" : "warn", n === 6 ? "✅ Aliran permainan teratur: Menu utama → Mula → Tahap 1 → Tahap 2 → Tamat → Main semula." : `${n}/6 betul. Fikirkan urutan pemain dari awal hingga akhir.`); TD.beep(n === 6 ? "ok" : "bad"); };
  function gddHTML() {
    const f = $("#gddForm").elements, v = n => esc(f[n].value);
    const flowTxt = $$("#flowList li").map(li => [...li.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join("").trim()).join(" → ");
    return `<h2 style="text-align:center">DOKUMEN REKA BENTUK PERMAINAN<br>${v("nama").toUpperCase()}</h2><p><b>Kumpulan:</b> ${v("kump") || "…"}</p>
      <h3>1. Konsep</h3><table><tr><td><b>Tema</b></td><td>${v("tema")}</td></tr><tr><td><b>Jenis</b></td><td>${v("jenis")}</td></tr><tr><td><b>Objektif</b></td><td>${v("objektif")}</td></tr><tr><td><b>Sasaran pengguna</b></td><td>${v("sasaran")}</td></tr><tr><td><b>Jalan cerita</b></td><td>${v("cerita")}</td></tr></table>
      <h3>2. Reka bentuk watak</h3><p>${v("watak")}. Kebolehan: ${v("kebolehan")}.</p><h3>3. Aliran permainan</h3><p>${esc(flowTxt)}</p>
      <h3>4. Mekanik permainan</h3><table><tr><td><b>Peraturan</b></td><td>${v("peraturan")}</td></tr><tr><td><b>Tindakan pemain</b></td><td>${v("tindakan")}</td></tr><tr><td><b>Ganjaran</b></td><td>${v("ganjaran")}</td></tr><tr><td><b>Halangan</b></td><td>${v("halangan")}</td></tr></table>
      <h3>5. Gaya permainan</h3><p>Kawalan: ${v("kawalan")}. Tahap kesukaran: ${v("sukar")}.</p><h3>6. Antara muka pengguna</h3><p>${v("ui")}</p><h3>7. Pengalaman pengguna</h3><p>${v("ux")}</p>
      <h3>8. Enjin permainan</h3><p>${v("enjin")}</p><h3>9. Manual pengguna</h3><p>(Lampiran)</p>`;
  }
  const docWrap = b => `<html><head><meta charset="utf-8"><style>body{font-family:Arial;font-size:11pt}td{border:1px solid #999;padding:4px;vertical-align:top}table{border-collapse:collapse;width:100%}h3{color:#4c2a9e}</style></head><body>${b}</body></html>`;
  $("#gddDoc").onclick = () => { TD.download("dokumen-reka-bentuk-permainan.doc", "﻿" + docWrap(gddHTML()), "application/msword"); mark("gdd"); };
  $("#gddPrint").onclick = () => { const w = window.open("", "_blank"); if (!w) return TD.toast("Benarkan tetingkap timbul."); w.document.write(docWrap(gddHTML())); w.document.close(); setTimeout(() => w.print(), 300); mark("gdd"); };

  /* =========================================================
     6. ALGORITMA — penjejak pseudokod + carta alir
     ========================================================= */
  const KW = /(TAMAT SELAGI|TAMAT JIKA|JIKA TIDAK JIKA|JIKA TIDAK|MULA|TAMAT|PAPAR|MASUKKAN|JIKA|SELAGI|SETKAN|TAMBAH|ULANG|UNTUK|kepada)/g;
  const hl = l => esc(l).replace(/(&quot;.*?&quot;)/g, '<span class="st">$1</span>').replace(KW, '<span class="kw">$1</span>');
  function flowSVG(F) {
    let s = `<svg viewBox="0 0 ${F.w} ${F.h}"><defs><marker id="ar${F.id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
    F.edges.forEach(e => { s += `<polyline points="${e.p.map(p => p.join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#ar${F.id})" opacity=".8"/>`;
      if (e.l) { const [x, y] = e.p[0]; s += `<text x="${x + (e.dx || 6)}" y="${y + (e.dy || -6)}" font-size="12" font-weight="700" fill="currentColor">${e.l}</text>`; } });
    F.nodes.forEach(n => {
      const { x, y, w = 220, h = 40 } = n; let shape;
      if (n.t === "term") shape = `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>`;
      else if (n.t === "proc") shape = `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>`;
      else if (n.t === "io") shape = `<polygon points="${x - w / 2 + 14},${y - h / 2} ${x + w / 2},${y - h / 2} ${x + w / 2 - 14},${y + h / 2} ${x - w / 2},${y + h / 2}" fill="#fce7f3" stroke="#db2777" stroke-width="2"/>`;
      else shape = `<polygon points="${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2} ${x - w / 2},${y}" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>`;
      const lines = n.s.split("\n");
      s += `<g class="node" data-n="${n.id}">${shape}${lines.map((l, i) => `<text x="${x}" y="${y + 4 + (i - (lines.length - 1) / 2) * 14}" text-anchor="middle" font-size="${n.fs || 12}" fill="#1b2333" font-weight="600">${esc(l)}</text>`).join("")}</g>`;
    });
    return s + "</svg>";
  }
  const ALGO = {
    seq: {
      title: "Penyelamat Istana", desc: "Pemain mesti melakukan tindakan mengikut urutan yang ditetapkan untuk menyelamatkan puteri.",
      code: ["MULA", "Mengambil pedang", "Membuka pintu istana", "Menewaskan naga yang menjaga puteri", "Menyelamatkan puteri", 'PAPAR "Tahniah, Misi Berjaya!"', "TAMAT"],
      flow: { id: "s", w: 320, h: 480, nodes: [
        { id: 0, t: "term", x: 160, y: 30, w: 140, s: "MULA" }, { id: 1, t: "proc", x: 160, y: 95, s: "Mengambil pedang" }, { id: 2, t: "proc", x: 160, y: 160, s: "Membuka pintu istana" },
        { id: 3, t: "proc", x: 160, y: 225, s: "Menewaskan naga" }, { id: 4, t: "proc", x: 160, y: 290, s: "Menyelamatkan puteri" }, { id: 5, t: "io", x: 160, y: 360, w: 260, h: 44, s: 'PAPAR "Tahniah,\nMisi Berjaya!"' },
        { id: 6, t: "term", x: 160, y: 440, w: 140, s: "TAMAT" }],
        edges: [[50, 75], [115, 140], [180, 205], [245, 270], [310, 338], [382, 420]].map(([a, b]) => ({ p: [[160, a], [160, b]] })) },
      trace() {
        const icons = ["", "🗡️", "🚪", "🐉", "👸", "", ""];
        let got = "";
        return this.code.map((_, i) => { if (icons[i]) got += icons[i]; return { line: i, node: i, vars: { inventori: got || "—" }, out: i === 5 ? "Tahniah, Misi Berjaya!" : null }; });
      }
    },
    loop: {
      title: "Syiling Emas", desc: "Pemain perlu mengumpul 5 syiling emas untuk membuka peti harta karun. Proses berulang sehingga syarat dipenuhi.",
      code: ["MULA", "SETKAN bilangan_syiling kepada 0", "SELAGI bilangan_syiling < 5", "    Kumpul syiling emas", "    TAMBAH 1 kepada bilangan_syiling", "TAMAT SELAGI", 'PAPAR "Peti harta karun berjaya dibuka."', "TAMAT"],
      flow: { id: "l", w: 470, h: 450, nodes: [
        { id: 0, t: "term", x: 160, y: 30, w: 140, s: "MULA" }, { id: 1, t: "proc", x: 160, y: 95, w: 240, s: "SET bilangan_syiling = 0" },
        { id: 2, t: "dec", x: 160, y: 190, w: 210, h: 80, s: "bilangan_syiling\n< 5 ?" }, { id: 3, t: "proc", x: 370, y: 190, w: 160, s: "Kumpul syiling emas" },
        { id: 4, t: "proc", x: 370, y: 270, w: 160, h: 46, s: "bilangan_syiling =\nbilangan_syiling + 1", fs: 11 },
        { id: 5, t: "io", x: 160, y: 330, w: 260, h: 46, s: 'PAPAR "Peti harta karun\nberjaya dibuka."' }, { id: 6, t: "term", x: 160, y: 415, w: 140, s: "TAMAT" }],
        edges: [{ p: [[160, 50], [160, 75]] }, { p: [[160, 115], [160, 148]] }, { p: [[265, 190], [288, 190]], l: "Ya", dy: -8 }, { p: [[370, 210], [370, 245]] },
          { p: [[450, 270], [460, 270], [460, 132], [160, 132]] }, { p: [[160, 230], [160, 305]], l: "Tidak", dx: 8, dy: 22 }, { p: [[160, 353], [160, 393]] }] },
      trace() {
        const t = [{ line: 0, node: 0, vars: { bilangan_syiling: "—" } }, { line: 1, node: 1, vars: { bilangan_syiling: 0 } }];
        for (let c = 0; c < 5; c++) {
          t.push({ line: 2, node: 2, vars: { bilangan_syiling: c, "syarat": `${c} < 5 → Ya` } });
          t.push({ line: 3, node: 3, vars: { bilangan_syiling: c, syiling: "🪙".repeat(c + 1) } });
          t.push({ line: 4, node: 4, vars: { bilangan_syiling: c + 1, syiling: "🪙".repeat(c + 1) } });
          t.push({ line: 5, node: 2, vars: { bilangan_syiling: c + 1, syiling: "🪙".repeat(c + 1) } });
        }
        t.push({ line: 2, node: 2, vars: { bilangan_syiling: 5, syarat: "5 < 5 → Tidak", syiling: "🪙🪙🪙🪙🪙" } });
        t.push({ line: 6, node: 5, vars: { bilangan_syiling: 5, peti: "🎁 dibuka" }, out: "Peti harta karun berjaya dibuka." });
        t.push({ line: 7, node: 6, vars: { bilangan_syiling: 5 } });
        return t;
      }
    },
    sel: {
      title: "Pulau Misteri", desc: "Pemain memilih satu daripada tiga laluan. Sistem menyemak pilihan dan memberikan hasil berbeza.", input: true,
      code: ["MULA", 'PAPAR "Pilih laluan:"', 'PAPAR "1. Gua Misteri"', 'PAPAR "2. Hutan Tebal"', 'PAPAR "3. Paya Beracun"', "MASUKKAN pilihan", "JIKA pilihan = 1",
        '    PAPAR "Tahniah! Anda menemui jalan keluar."', "JIKA TIDAK JIKA pilihan = 2", '    PAPAR "Anda tersesat di dalam hutan."', "JIKA TIDAK JIKA pilihan = 3",
        '    PAPAR "Anda terperangkap di dalam paya."', "JIKA TIDAK", '    PAPAR "Pilihan tidak sah. Masukkan 1, 2 atau 3 sahaja."', "TAMAT JIKA", "TAMAT"],
      flow: { id: "p", w: 520, h: 620, nodes: [
        { id: 0, t: "term", x: 150, y: 28, w: 140, s: "MULA" }, { id: 1, t: "io", x: 150, y: 95, w: 260, h: 50, s: 'PAPAR "Pilih laluan:"\n1. Gua  2. Hutan  3. Paya', fs: 11 },
        { id: 2, t: "io", x: 150, y: 170, w: 200, s: "MASUKKAN pilihan" },
        { id: 3, t: "dec", x: 150, y: 250, w: 170, h: 66, s: "pilihan = 1?" }, { id: 4, t: "dec", x: 150, y: 345, w: 170, h: 66, s: "pilihan = 2?" }, { id: 5, t: "dec", x: 150, y: 440, w: 170, h: 66, s: "pilihan = 3?" },
        { id: 6, t: "io", x: 385, y: 250, w: 200, h: 44, s: '"Tahniah! Anda menemui\njalan keluar."', fs: 11 }, { id: 7, t: "io", x: 385, y: 345, w: 200, h: 44, s: '"Anda tersesat di\ndalam hutan."', fs: 11 },
        { id: 8, t: "io", x: 385, y: 440, w: 200, h: 44, s: '"Anda terperangkap\ndi dalam paya."', fs: 11 }, { id: 9, t: "io", x: 150, y: 530, w: 230, h: 44, s: '"Pilihan tidak sah.\nMasukkan 1, 2 atau 3."', fs: 11 },
        { id: 10, t: "term", x: 385, y: 590, w: 140, s: "TAMAT" }],
        edges: [{ p: [[150, 48], [150, 70]] }, { p: [[150, 120], [150, 150]] }, { p: [[150, 190], [150, 217]] },
          { p: [[235, 250], [285, 250]], l: "Ya" }, { p: [[150, 283], [150, 312]], l: "Tidak", dx: 6, dy: 20 }, { p: [[235, 345], [285, 345]], l: "Ya" }, { p: [[150, 378], [150, 407]], l: "Tidak", dx: 6, dy: 20 },
          { p: [[235, 440], [285, 440]], l: "Ya" }, { p: [[150, 473], [150, 508]], l: "Tidak", dx: 6, dy: 22 },
          { p: [[485, 250], [505, 250], [505, 590], [455, 590]] }, { p: [[485, 345], [505, 345]] }, { p: [[485, 440], [505, 440]] }, { p: [[265, 530], [385, 530], [385, 570]] }] },
      trace(k) {
        const t = [{ line: 0, node: 0 }, { line: 1, node: 1, out: "Pilih laluan:" }, { line: 2, node: 1, out: "1. Gua Misteri" }, { line: 3, node: 1, out: "2. Hutan Tebal" }, { line: 4, node: 1, out: "3. Paya Beracun" },
          { line: 5, node: 2, vars: { pilihan: k }, out: "> " + k }, { line: 6, node: 3, vars: { pilihan: k, syarat: `${k} = 1 → ${k == 1 ? "Ya" : "Tidak"}` } }];
        const end = [{ line: 14, node: 10, vars: { pilihan: k } }, { line: 15, node: 10, vars: { pilihan: k } }];
        if (k == 1) return t.concat([{ line: 7, node: 6, vars: { pilihan: k }, out: "Tahniah! Anda menemui jalan keluar." }], end);
        t.push({ line: 8, node: 4, vars: { pilihan: k, syarat: `${k} = 2 → ${k == 2 ? "Ya" : "Tidak"}` } });
        if (k == 2) return t.concat([{ line: 9, node: 7, vars: { pilihan: k }, out: "Anda tersesat di dalam hutan." }], end);
        t.push({ line: 10, node: 5, vars: { pilihan: k, syarat: `${k} = 3 → ${k == 3 ? "Ya" : "Tidak"}` } });
        if (k == 3) return t.concat([{ line: 11, node: 8, vars: { pilihan: k }, out: "Anda terperangkap di dalam paya." }], end);
        return t.concat([{ line: 12, node: 5, vars: { pilihan: k } }, { line: 13, node: 9, vars: { pilihan: k }, out: "Pilihan tidak sah. Masukkan 1, 2 atau 3 sahaja." }], end);
      }
    }
  };
  const algoDone = new Set();
  $$("[data-algo]").forEach(panel => {
    const A = ALGO[panel.dataset.algo];
    panel.innerHTML = `<div class="card flat mb"><b>${A.title}:</b> ${A.desc}</div>
      <div class="row mb">${A.input ? `<label style="margin:0">Pilihan pemain:</label><select data-in style="width:auto"><option value="1">1 — Gua Misteri</option><option value="2">2 — Hutan Tebal</option><option value="3">3 — Paya Beracun</option><option value="7">7 — (tidak sah)</option></select>` : ""}
      <button class="btn" data-step>Langkah ▶</button><button class="btn soft" data-auto>⏯ Auto</button><button class="btn gray" data-reset>↺ Semula</button></div>
      <div class="algo-grid"><div><b>Pseudokod</b><div class="code mt" data-code>${A.code.map((l, i) => `<span class="ln"><i>${i + 1}</i>${hl(l)}</span>`).join("")}</div>
        <b class="mt" style="display:block">Pemboleh ubah</b><div class="vars mt" data-vars><span class="var">—</span></div>
        <b class="mt" style="display:block">Output skrin</b><div class="console mt" data-out></div></div>
      <div><b>Carta alir</b><div class="flow mt card flat" style="padding:8px">${flowSVG(A.flow)}</div></div></div>`;
    let trace = [], i = -1, timer = null;
    const lines = $$(".ln", panel), nodes = $$(".node", panel), out = $("[data-out]", panel), varsEl = $("[data-vars]", panel);
    function reset() { clearInterval(timer); timer = null; $("[data-auto]", panel).textContent = "⏯ Auto"; trace = A.trace(A.input ? $("[data-in]", panel).value : null); i = -1; lines.forEach(l => l.classList.remove("cur")); nodes.forEach(n => n.classList.remove("cur")); out.textContent = ""; varsEl.innerHTML = '<span class="var">—</span>'; $("[data-step]", panel).disabled = false; }
    function step() {
      if (i >= trace.length - 1) return;
      i++; const s = trace[i];
      lines.forEach((l, k) => l.classList.toggle("cur", k === s.line)); nodes.forEach(n => n.classList.toggle("cur", +n.dataset.n === s.node));
      lines[s.line].scrollIntoView({ block: "nearest", inline: "nearest" });
      if (s.vars) varsEl.innerHTML = Object.entries(s.vars).map(([k, v]) => `<span class="var changed">${esc(k)} = <b>${esc(v)}</b></span>`).join("");
      if (s.out) { out.textContent += s.out + "\n"; TD.beep("tick"); }
      if (i === trace.length - 1) { $("[data-step]", panel).disabled = true; clearInterval(timer); timer = null; $("[data-auto]", panel).textContent = "⏯ Auto";
        algoDone.add(panel.dataset.algo); if (algoDone.size === 3) { mark("algoritma"); TD.confetti(40); } else TD.toast(`Algoritma selesai! (${algoDone.size}/3 struktur kawalan dicuba)`); }
    }
    $("[data-step]", panel).onclick = step; $("[data-reset]", panel).onclick = reset;
    $("[data-auto]", panel).onclick = e => { if (timer) { clearInterval(timer); timer = null; e.target.textContent = "⏯ Auto"; return; } if (i >= trace.length - 1) reset(); timer = setInterval(step, 700); e.target.textContent = "⏸ Henti"; };
    if (A.input) $("[data-in]", panel).onchange = reset;
    reset();
  });
  // Simbol carta alir
  const SYM = [["MULA / TAMAT", '<rect x="10" y="20" width="120" height="40" rx="20" fill="#dcfce7" stroke="#16a34a" stroke-width="3"/>'], ["PROSES", '<rect x="10" y="20" width="120" height="40" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>'],
    ["INPUT / OUTPUT", '<polygon points="28,20 130,20 112,60 10,60" fill="#fce7f3" stroke="#db2777" stroke-width="3"/>'], ["KEPUTUSAN", '<polygon points="70,8 130,40 70,72 10,40" fill="#fef3c7" stroke="#d97706" stroke-width="3"/>'],
    ["ALIRAN", '<line x1="15" y1="40" x2="115" y2="40" stroke="currentColor" stroke-width="4"/><polygon points="115,30 132,40 115,50" fill="currentColor"/>'], ["PENYAMBUNG", '<circle cx="70" cy="40" r="22" fill="#ede9fe" stroke="#7c3aed" stroke-width="3"/>']];
  $("#symDrops").innerHTML = TD.shuffle(SYM).map(s => `<div class="drop center" data-sy="${s[0]}"><svg viewBox="0 0 140 80" style="width:140px">${s[1]}</svg></div>`).join("");
  sorter(SYM.map(s => [s[0], s[0]]), "#symPool", "sy", "#symSt", 6);

  /* 7. UI */
  const UIEL = [["🏆 Skor 1250", "atas"], ["❤️❤️❤️ Nyawa", "atas"], ["⏸ Jeda", "atas"], ["📋 ARAHAN: Kutip bintang & elak meteor!", "arahan"], ["◀ ▶ Kawalan pergerakan", "kawalan"]];
  let uiOk = 0;
  TD.shuffle(UIEL).forEach(([t, k]) => {
    const c = document.createElement("span"); c.className = "chip"; c.textContent = t; $("#uiPool").append(c);
    TD.makeDraggable(c, { targets: ".ui-slot", onDrop(el, d) {
      const slotKind = { skor: "atas", nyawa: "atas", jeda: "atas", arahan: "arahan", kawalan: "kawalan" }[d.dataset.u];
      if (slotKind === k && !d.querySelector(".chip")) { el.classList.add("placed"); d.textContent = ""; d.append(el); uiOk++; TD.beep("ok"); }
      else { TD.beep("bad"); say($("#uiSt"), "bad", k === "atas" ? "Maklumat status (skor, nyawa, jeda) biasanya di bahagian atas supaya tidak menghalang permainan." : k === "arahan" ? "Arahan dipaparkan di tengah semasa permulaan supaya mudah dibaca." : "Kawalan diletak di bawah — dekat dengan ibu jari pemain."); return; }
      const s = $("#uiSt"); s.className = "status" + (uiOk === 5 ? " ok" : ""); s.textContent = uiOk === 5 ? "✅ Susun atur jelas & konsisten — UI yang baik menyokong UX yang menyeronokkan!" : `${uiOk} / 5`;
      if (uiOk === 5) { mark("uiux"); TD.confetti(40); }
    } });
  });

  /* =========================================================
     8. KOD BLOK
     ========================================================= */
  const LV = [
    { s: [0, 4], g: [5, 4], rocks: [], max: 1, goal: "Guna 1 blok sahaja (petua: ulang)" },
    { s: [0, 4], g: [4, 1], rocks: [[1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [1, 3], [2, 3]], max: 2, goal: "Guna ≤ 2 blok" },
    { s: [0, 0], g: [4, 4], rocks: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 0], [3, 1], [4, 2], [5, 3], [3, 0], [4, 1], [5, 2]], max: 1, goal: "Guna 1 blok (ulang dengan 2 arahan)" }
  ];
  const DIR = { R: [1, 0, "➡️ kanan"], L: [-1, 0, "⬅️ kiri"], U: [0, -1, "⬆️ atas"], D: [0, 1, "⬇️ bawah"] };
  let lv = 0, prog = [], sortP, running = false;
  function board(pos, trail) {
    const L = LV[lv], b = $("#board"); b.style.gridTemplateColumns = "repeat(6, 1fr)"; let h = "";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
      const rock = L.rocks.some(r => r[0] === x && r[1] === y), here = pos[0] === x && pos[1] === y, goal = L.g[0] === x && L.g[1] === y, tr = trail && trail.some(t => t[0] === x && t[1] === y);
      h += `<div class="${rock ? "rock" : tr ? "trail" : ""}">${here ? "🐒" : goal ? "🍌" : rock ? "🪨" : ""}</div>`;
    }
    b.innerHTML = h;
  }
  function optsDir(sel, blank) { return (blank ? `<option value="">—</option>` : "") + Object.entries(DIR).map(([k, d]) => `<option value="${k}" ${sel === k ? "selected" : ""}>${d[2]}</option>`).join(""); }
  function drawProg() {
    const ul = $("#progList");
    ul.innerHTML = prog.map((p, i) => `<li data-k="${i}"><span class="h">⠿</span>${p.c === "LOOP"
      ? `<span class="blk control">🔁 ulang <select data-f="n" data-i="${i}">${[2, 3, 4, 5, 6].map(n => `<option ${p.n == n ? "selected" : ""}>${n}</option>`).join("")}</select> kali: <select data-f="a" data-i="${i}">${optsDir(p.a)}</select><select data-f="b" data-i="${i}">${optsDir(p.b, true)}</select></span>`
      : `<span class="blk motion">${DIR[p.c][2]}</span>`}<button class="icon-btn" style="width:28px;height:28px;margin-left:6px" data-del="${i}" aria-label="Buang blok">✕</button></li>`).join("") || `<li style="cursor:default;color:var(--muted)">Klik blok di palet untuk menambah…</li>`;
    $$("select", ul).forEach(s => { s.onpointerdown = e => e.stopPropagation(); s.onchange = () => { prog[+s.dataset.i][s.dataset.f] = s.dataset.f === "n" ? +s.value : s.value; }; });
    $$("[data-del]", ul).forEach(b => { b.onpointerdown = e => e.stopPropagation(); b.onclick = () => { prog.splice(+b.dataset.del, 1); drawProg(); }; });
    sortP = prog.length ? TD.makeSortable(ul) : null;
  }
  $$("#palette .blk").forEach(b => b.onclick = () => { if (running) return; prog.push(b.dataset.c === "LOOP" ? { c: "LOOP", n: 3, a: "R", b: "" } : { c: b.dataset.c }); drawProg(); TD.beep("tick"); });
  $("#clrBtn").onclick = () => { if (running) return; prog = []; drawProg(); board(LV[lv].s); };
  function loadLv() { const L = LV[lv]; $("#lvN").textContent = lv + 1; $("#lvGoal").textContent = "🎯 " + L.goal; prog = []; drawProg(); board(L.s); $("#nxtLv").disabled = true; say($("#kodSt"), "", "Bina atur cara anda."); }
  $("#nxtLv").onclick = () => { if (lv < 2) { lv++; loadLv(); } };
  $("#runBtn").onclick = () => {
    if (running || !prog.length) return;
    const order = sortP ? sortP.order().map(Number) : []; const P = order.map(i => prog[i]); prog = P; drawProg();
    const moves = []; P.forEach((p, bi) => { if (p.c === "LOOP") { for (let k = 0; k < p.n; k++) { moves.push([p.a, bi]); if (p.b) moves.push([p.b, bi]); } } else moves.push([p.c, bi]); });
    const L = LV[lv]; let pos = L.s.slice(); const trail = [pos.slice()]; let m = 0; running = true;
    const lis = $$("#progList li");
    const tick = () => {
      lis.forEach(li => li.classList.remove("run"));
      if (m >= moves.length) { running = false; return finish(pos); }
      const [d, bi] = moves[m++]; lis[bi] && lis[bi].classList.add("run");
      const np = [pos[0] + DIR[d][0], pos[1] + DIR[d][1]];
      if (np[0] < 0 || np[0] > 5 || np[1] < 0 || np[1] > 4) { running = false; board(pos, trail); say($("#kodSt"), "bad", "💥 Monyet keluar dari kawasan permainan! Ini <b>ralat logik</b> — semak arah atau bilangan ulangan."); TD.beep("bad"); return; }
      if (L.rocks.some(r => r[0] === np[0] && r[1] === np[1])) { running = false; board(pos, trail); say($("#kodSt"), "bad", "🪨 Monyet terlanggar batu! Nyahpepijat atur cara anda — ubah urutan blok."); TD.beep("bad"); return; }
      pos = np; trail.push(pos.slice()); board(pos, trail); TD.beep("tick"); setTimeout(tick, 380);
    };
    board(pos, trail); setTimeout(tick, 300);
    function finish(p) {
      if (p[0] === L.g[0] && p[1] === L.g[1]) {
        const eff = P.length <= L.max;
        say($("#kodSt"), "ok", `🍌 Berjaya! ${P.length} blok, ${moves.length} langkah. ${eff ? "Atur cara cekap! ⭐⭐⭐" : `Boleh lebih ringkas — cuba guna ≤ ${L.max} blok dengan <b>ulang</b>.`}`);
        TD.beep("win"); if (lv < 2) $("#nxtLv").disabled = false; else { mark("kod"); TD.confetti(); }
      } else say($("#kodSt"), "warn", "Atur cara tamat tetapi monyet belum sampai ke pisang. Tambah atau ubah blok.");
    }
  };
  loadLv();

  /* =========================================================
     9. PEMBURU PEPIJAT
     ========================================================= */
  const BUGS = [
    { d: "Python: papar mesej jika skor sama dengan 5.", c: ["skor = 3", "if skor == 5", '    print("Menang!")', "else:", '    print("Cuba lagi")'], b: [1], t: "sintaks", fix: "Tambah titik bertindih: <code>if skor == 5:</code>" },
    { d: "Python: kira jawapan pembahagian.", c: ["nombor = 10", "jawapan = nombor / 0", "print(jawapan)"], b: [1], t: "masa", fix: "Pembahagian dengan sifar menghentikan atur cara. Guna nombor bukan sifar: <code>nombor / 2</code>" },
    { d: "Scratch: nyawa sepatutnya BERKURANG apabila pisang jatuh ke tanah.", c: ["apabila pisang menyentuh tanah:", "    ubah NYAWA sebanyak 1", "    pergi ke kedudukan rawak"], b: [1], t: "logik", fix: "Atur cara berjalan tetapi nyawa bertambah. Betulkan: <code>ubah NYAWA sebanyak -1</code>" },
    { d: "Python: papar ucapan selamat datang.", c: ['nama = "Adiwira"', 'print("Selamat datang, " + nama'], b: [1], t: "sintaks", fix: "Kurungan penutup tertinggal: <code>print(\"Selamat datang, \" + nama)</code>" },
    { d: "Python: pemain menang apabila MENCAPAI 20 mata (skor = 20 pun menang).", c: ["skor = 20", "if skor > 20:", '    print("Anda menang!")'], b: [1], t: "logik", fix: "Dengan <code>&gt;</code>, skor 20 tidak menang. Guna <code>if skor &gt;= 20:</code>" },
    { d: "Python: papar ikon nyawa yang ke-6.", c: ['senarai_nyawa = ["❤", "❤", "❤"]', "print(senarai_nyawa[5])"], b: [1], t: "masa", fix: "Senarai hanya ada 3 item (indeks 0–2). Mengakses data yang tiada menghentikan atur cara." },
    { d: "Python: kumpul 5 syiling, kemudian buka peti. (Peti tidak pernah dibuka!)", c: ["syiling = 0", "while syiling < 5:", "    kumpul_syiling()", 'print("Peti dibuka!")'], b: [1, 2], t: "logik", fix: "Gelung tidak pernah tamat kerana <code>syiling</code> tidak bertambah. Tambah <code>syiling = syiling + 1</code> dalam gelung." }
  ];
  let bi = 0, bs = 0, bLine = null, bType = null, bDone = false;
  function bugDraw() {
    const B = BUGS[bi]; bLine = null; bType = null; bDone = false;
    $("#bugN").textContent = bi + 1; $("#bugS").textContent = bs; $("#bugDesc").innerHTML = "🎯 " + B.d; $("#bugSt").classList.add("hide");
    $$(".bug-type .btn").forEach(b => b.classList.remove("on"));
    $("#bugCode").innerHTML = B.c.map((l, i) => `<span class="ln" data-l="${i}" style="cursor:pointer"><i>${i + 1}</i>${esc(l)}</span>`).join("");
    $$("#bugCode .ln").forEach(l => l.onclick = () => { if (bDone) return; bLine = +l.dataset.l; $$("#bugCode .ln").forEach(x => x.classList.toggle("cur", x === l)); bugCheck(); });
  }
  $$(".bug-type .btn").forEach(b => b.onclick = () => { if (bDone) return; bType = b.dataset.t; $$(".bug-type .btn").forEach(x => x.classList.toggle("on", x === b)); bugCheck(); });
  function bugCheck() {
    if (bLine === null || !bType) return;
    const B = BUGS[bi], okL = B.b.includes(bLine), okT = bType === B.t; bDone = true;
    if (okL && okT) bs++;
    $$("#bugCode .ln").forEach((x, i) => { x.classList.remove("cur"); if (B.b.includes(i)) x.classList.add("bad"); });
    const nm = { sintaks: "ralat sintaks", logik: "ralat logik", masa: "ralat masa larian" };
    const s = $("#bugSt"); s.classList.remove("hide");
    say(s, okL && okT ? "ok" : "bad", `${okL && okT ? "✅ Tepat!" : `❌ ${!okL ? "Baris pepijat ditanda merah." : ""} Jenis: <b>${nm[B.t]}</b>.`} 🔧 ${B.fix} <button class="btn sm" style="margin-left:6px">${bi < BUGS.length - 1 ? "Kes seterusnya →" : "Lihat skor"}</button>`);
    TD.beep(okL && okT ? "ok" : "bad"); $("#bugS").textContent = bs;
    s.querySelector(".btn").onclick = () => {
      if (bi < BUGS.length - 1) { bi++; bugDraw(); }
      else { say(s, bs >= 5 ? "ok" : "warn", `🏁 Skor pemburu pepijat: <b>${bs}/${BUGS.length}</b>. ${bs >= 5 ? "Hebat — anda pakar nyahpepijat! 🐞" : "Cuba lagi untuk skor lebih tinggi."} <button class="btn sm" style="margin-left:6px">Main semula</button>`);
        if (bs >= 5) { mark("ralat"); TD.confetti(); } s.querySelector(".btn").onclick = () => { bi = 0; bs = 0; bugDraw(); }; }
    };
  }
  bugDraw();

  /* =========================================================
     10. PERMAINAN TANGKAP PISANG
     ========================================================= */
  const cv = $("#game"), g = cv.getContext("2d"), W = 640, H = 480;
  let G = null, keys = {}, holdDir = 0, pointerX = null, raf = null, playMs = 0, lastT = 0, reminded = false;
  function newGame() { return { mx: W / 2, skor: 0, nyawa: 3, level: 1, ban: spawn(), rock: null, state: "play", pop: [] }; }
  function spawn() { return { x: 40 + Math.random() * (W - 80), y: -20 }; }
  function drawBg() {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#7dd3fc"); sky.addColorStop(.6, "#bbf7d0"); sky.addColorStop(1, "#4ade80"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.font = "64px serif"; g.textAlign = "center"; g.textBaseline = "middle"; ["🌴", "🌳", "🌴", "🌳"].forEach((t, i) => g.fillText(t, 60 + i * 175, 330 - (i % 2) * 20));
    g.fillStyle = "#15803d"; g.fillRect(0, H - 40, W, 40);
  }
  function hud() {
    g.fillStyle = "rgba(15,23,42,.65)"; g.fillRect(0, 0, W, 46);
    g.fillStyle = "#fff"; g.font = "700 20px 'Plus Jakarta Sans', sans-serif"; g.textAlign = "left"; g.fillText(`SKOR ${G.skor}`, 14, 24);
    g.textAlign = "center"; g.fillText("❤️".repeat(G.nyawa) + "🤍".repeat(Math.max(0, 3 - G.nyawa)), W / 2 - 40, 24); g.fillText(`LEVEL ${G.level}`, W / 2 + 120, 24);
    g.textAlign = "right"; g.fillText("⏸", W - 16, 24);
  }
  function overlay(title, sub, btn) {
    g.fillStyle = "rgba(15,23,42,.72)"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.textAlign = "center";
    g.font = "800 40px 'Plus Jakarta Sans', sans-serif"; g.fillText(title, W / 2, H / 2 - 30);
    g.font = "500 18px 'Plus Jakarta Sans', sans-serif"; (sub || "").split("\n").forEach((l, i) => g.fillText(l, W / 2, H / 2 + 14 + i * 24));
    if (btn) { g.font = "700 18px 'Plus Jakarta Sans', sans-serif"; g.fillStyle = "#facc15"; g.fillText(btn, W / 2, H / 2 + 90); }
  }
  function render() {
    drawBg(); if (!G) { overlay("🍌 Tangkap Pisang", "Tangkap pisang, elak batu.\nKumpul 20 mata untuk menang!", "Tekan 🏳️ Mula"); return; }
    g.font = "44px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🍌", G.ban.x, G.ban.y);
    if (G.rock) g.fillText("🪨", G.rock.x, G.rock.y);
    g.font = "64px serif"; g.fillText("🐒", G.mx, H - 74);
    G.pop.forEach(p => { g.globalAlpha = Math.max(0, p.t / 30); g.font = "700 22px sans-serif"; g.fillStyle = p.c; g.fillText(p.s, p.x, p.y - (30 - p.t)); g.globalAlpha = 1; });
    hud();
    if (G.state === "pause") overlay("⏸ Jeda", "Tekan ⏸ atau P untuk sambung.");
    if (G.state === "rest") overlay("⏰ Masa rehat!", "Anda telah bermain 2 minit.\nRegangkan badan, minum air & rehatkan mata. 💧🧘", "Klik untuk sambung");
    if (G.state === "over") overlay("Permainan tamat", `SKOR: ${G.skor} • LEVEL: ${G.level}\nNYAWA = 0 → hentikan semua`, "Tekan 🏳️ Mula untuk main semula");
    if (G.state === "win") overlay("🏆 Anda menang!", `SKOR ${G.skor} — syarat menang dicapai.`, "Tekan 🏳️ Mula untuk main semula");
  }
  function update(dt) {
    if (!G || G.state !== "play") return;
    playMs += dt; if (!reminded && playMs > 120000) { reminded = true; G.state = "rest"; return; }
    let dir = holdDir || (keys.ArrowLeft || keys.a ? -1 : 0) + (keys.ArrowRight || keys.d ? 1 : 0);
    if (!dir && pointerX !== null && Math.abs(pointerX - G.mx) > 8) dir = pointerX > G.mx ? 1 : -1;
    G.mx = Math.max(30, Math.min(W - 30, G.mx + dir * 7 * dt / 16.7));
    const sp = (2.4 + G.level * 0.9) * dt / 16.7;
    G.ban.y += sp;
    if (Math.abs(G.ban.x - G.mx) < 44 && G.ban.y > H - 110 && G.ban.y < H - 40) { G.skor++; G.pop.push({ x: G.ban.x, y: G.ban.y, s: "+1", c: "#16a34a", t: 30 }); G.ban = spawn(); TD.beep("ok");
      G.level = Math.floor(G.skor / 5) + 1; if (G.skor >= 20) { G.state = "win"; TD.beep("win"); TD.confetti(); mark("main"); } }
    else if (G.ban.y > H - 30) { G.nyawa--; G.pop.push({ x: G.ban.x, y: H - 60, s: "−1 ❤️", c: "#dc2626", t: 30 }); G.ban = spawn(); TD.beep("bad"); }
    if (G.level >= 2 && !G.rock && Math.random() < 0.012) G.rock = spawn();
    if (G.rock) { G.rock.y += sp * 1.1;
      if (Math.abs(G.rock.x - G.mx) < 40 && G.rock.y > H - 110 && G.rock.y < H - 40) { G.nyawa--; G.pop.push({ x: G.mx, y: H - 120, s: "Aduh! −1", c: "#dc2626", t: 30 }); G.rock = null; TD.beep("bad"); }
      else if (G.rock.y > H) G.rock = null; }
    G.pop.forEach(p => p.t--); G.pop = G.pop.filter(p => p.t > 0);
    if (G.nyawa <= 0 && G.state === "play") { G.state = "over"; mark("main"); }
  }
  function loop(t) { const dt = Math.min(50, t - (lastT || t)); lastT = t; update(dt); render(); raf = requestAnimationFrame(loop); }
  $("#gStart").onclick = () => { G = newGame(); cv.focus && cv.focus(); };
  const togglePause = () => { if (!G) return; if (G.state === "play") G.state = "pause"; else if (G.state === "pause" || G.state === "rest") G.state = "play"; };
  $("#gPause").onclick = togglePause;
  const hold = (el, d) => { el.addEventListener("pointerdown", e => { e.preventDefault(); holdDir = d; }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, () => holdDir = 0)); };
  hold($("#gL"), -1); hold($("#gR"), 1);
  cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); pointerX = (e.clientX - r.left) * W / r.width; });
  cv.addEventListener("pointerleave", () => pointerX = null);
  cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    if (G && G.state === "rest") { G.state = "play"; return; } if (x > W - 50 && y < 46) togglePause(); else pointerX = x; });
  document.addEventListener("keydown", e => {
    const gameVis = inView(cv), miniVis = inView($("#mini"));
    if (gameVis && G && ["ArrowLeft", "ArrowRight", "a", "d"].includes(e.key)) { keys[e.key] = true; e.preventDefault(); }
    if (gameVis && (e.key === "p" || e.key === "P")) togglePause();
    if (!gameVis && miniVis && !e.target.closest("input,textarea,select")) {
      if (e.key === "ArrowLeft") { move(-1); e.preventDefault(); } if (e.key === "ArrowRight") { move(1); e.preventDefault(); } if (e.key === " ") { move("jump"); e.preventDefault(); }
    }
  });
  document.addEventListener("keyup", e => { keys[e.key] = false; });
  requestAnimationFrame(loop);
  $("#gamePseudo").innerHTML = ["MULA", "SET SKOR = 0, NYAWA = 3, LEVEL = 1", "SELAGI NYAWA > 0", "    Gerakkan pisang ke bawah (laju ikut LEVEL)", "    JIKA pisang menyentuh monyet", "        TAMBAH 1 kepada SKOR", "        Letak pisang di atas secara rawak",
    "    JIKA TIDAK JIKA pisang menyentuh tanah", "        TOLAK 1 daripada NYAWA", "    TAMAT JIKA", "    SET LEVEL = SKOR ÷ 5 + 1", "    JIKA SKOR >= 20", '        PAPAR "Anda menang!"', "TAMAT SELAGI", 'PAPAR "Permainan tamat"', "TAMAT"].map((l, i) => `<span class="ln"><i>${i + 1}</i>${hl(l)}</span>`).join("");

  /* =========================================================
     11. MANUAL & MAKLUM BALAS
     ========================================================= */
  function manHTML() {
    const f = $("#manForm").elements, v = n => esc(f[n].value);
    return `<h2 style="text-align:center;margin-top:0">MANUAL PENGGUNA<br>${v("nama").toUpperCase()}</h2>
      <h4>1. Tujuan permainan</h4><p>${v("tujuan")}</p><h4>2. Keperluan sistem</h4><p>${v("sistem")}</p><h4>3. Cara memasang / mengakses</h4><p>${v("akses")}</p>
      <h4>4. Arahan kawalan</h4><p>${v("kawal")}</p><h4>5. Peraturan</h4><p>✔ Syarat menang: ${v("menang")}<br>✖ Syarat kalah: ${v("kalah")}</p>
      <h4>6. Panduan ikon</h4><p>${v("ikon")}</p><h4>7. Penyelesaian masalah</h4><p>${v("masalah")}</p><h4>8. Maklumat pembangun</h4><p>${v("pembangun")}</p>`;
  }
  const manDraw = () => $("#manPrev").innerHTML = manHTML();
  $("#manForm").addEventListener("input", manDraw); manDraw();
  $("#manDoc").onclick = () => { TD.download("manual-pengguna.doc", "﻿" + docWrap(manHTML()), "application/msword"); mark("lancar"); };
  const FQ = ["Saya amat berpuas hati & seronok bermain", "Kawalan & navigasi menu mudah difahami", "Permainan berjalan lancar tanpa tersekat", "Grafik, UI & animasi menarik"];
  $("#fbForm").innerHTML = FQ.map((q, i) => `<div class="field"><label>${i + 1}. ${q}</label><div class="opt-group">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="q${i}" value="${n}">${n}</label>`).join("")}</div></div>`).join("") + `<p class="small muted">1 = Sangat tidak setuju … 5 = Sangat setuju</p>`;
  const RESP = [];
  function fbDraw() {
    $("#fbN").textContent = RESP.length + " respons";
    if (!RESP.length) return;
    const avg = FQ.map((_, i) => RESP.reduce((s, r) => s + r.a[i], 0) / RESP.length);
    TD.barChart($("#fbChart"), avg.map((v, i) => ({ l: ["Puas hati", "Kawalan", "Lancar", "Grafik"][i], v: Math.round(v * 10) / 10, c: v >= 4 ? "#16a34a" : v >= 3 ? "#f59e0b" : "#dc2626" })), { label: "Purata maklum balas" });
    const hi = avg.indexOf(Math.max(...avg)), lo = avg.indexOf(Math.min(...avg)), rec = Math.round(RESP.filter(r => r.r === "Ya").length / RESP.length * 100);
    $("#fbConc").innerHTML = `<p><b>Kekuatan:</b> ${FQ[hi]} (${avg[hi].toFixed(1)}/5).</p><p><b>Kelemahan:</b> ${FQ[lo]} (${avg[lo].toFixed(1)}/5).</p><p><b>Mengesyorkan:</b> ${rec}% responden.</p><p><b>Cadangan penambahbaikan:</b> fokus pada aspek "${FQ[lo].toLowerCase()}", kemudian uji semula.</p>`;
    if (RESP.length >= 5) mark("lancar");
  }
  $("#fbAdd").onclick = () => {
    const a = FQ.map((_, i) => +(($(`[name=q${i}]:checked`) || {}).value || 0)); const r = ($("[name=rec]:checked") || {}).value;
    if (a.includes(0) || !r) return TD.toast("Sila jawab semua soalan.");
    RESP.push({ a, r }); $$("#fbForm input, #fbRec input").forEach(x => x.checked = false); TD.toast("Terima kasih! Respons direkod."); fbDraw();
  };
  $("#fbSample").onclick = () => { const bias = [4.3, 3.9, 3.1, 4.5];
    for (let k = 0; k < 20; k++) RESP.push({ a: bias.map(b => Math.max(1, Math.min(5, Math.round(b + (Math.random() - .5) * 2)))), r: Math.random() < .75 ? "Ya" : Math.random() < .5 ? "Mungkin" : "Tidak" });
    fbDraw(); };

  /* =========================================================
     12. KUIZ
     ========================================================= */
  TD.Quiz($("#quizBox"), [
    { q: "Dalam Model MDA, 'pemain berasa teruja dan tercabar' ialah contoh…", o: ["Estetika", "Mekanik", "Dinamik", "Enjin"], a: 0, e: "Estetika = pengalaman & perasaan pemain." },
    { q: "Pemain menekan anak panah kanan dan watak bergerak ke kanan. 'Watak bergerak ke kanan pada skrin' ialah…", o: ["Output", "Input", "Proses", "Algoritma"], a: 0, e: "Input = tindakan pemain; Proses = tindakan sistem; Output = maklum balas di skrin." },
    { q: "Jenis permainan yang meniru situasi atau pekerjaan sebenar ialah…", o: ["Simulasi", "Aksi", "Puzzle", "Perlumbaan"], a: 0, e: "Contoh: simulasi memandu, simulasi kedai." },
    { q: "Simbol carta alir berbentuk BERLIAN (diamond) digunakan untuk…", o: ["Keputusan", "Proses", "Mula/Tamat", "Input/Output"], a: 0, e: "Keputusan membuat pilihan berdasarkan syarat (Ya/Tidak)." },
    { q: "Struktur kawalan yang mengulang arahan selagi syarat benar ialah…", o: ["Ulangan", "Jujukan", "Pilihan", "Pemboleh ubah"], a: 0, e: "Contoh: SELAGI bilangan_syiling < 5 → kumpul syiling." },
    { q: "Dalam algoritma Syiling Emas, berapa kali 'Kumpul syiling emas' dilaksanakan?", o: ["5 kali", "4 kali", "6 kali", "1 kali"], a: 0, e: "Bermula 0; berulang semasa 0,1,2,3,4 < 5 → 5 kali." },
    { q: "Kata kunci pseudokod untuk menerima input daripada pemain ialah…", o: ["MASUKKAN", "PAPAR", "SET", "TAMAT"], a: 0, e: "PAPAR = memaparkan output; MASUKKAN = menerima input." },
    { q: "Elemen dokumen reka bentuk yang menerangkan urutan dari menu utama hingga permainan tamat ialah…", o: ["Aliran permainan", "Reka bentuk watak", "Enjin permainan", "Manual pengguna"], a: 0, e: "Aliran permainan (game flow) membina struktur pengalaman pemain." },
    { q: "Atur cara Python berhenti kerana 'nombor / 0'. Ini ialah…", o: ["Ralat masa larian", "Ralat sintaks", "Ralat logik", "Bukan ralat"], a: 0, e: "Ralat masa larian berlaku semasa atur cara dijalankan." },
    { q: "Nyawa BERTAMBAH apabila pemain terkena halangan. Atur cara masih berjalan. Ini ialah…", o: ["Ralat logik", "Ralat sintaks", "Ralat masa larian", "Ralat perkakasan"], a: 0, e: "Ralat logik: atur cara berjalan tetapi hasil tidak seperti yang dirancang." },
    { q: "Untuk berkongsi permainan Scratch secara LUAR TALIAN, fail .sb3 ditukar kepada HTML menggunakan…", o: ["TurboWarp Packager", "Audacity", "Canva", "Google Forms"], a: 0, e: "Pilih 'Plain HTML' dan kongsi melalui pemacu pena." },
    { q: "Sebagai pembangun, tindakan yang menyokong AMALAN SIHAT pemain ialah…", o: ["Memaparkan peringatan rehat dan minum air", "Membuang had masa bermain", "Menambah ganjaran untuk bermain sepanjang malam", "Meminta data peribadi pemain"], a: 0, e: "Pembangun boleh paparkan peringatan postur, minum air, rehat & kawalan masa skrin." }
  ], { page: PAGE, id: "p3quiz", sec: "kuiz" });
})();
