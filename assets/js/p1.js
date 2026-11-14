/* Projek 1: Penyiasat Muda */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const PAGE = "p1";
  const mark = id => TD.progress.mark(PAGE, id);
  const COL = { Elektrik: "#e8820c", Perpaipan: "#2f86d6", Perabot: "#8b5a2b" };

  /* =========================================================
     2. DETEKTIF KEROSAKAN
     ========================================================= */
  const JENIS = ["Retak/Calar", "Longgar", "Tersumbat", "Bocor", "Bahagian patah atau hilang", "Rosak (tidak berfungsi)"];
  const DAM = {
    soket: { nama: "Soket dinding", kat: "Elektrik", jenis: ["Retak/Calar"], lokasi: "Bengkel RBT", info: "Soket retak boleh mendedahkan bahagian beraliran elektrik — berbahaya!" },
    suis: { nama: "Suis lampu", kat: "Elektrik", jenis: ["Longgar"], lokasi: "Bengkel RBT", info: "Suis longgar atau tidak berfungsi semasa ditekan." },
    kabel: { nama: "Kabel & plag 3 pin", kat: "Elektrik", jenis: ["Bahagian patah atau hilang", "Retak/Calar"], lokasi: "Lantai bengkel", info: "Kabel terkoyak, wayar terdedah dan kesan hangit pada plag." },
    lampu: { nama: "Lampu kalimantang", kat: "Elektrik", jenis: ["Rosak (tidak berfungsi)"], lokasi: "Siling bengkel", info: "Lampu berkelip / tidak menyala walaupun tiada kerosakan fizikal yang jelas." },
    pili: { nama: "Pili singki", kat: "Perpaipan", jenis: ["Bocor"], lokasi: "Singki bengkel", info: "Air menitis berterusan — membazir air." },
    singki: { nama: "Singki", kat: "Perpaipan", jenis: ["Tersumbat"], lokasi: "Singki bengkel", info: "Air bertakung kerana saluran tersumbat." },
    paip: { nama: "Paip PVC bawah singki", kat: "Perpaipan", jenis: ["Bocor", "Retak/Calar"], lokasi: "Bawah singki", info: "Paip retak menyebabkan kebocoran dan lantai licin." },
    kerusi: { nama: "Kerusi murid", kat: "Perabot", jenis: ["Longgar"], lokasi: "Bengkel RBT", info: "Kerusi bergoyang kerana sambungan longgar." },
    meja: { nama: "Meja murid", kat: "Perabot", jenis: ["Bahagian patah atau hilang"], lokasi: "Bengkel RBT", info: "Kaki meja patah — boleh menyebabkan kecederaan." },
    pintu: { nama: "Pintu bengkel", kat: "Perabot", jenis: ["Rosak (tidak berfungsi)", "Longgar", "Bahagian patah atau hilang"], lokasi: "Pintu masuk", info: "Engsel pintu rosak menyebabkan pintu senget." }
  };
  const DECOY = { kipas: "Kipas siling berpusing lancar — tiada kerosakan.", jam: "Jam dinding berfungsi dengan baik.", kotak: "Kotak alat dalam keadaan baik." };
  let records = [];
  const found = new Set();
  const scene = $("#scene"), popup = $("#popup"), svg = $("#sceneSvg");

  function svgPoint(evt) {
    const r = scene.getBoundingClientRect();
    return { x: evt.clientX - r.left, y: evt.clientY - r.top, w: r.width, h: r.height };
  }
  $$(".hot", svg).forEach(g => {
    const open = (e) => {
      const id = g.dataset.id;
      let p;
      if (e && e.clientX) p = svgPoint(e); else { const b = g.getBoundingClientRect(), r = scene.getBoundingClientRect(); p = { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: r.width, h: r.height }; }
      if (DECOY[id]) { status("ok", "👀 " + DECOY[id] + " Teruskan siasatan."); TD.beep("tick"); return; }
      if (found.has(id)) { status("", `✅ ${DAM[id].nama} sudah direkodkan.`); return; }
      showPopup(id, p);
    };
    g.addEventListener("click", open);
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
  function status(cls, msg) { const s = $("#detStatus"); s.className = "status " + cls; s.innerHTML = msg; }

  function showPopup(id, p) {
    const d = DAM[id];
    popup.innerHTML = `<div class="row" style="justify-content:space-between"><b>🔍 ${d.nama}</b><button class="icon-btn" style="width:30px;height:30px" aria-label="Tutup">✕</button></div>
      <p class="small muted" style="margin:.4em 0">👀 Lihat: ${d.info}</p>
      <div class="field"><label>Kategori *</label><div class="opt-group">${["Elektrik", "Perpaipan", "Perabot"].map(k => `<label><input type="radio" name="pk" value="${k}">${k}</label>`).join("")}</div></div>
      <div class="field"><label>Jenis kerosakan *</label><select name="pj"><option value="">— pilih —</option>${JENIS.map(j => `<option>${j}</option>`).join("")}</select></div>
      <div class="field"><label>Tahap kerosakan *</label><div class="opt-group">${["Ringan", "Sederhana", "Teruk"].map(k => `<label><input type="radio" name="pt2" value="${k}">${k}</label>`).join("")}</div></div>
      <button class="btn sm" style="width:100%">📝 Rekod dalam borang</button><div class="small mt" id="popMsg"></div>`;
    popup.classList.remove("hide");
    const pw = Math.min(320, p.w - 20);
    let left = p.x + 12, top = p.y - 40;
    if (left + pw > p.w - 10) left = Math.max(10, p.x - pw - 12);
    popup.style.left = left + "px"; popup.style.top = Math.max(10, Math.min(top, p.h - 330)) + "px";
    popup.querySelector(".icon-btn").onclick = () => popup.classList.add("hide");
    popup.querySelector(".btn").onclick = () => {
      const k = (popup.querySelector("[name=pk]:checked") || {}).value, j = popup.querySelector("[name=pj]").value, t = (popup.querySelector("[name=pt2]:checked") || {}).value;
      const msg = popup.querySelector("#popMsg");
      if (!k || !j || !t) { msg.innerHTML = "<span style='color:var(--bad)'>Sila lengkapkan semua medan wajib (*).</span>"; return; }
      if (k !== d.kat) { msg.innerHTML = `<span style='color:var(--bad)'>🧠 Nilai semula kategori — adakah ${d.nama.toLowerCase()} berkaitan elektrik, perpaipan atau perabot?</span>`; TD.beep("bad"); return; }
      if (!d.jenis.includes(j)) { msg.innerHTML = `<span style='color:var(--bad)'>🧠 Jenis kerosakan kurang tepat. Perhatikan semula petunjuk "Lihat".</span>`; TD.beep("bad"); return; }
      found.add(id); records.push({ alat: d.nama, kat: k, jenis: j, lokasi: d.lokasi, tahap: t });
      popup.classList.add("hide"); tagFound(id); drawRecords(); drawAnalysis(); TD.beep("ok");
      $("#foundN").textContent = found.size;
      if (found.size === Object.keys(DAM).length) { status("ok", "🏆 Hebat! Semua 10 kerosakan telah direkodkan. Lihat analisis data di bahagian seterusnya."); TD.confetti(); mark("detektif"); }
      else status("ok", `📝 Direkodkan: ${d.nama} (${k} — ${j}). Tinggal ${10 - found.size} lagi.`);
    };
  }
  function tagFound(id) {
    const g = svg.querySelector(`[data-id="${id}"]`); g.classList.add("found");
    const b = g.getBBox();
    const t = document.createElementNS("http://www.w3.org/2000/svg", "g");
    t.setAttribute("class", "tag-found");
    t.innerHTML = `<circle cx="${b.x + b.width}" cy="${b.y}" r="13" fill="#14945a" stroke="#fff" stroke-width="3"/><text x="${b.x + b.width}" y="${b.y + 5}" text-anchor="middle" font-size="15" fill="#fff" font-weight="800">✓</text>`;
    $("#tags").append(t);
  }
  function drawRecords() {
    const tb = $("#recTable tbody");
    tb.innerHTML = records.length ? records.map((r, i) => `<tr><td>${i + 1}</td><td>${r.alat}</td><td><span class="pill" style="--accent:${COL[r.kat]};--accent-soft:color-mix(in srgb, ${COL[r.kat]} 15%, transparent)">${r.kat}</span></td><td>${r.jenis}</td><td>${r.lokasi}</td><td>${r.tahap}</td></tr>`).join("")
      : `<tr><td colspan="6" class="muted">Belum ada rekod.</td></tr>`;
  }

  /* =========================================================
     3. ANALISIS
     ========================================================= */
  function drawAnalysis() {
    const by = (key, keys) => keys.map(k => records.filter(r => r[key] === k).length);
    const cat = by("kat", ["Elektrik", "Perpaipan", "Perabot"]);
    TD.barChart($("#chCat"), [{ l: "Elektrik", v: cat[0], c: COL.Elektrik }, { l: "Perpaipan", v: cat[1], c: COL.Perpaipan }, { l: "Perabot", v: cat[2], c: COL.Perabot }], { label: "Bilangan kerosakan mengikut kategori" });
    const jc = ["#e84a5f", "#f2a541", "#7a5cc7", "#2f86d6", "#1e9e5a", "#8a8f98"];
    TD.pieChart($("#chJenis"), JENIS.map((j, i) => ({ l: j.replace(" (tidak berfungsi)", ""), v: records.filter(r => r.jenis === j).length, c: jc[i] })), { label: "Jenis kerosakan" });
    TD.pieChart($("#chTahap"), [["Ringan", "#1e9e5a"], ["Sederhana", "#f2a541"], ["Teruk", "#d23b3b"]].map(([l, c]) => ({ l, v: records.filter(r => r.tahap === l).length, c })), { label: "Tahap kerosakan" });
    const d = $("#dapatan");
    if (records.length < 3) { d.innerHTML = `<h4>🔎 Dapatan analisis (dijana automatik)</h4><p class="muted">Belum cukup data (${records.length} rekod).</p>`; return; }
    const kats = ["Elektrik", "Perpaipan", "Perabot"]; const topK = kats[cat.indexOf(Math.max(...cat))];
    const jCount = JENIS.map(j => [j, records.filter(r => r.jenis === j).length]).sort((a, b) => b[1] - a[1]);
    const teruk = records.filter(r => r.tahap === "Teruk");
    d.innerHTML = `<h4>🔎 Dapatan analisis (dijana automatik daripada ${records.length} rekod)</h4>
      <ul><li>Kategori paling banyak rosak: <b>${topK}</b> (${Math.max(...cat)} kerosakan).</li>
      <li>Jenis kerosakan paling kerap: <b>${jCount[0][0]}</b> (${jCount[0][1]} kes).</li>
      <li>Kerosakan tahap <b>teruk</b>: ${teruk.length} — ${teruk.length ? "<b>utamakan baik pulih</b>: " + [...new Set(teruk.map(t => t.alat))].slice(0, 4).join(", ") : "tiada"}.</li>
      <li>Cadangan: rancang bahan, alatan & kos untuk kategori ${topK} terlebih dahulu kerana risiko dan kekerapannya.</li></ul>`;
    if (records.length >= 10) mark("analisis");
  }
  $("#sampleData").onclick = () => {
    const S = [["Plag 3 pin", "Elektrik", "Retak/Calar", "Bengkel RBT", "Teruk"], ["Soket", "Elektrik", "Retak/Calar", "Kelas 1 Ibnu Sina", "Teruk"], ["Suis", "Elektrik", "Longgar", "Kelas 1 Al-Khawarizmi", "Ringan"],
      ["Lampu kalimantang", "Elektrik", "Rosak (tidak berfungsi)", "Makmal Komputer 1", "Sederhana"], ["Kipas", "Elektrik", "Rosak (tidak berfungsi)", "Kelas 1 Ibnu Sina", "Sederhana"], ["Kabel", "Elektrik", "Bahagian patah atau hilang", "Makmal Komputer 2", "Teruk"],
      ["Soket", "Elektrik", "Longgar", "Makmal Sains", "Ringan"], ["Pili", "Perpaipan", "Rosak (tidak berfungsi)", "Tandas murid", "Ringan"], ["Singki", "Perpaipan", "Tersumbat", "Makmal Sains", "Sederhana"],
      ["Paip air", "Perpaipan", "Retak/Calar", "Tandas murid", "Teruk"], ["Tangki simbah", "Perpaipan", "Longgar", "Tandas guru", "Ringan"], ["Kerusi", "Perabot", "Longgar", "Kelas 1 Ibnu Sina", "Ringan"],
      ["Meja", "Perabot", "Bahagian patah atau hilang", "Kelas 1 Al-Khawarizmi", "Teruk"], ["Kerusi", "Perabot", "Bahagian patah atau hilang", "Makmal Komputer 1", "Teruk"], ["Pintu", "Perabot", "Bahagian patah atau hilang", "Bengkel RBT", "Sederhana"],
      ["Meja", "Perabot", "Retak/Calar", "Kelas 1 Ibnu Sina", "Ringan"], ["Almari", "Perabot", "Bahagian patah atau hilang", "Bilik guru", "Ringan"]];
    records = S.map(s => ({ alat: s[0], kat: s[1], jenis: s[2], lokasi: s[3], tahap: s[4] }));
    drawRecords(); drawAnalysis(); TD.toast("Data contoh dimuatkan (17 rekod).");
  };
  $("#csvBtn").onclick = () => {
    if (!records.length) return TD.toast("Tiada data untuk dieksport.");
    const rows = [["Bil", "Peralatan", "Kategori", "Jenis kerosakan", "Lokasi", "Tahap"]].concat(records.map((r, i) => [i + 1, r.alat, r.kat, r.jenis, r.lokasi, r.tahap]));
    TD.download("data-kerosakan.csv", "﻿" + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"), "text/csv;charset=utf-8");
  };
  drawAnalysis();

  /* =========================================================
     4. KESELAMATAN
     ========================================================= */
  const PPE = [
    { t: "🥽 Gogal keselamatan", z: "mata", ok: true, e: "🥽" }, { t: "🧤 Sarung tangan", z: "tangan", ok: true, e: "🧤" },
    { t: "🦺 Apron", z: "badan", ok: true, e: "🦺" }, { t: "🥾 Kasut bertutup bertapak getah", z: "kaki", ok: true, e: "🥾" },
    { t: "🩴 Selipar", z: "kaki", ok: false, why: "Selipar tidak melindungi kaki daripada objek jatuh dan tidak bertebat." },
    { t: "📿 Rantai / gelang", z: "tangan", ok: false, why: "Barang kemas boleh tersangkut pada mesin dan mengalirkan elektrik." },
    { t: "👘 Pakaian longgar", z: "badan", ok: false, why: "Pakaian longgar boleh tersangkut pada mesin gerudi." }
  ];
  const ppePool = $("#ppePool"); let ppeOk = 0;
  TD.shuffle(PPE).forEach(p => {
    const c = document.createElement("span"); c.className = "chip"; c.textContent = p.t; ppePool.append(c);
    TD.makeDraggable(c, {
      targets: ".ppe-drop", onDrop(el, zone) {
        const st = $("#ppeStatus");
        if (!p.ok) { st.className = "status bad"; st.textContent = "⚠️ Tidak sesuai! " + p.why; el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); return; }
        if (zone.dataset.zone !== p.z) { st.className = "status warn"; st.textContent = "Item ini sesuai, tetapi bukan untuk bahagian badan itu."; TD.beep("bad"); return; }
        el.remove(); ppeOk++;
        const w = document.createElement("div"); w.className = "wear"; w.textContent = p.e;
        const pos = { mata: [50, 17], tangan: [p.e === "🧤" ? 50 : 50, 61], badan: [50, 42], kaki: [50, 92] }[p.z];
        w.style.left = `calc(${pos[0]}% - 18px)`; w.style.top = `calc(${pos[1]}% - 18px)`;
        if (p.z === "tangan") { const w2 = w.cloneNode(true); w.style.left = "calc(27% - 18px)"; w2.style.left = "calc(73% - 18px)"; $("#ppeStage").append(w2); }
        $("#ppeStage").append(w); TD.beep("ok");
        st.className = "status ok"; st.textContent = ppeOk === 4 ? "🦺 Lengkap! Pekerja kini dilindungi sepenuhnya." : `Betul! ${4 - ppeOk} PPE lagi.`;
        if (ppeOk === 4) checkSafe();
      }
    });
  });
  const SAFE = [
    ["Putuskan bekalan elektrik sebelum kerja dijalankan", "elektrik"], ["Sambung wayar hidup, neutral & bumi pada tamatan yang betul", "elektrik"], ["Guna pemutar skru dan peralatan berpenebat", "elektrik"],
    ["Tutup bekalan air sebelum memulakan pembaikan", "perpaipan"], ["Pastikan lantai tidak licin akibat tumpahan air", "perpaipan"], ["Uji kebocoran selepas kerja pembaikan selesai", "perpaipan"],
    ["Pastikan meja kerja stabil sebelum bekerja", "perabot"], ["Pakai sarung tangan untuk elak serpihan kayu", "perabot"], ["Kendalikan paku dan skru tajam dengan cermat", "perabot"]
  ];
  let safeOk = 0;
  TD.shuffle(SAFE).forEach(([t, b]) => {
    const c = document.createElement("span"); c.className = "chip"; c.textContent = t; $("#safePool").append(c);
    TD.makeDraggable(c, {
      onDrop(el, bin) {
        if (!bin.dataset.bin) return;
        if (bin.dataset.bin === b) { el.classList.add("placed", "right"); bin.append(el); safeOk++; TD.beep("ok"); }
        else { el.classList.add("wrong"); setTimeout(() => el.classList.remove("wrong"), 400); TD.beep("bad"); }
        const s = $("#safeStatus"); s.textContent = `${safeOk} / 9 diisih dengan betul.`; s.className = "status" + (safeOk === 9 ? " ok" : "");
        if (safeOk === 9) { s.textContent = "✅ Semua langkah keselamatan diisih dengan betul!"; checkSafe(); }
      }
    });
  });
  function checkSafe() { if (ppeOk === 4 && safeOk === 9) { mark("keselamatan"); TD.confetti(40); } else TD.toast("Bagus! Lengkapkan juga " + (ppeOk < 4 ? "PPE (tab A)" : "isihan langkah (tab B)") + "."); }

  /* =========================================================
     5. ALATAN
     ========================================================= */
  const TOOLS = [
    ["💡", "Lampu kalimantang", "elektrik", "bahan", "Memberi pencahayaan kepada sesuatu ruang."],
    ["🧯", "Fius", "elektrik", "bahan", "Melindungi litar daripada arus berlebihan."],
    ["🔌", "Plag", "elektrik", "bahan", "Menyambungkan peralatan elektrik kepada soket."],
    ["🔲", "Soket", "elektrik", "bahan", "Laluan untuk menyalurkan bekalan arus elektrik."],
    ["🎚️", "Suis", "elektrik", "bahan", "Menyambung dan memutuskan litar elektrik."],
    ["🔗", "Terminal penyambung", "elektrik", "bahan", "Menyambungkan dua atau lebih wayar dengan selamat."],
    ["🎗️", "Pita penebat elektrik", "elektrik", "bahan", "Menebat dan melindungi sambungan wayar."],
    ["🗜️", "Playar gabung", "elektrik", "alatan", "Memegang, mencengkam, memotong dan membengkok wayar."],
    ["✂️", "Pemotong sisi", "elektrik", "alatan", "Memotong wayar dan lebihan kaki komponen elektronik."],
    ["🪛", "Pemutar skru (rata / Phillips)", "elektrik", "alatan", "Membuka dan memasang skru alur rata atau alur silang."],
    ["🖊️", "Pena ujian", "elektrik", "alatan", "Menguji kehadiran arus dan mengesan kebocoran arus."],
    ["🦩", "Playar muncung tirus", "elektrik", "alatan", "Memegang benda kecil dan membentuk wayar halus."],
    ["🧵", "Penjalur wayar", "elektrik", "alatan", "Menanggalkan penebat dari hujung wayar."],
    ["🟦", "Paip PVC", "perpaipan", "bahan", "Mengalirkan air dari satu tempat ke tempat lain."],
    ["↪️", "Perangkap (botol / S / P)", "perpaipan", "bahan", "Menghalang bau busuk daripada memasuki ruang."],
    ["➕", "Penyambung paip", "perpaipan", "bahan", "Menyambung, mengubah arah, membahagi atau menutup aliran paip."],
    ["🧻", "Pita PTFE", "perpaipan", "bahan", "Mengelakkan kebocoran pada sambungan paip berulir."],
    ["🚰", "Pili", "perpaipan", "bahan", "Membuka, menutup atau melaras kadar aliran air."],
    ["🧪", "Simen pelarut PVC", "perpaipan", "bahan", "Menyambungkan paip PVC dengan kuat dan kedap air."],
    ["🔘", "Injap", "perpaipan", "bahan", "Mengawal tekanan air."],
    ["🪚", "Gergaji besi", "perpaipan", "alatan", "Memotong paip PVC."],
    ["🔧", "Perengkuh paip", "perpaipan", "alatan", "Mencengkam, memegang dan memutar batang paip."],
    ["🌓", "Kikir separuh bulat", "perpaipan", "alatan", "Melicinkan dan meratakan permukaan melengkung."],
    ["⬡", "Kunci heksagon", "perpaipan", "alatan", "Membuka dan mengetatkan skru heksagon."],
    ["🤏", "Playar cengkam seribu", "perpaipan", "alatan", "Memegang dan memutar paip atau komponen perpaipan."],
    ["🔩", "Sepana boleh laras", "perpaipan", "alatan", "Melonggarkan dan mengetatkan nat pada paip dan pili."],
    ["🪠", "Pelocok", "perpaipan", "alatan", "Membuka sumbatan singki atau mangkuk tandas."],
    ["📏", "Pembaris keluli", "perpaipan", "alatan", "Mengukur panjang dan membuat garisan lurus."],
    ["🪵", "Kayu & papan lapis", "perabot", "bahan", "Bahan utama struktur dan rangka perabot."],
    ["📐", "Breket", "perabot", "bahan", "Menyokong dan menguatkan sambungan perabot."],
    ["🧴", "Gam PVA", "perabot", "bahan", "Melekatkan dan mencantumkan bahagian kayu."],
    ["📌", "Paku dan skru", "perabot", "bahan", "Mencantum dan mengikat komponen perabot dengan kukuh."],
    ["🚪", "Engsel", "perabot", "bahan", "Membolehkan satu bahagian dibuka dan ditutup."],
    ["✨", "Syelek", "perabot", "bahan", "Melindungi dan mencantikkan permukaan kayu."],
    ["🎨", "Cat", "perabot", "bahan", "Melindungi permukaan dan memberikan kemasan warna."],
    ["🔋", "Mesin gerudi tanpa wayar", "perabot", "alatan", "Menggerudi lubang pada permukaan kayu."],
    ["🗃️", "Ragum meja", "perabot", "alatan", "Memegang bahan kerja semasa memotong atau menggerudi."],
    ["🔨", "Tukul kuku kambing", "perabot", "alatan", "Mengetuk paku dan mencabut paku lama."],
    ["🅶", "Apit G", "perabot", "alatan", "Memegang dan mencengkam objek dengan kuat."],
    ["📐", "Sesiku L", "perabot", "alatan", "Mengukur, memeriksa dan menanda sudut tepat 90°."],
    ["🪚", "Gergaji tangan", "perabot", "alatan", "Memotong kayu mengikut saiz dan bentuk."],
    ["🖌️", "Berus", "perabot", "alatan", "Menyapu dan meratakan cat atau syelek."],
    ["📄", "Kertas pasir", "perabot", "alatan", "Menghaluskan permukaan kayu sebelum kemasan."],
    ["🗡️", "Pahat tepi serong", "perabot", "alatan", "Membentuk, memahat dan meraut kayu."],
    ["🪓", "Gandin kayu", "perabot", "alatan", "Menukul pahat dan mengetuk bahagian projek."],
    ["🔨", "Tukul Warrington", "perabot", "alatan", "Mengetuk paku kecil pada ruang sempit."],
    ["📏", "Pita pengukur", "perabot", "alatan", "Mengukur panjang, lebar, tinggi atau jarak."]
  ];
  const BCOL = { elektrik: "var(--p1)", perpaipan: "#2f86d6", perabot: "#8b5a2b" };
  function drawTools(f) {
    $("#toolGrid").innerHTML = TOOLS.filter(t => f === "semua" || t[2] === f).map(t => `<div class="card flat tool-card"><div class="emo">${t[0]}</div><b>${t[1]}</b>
      <div class="row" style="justify-content:center;margin:4px 0"><span class="pill" style="--accent:${BCOL[t[2]]}">${t[2]}</span><span class="pill gray">${t[3]}</span></div><div class="small muted">${t[4]}</div></div>`).join("");
  }
  $$("#toolFilter .btn").forEach(b => b.onclick = () => { $$("#toolFilter .btn").forEach(x => x.classList.add("soft")); b.classList.remove("soft"); drawTools(b.dataset.f); });
  drawTools("semua");
  let whoQs, whoI, whoS;
  function whoStart() { whoQs = TD.shuffle(TOOLS).slice(0, 10); whoI = 0; whoS = 0; whoDraw(); }
  function whoDraw() {
    if (whoI >= 10) {
      $("#whoQ").innerHTML = `🏁 Tamat! Skor anda <b>${whoS}/10</b>.`; $("#whoPick").innerHTML = `<button class="btn" style="grid-column:1/-1">Main lagi</button>`;
      $("#whoPick .btn").onclick = whoStart; $("#whoStatus").classList.add("hide"); if (whoS >= 6) { mark("alatan"); TD.confetti(40); } return;
    }
    const q = whoQs[whoI]; $("#whoN").textContent = whoI + 1; $("#whoS").textContent = whoS;
    $("#whoQ").innerHTML = `"Saya digunakan untuk: <i>${q[4]}</i>" — Siapakah saya?`;
    const opts = TD.shuffle([q].concat(TD.shuffle(TOOLS.filter(t => t !== q && t[1] !== q[1])).slice(0, 3)));
    $("#whoPick").innerHTML = opts.map(o => `<button data-n="${o[1]}"><span class="emo">${o[0]}</span>${o[1]}</button>`).join("");
    $("#whoStatus").classList.add("hide");
    $$("#whoPick button").forEach(b => b.onclick = () => {
      const ok = b.dataset.n === q[1]; $$("#whoPick button").forEach(x => { x.disabled = true; if (x.dataset.n === q[1]) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong"); else whoS++; TD.beep(ok ? "ok" : "bad");
      const s = $("#whoStatus"); s.classList.remove("hide"); s.className = "status " + (ok ? "ok" : "bad"); s.innerHTML = (ok ? "✅ Betul! " : `❌ Jawapan: <b>${q[1]}</b>. `) + `<button class="btn sm" style="margin-left:8px">Seterusnya →</button>`;
      s.querySelector(".btn").onclick = () => { whoI++; whoDraw(); };
    });
  }
  whoStart();

  /* =========================================================
     6. PENA UJIAN
     ========================================================= */
  const PTS = { L: [190, 230], N: [100, 230], E: [145, 90] };
  function penUpdate() {
    const on = ($("[name=mainSw]:checked") || {}).value === "on";
    const pt = ($("[name=pt]:checked") || {}).value;
    const finger = $("#fingerChk").checked;
    $("#mainTxt").textContent = on ? "ON" : "OFF"; $("#mainTxt").setAttribute("fill", on ? "#14945a" : "#d23b3b");
    const pen = $("#pen");
    if (pt) pen.setAttribute("transform", `translate(${PTS[pt][0]} ${PTS[pt][1]})`); else pen.setAttribute("transform", "translate(330 200)");
    $("#finger").setAttribute("opacity", finger ? 1 : 0);
    const lit = on && pt === "L" && finger;
    $("#neon").setAttribute("class", lit ? "neon-on" : ""); $("#neon").setAttribute("fill", lit ? "#ff5a1f" : "#ffccbc");
    const s = $("#penStatus");
    if (!pt) { s.className = "status"; s.textContent = "Pilih titik ujian: L, N atau E."; return; }
    if (!finger) { s.className = "status warn"; s.textContent = "Mata pena menyentuh titik ujian. Sentuh penutup logam belakang dengan jari untuk melengkapkan ujian."; return; }
    if (lit) { s.className = "status ok"; s.innerHTML = "💡 Lampu indikator <b>MENYALA</b> → ada arus pada wayar <b>Hidup (L)</b>. Jangan sentuh konduktor!"; mark("penaujian"); TD.beep("ok"); }
    else if (pt === "L" && !on) { s.className = "status ok"; s.innerHTML = "Lampu <b>tidak menyala</b> — bekalan diputuskan. Selamat untuk memulakan kerja baik pulih. ✅"; }
    else { s.className = "status"; s.innerHTML = `Lampu <b>tidak menyala</b> → tiada arus dikesan pada wayar ${pt === "N" ? "Neutral (N)" : "Bumi (E)"}. Ini normal.`; }
  }
  $$("[name=mainSw],[name=pt]").forEach(r => r.onchange = penUpdate); $("#fingerChk").onchange = penUpdate;
  $$("#penSvg .pt").forEach(g => g.onclick = () => { $(`[name=pt][value=${g.dataset.pt}]`).checked = true; penUpdate(); });
  penUpdate();

  /* =========================================================
     7. PLAG 3 PIN
     ========================================================= */
  const WIRE = { coklat: "#8b5a2b", biru: "#2563eb", hijau: "#16a34a" };
  const TERM = { E: [200, 95], N: [108, 242], L: [292, 242] };
  let P;
  function plugInit() { P = { step: 0, strip: 0, wires: { E: null, N: null, L: null }, fuse: null, grip: false, cover: false, result: null }; plugRender(); }
  function wirePath(t) { const [x, y] = TERM[t]; const sx = { E: 200, N: 186, L: 214 }[t]; return `M${sx} 330 C ${sx} 290, ${x} ${y + 60}, ${x} ${y + 12}`; }
  function plugSvg() {
    let s = `<defs><linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#e3b448"/><stop offset="1" stop-color="#b8892a"/></linearGradient></defs>
      <rect x="40" y="20" width="320" height="400" rx="50" fill="#f4f4f2" stroke="#9e9e9e" stroke-width="4"/>
      <rect x="183" y="40" width="34" height="70" rx="4" fill="url(#brass)"/><circle cx="200" cy="95" r="10" fill="#9c7a22"/><text x="236" y="70" font-size="18" font-weight="800" fill="#16a34a">E</text>
      <rect x="88" y="200" width="40" height="60" rx="4" fill="url(#brass)"/><circle cx="108" cy="242" r="10" fill="#9c7a22"/><text x="64" y="232" font-size="18" font-weight="800" fill="#2563eb">N</text>
      <rect x="272" y="200" width="40" height="60" rx="4" fill="url(#brass)"/><circle cx="292" cy="242" r="10" fill="#9c7a22"/><text x="322" y="232" font-size="18" font-weight="800" fill="#8b5a2b">L</text>
      <rect x="276" y="100" width="32" height="90" rx="6" fill="#ddd" stroke="#aaa" stroke-dasharray="4 3"/><text x="292" y="92" text-anchor="middle" font-size="11" fill="#666">fius</text>`;
    if (P.fuse) {
      const foil = P.fuse === "foil";
      s += foil ? `<rect x="280" y="108" width="24" height="74" rx="8" fill="#cfd8dc" stroke="#90a4ae"/><path d="M282 120 l20 6 M282 140 l20 -4 M282 160 l20 6" stroke="#fff" stroke-width="2"/>`
        : `<g id="fuseG"><rect x="282" y="108" width="20" height="74" rx="4" fill="#eee" stroke="#999"/><rect x="282" y="108" width="20" height="12" fill="#bdbdbd"/><rect x="282" y="170" width="20" height="12" fill="#bdbdbd"/><rect id="fuseBody" x="285" y="122" width="14" height="46" fill="${P.fuse === "3" ? "#e53935" : "#8d6e63"}"/><text x="292" y="150" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${P.fuse}A</text></g>`;
    }
    // kabel
    const sheathTop = P.strip >= 1 ? 330 : 300;
    s += `<rect x="176" y="${sheathTop}" width="48" height="${440 - sheathTop}" rx="10" fill="#37474f"/>`;
    if (P.strip === 0) s += `<rect x="176" y="296" width="48" height="10" rx="5" fill="#455a64"/>`;
    // pengapit kabel
    s += `<rect x="150" y="${P.grip ? 356 : 348}" width="100" height="12" rx="4" fill="#78909c" style="transition:y .4s"/><circle cx="160" cy="${P.grip ? 362 : 354}" r="5" fill="#455a64"/><circle cx="240" cy="${P.grip ? 362 : 354}" r="5" fill="#455a64"/>`;
    // wayar
    if (P.strip >= 1) {
      const loose = { coklat: [214, 300], biru: [186, 300], hijau: [200, 290] };
      Object.entries(WIRE).forEach(([c, col]) => {
        const t = Object.keys(P.wires).find(k => P.wires[k] === c);
        const sx = { coklat: 214, biru: 186, hijau: 200 }[c];
        if (t) {
          const d = wirePath(t).replace(/^M\d+ /, `M${sx} `);
          s += `<path d="${d}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
          if (c === "hijau") s += `<path d="${d}" stroke="#facc15" stroke-width="9" fill="none" stroke-dasharray="10 10"/>`;
          if (P.strip >= 2) s += `<circle cx="${TERM[t][0]}" cy="${TERM[t][1]}" r="6" fill="#d4890f"/>`;
        } else {
          const [lx, ly] = loose[c];
          s += `<path d="M${sx} 330 L${lx} ${ly}" stroke="${col}" stroke-width="9" stroke-linecap="round"/>`;
          if (c === "hijau") s += `<path d="M${sx} 330 L${lx} ${ly}" stroke="#facc15" stroke-width="9" stroke-dasharray="8 8"/>`;
          if (P.strip >= 2) s += `<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${ly - 12}" stroke="#d4890f" stroke-width="${P.strip >= 3 ? 5 : 7}" stroke-linecap="round"/>`;
        }
      });
    }
    if (P.cover) s += `<rect x="40" y="20" width="320" height="400" rx="50" fill="#fafafa" opacity=".92" stroke="#9e9e9e" stroke-width="4" style="animation:pop .3s"/><circle cx="200" cy="230" r="14" fill="#cfd8dc" stroke="#90a4ae"/><path d="M193 230 h14 M200 223 v14" stroke="#607d8b" stroke-width="3"/><text x="200" y="120" text-anchor="middle" font-size="22" font-weight="800" fill="#9e9e9e">13A</text>`;
    return s;
  }
  function plugRender() {
    $("#plugSvg").innerHTML = plugSvg();
    $$("#plugSteps li").forEach(li => { const n = +li.dataset.s; li.classList.toggle("cur", n === P.step); li.classList.toggle("done", n < P.step); });
    $$(".term").forEach(t => t.classList.toggle("ready", P.step === 2 && !P.wires[t.dataset.t]));
    const panel = $("#plugPanel"), st = $("#plugStatus"), pool = $("#wirePool");
    pool.innerHTML = "";
    if (P.step === 0) {
      panel.innerHTML = `<b>Prosedur keselamatan</b><label class="check mt"><input type="checkbox" class="sc"> 1. Matikan suis utama</label><label class="check"><input type="checkbox" class="sc"> 2. Cabut plag sepenuhnya dari soket</label><label class="check"><input type="checkbox" class="sc"> 3. Guna alatan berpenebat (pemegang plastik sempurna)</label>`;
      $$(".sc", panel).forEach(c => c.onchange = () => { if ($$(".sc:checked", panel).length === 3) { P.step = 1; TD.beep("ok"); plugRender(); st.className = "status ok"; st.textContent = "✅ Selamat untuk bermula. Sediakan kabel."; } });
    } else if (P.step === 1) {
      const acts = ["✂️ Potong & tanggalkan penebat luar kabel", "🧵 Kupas hujung setiap wayar (penjalur wayar)", "🌀 Pintal dawai tembaga dengan kemas"];
      panel.innerHTML = `<b>Sediakan kabel 3 teras</b><div class="stage-actions"><button class="btn sm">${acts[P.strip]}</button></div>`;
      panel.querySelector(".btn").onclick = () => { P.strip++; TD.beep("tick"); if (P.strip >= 3) { P.step = 2; st.className = "status"; st.textContent = "Seret setiap wayar ke tamatan yang betul pada plag."; } plugRender(); };
    } else if (P.step === 2) {
      panel.innerHTML = `<b>Sambung wayar ke tamatan</b><p class="small muted">Seret wayar dari bawah ke tamatan <b>E</b>, <b>N</b> atau <b>L</b>.</p><button class="btn sm gray" id="unwire">Tanggalkan semua wayar</button>`;
      $("#unwire").onclick = () => { P.wires = { E: null, N: null, L: null }; plugRender(); };
      Object.keys(WIRE).filter(c => !Object.values(P.wires).includes(c)).forEach(c => {
        const ch = document.createElement("span"); ch.className = "chip wire-chip"; ch.dataset.c = c;
        ch.innerHTML = `<span class="swatch" style="background:${c === "hijau" ? "repeating-linear-gradient(90deg,#16a34a 0 6px,#facc15 6px 12px)" : WIRE[c]}"></span>Wayar ${c === "hijau" ? "hijau-kuning" : c}`;
        pool.append(ch);
        TD.makeDraggable(ch, { targets: ".term", onDrop(el, term) { const t = term.dataset.t; if (P.wires[t]) { TD.toast("Tamatan itu sudah ada wayar."); return; } P.wires[t] = c; TD.beep("tick");
          if (Object.values(P.wires).every(Boolean)) { P.step = 3; st.className = "status"; st.textContent = "Semua wayar disambung. Seterusnya pilih fius."; } plugRender(); } });
      });
    } else if (P.step === 3) {
      panel.innerHTML = `<b>Pilih fius untuk cerek 2200 W</b><div class="stage-actions"><button class="btn sm soft" data-f="3">Fius 3A</button><button class="btn sm soft" data-f="13">Fius 13A</button><button class="btn sm soft" data-f="foil">Balut kerajang aluminium</button></div>`;
      $$("[data-f]", panel).forEach(b => b.onclick = () => { P.fuse = b.dataset.f; P.step = 4; TD.beep("tick"); st.className = "status"; st.textContent = "Fius dipasang. Ketatkan pengapit kabel dan pasang penutup."; plugRender(); });
    } else if (P.step === 4) {
      panel.innerHTML = `<b>Kemasan</b><div class="stage-actions"><button class="btn sm" id="gripB" ${P.grip ? "disabled" : ""}>🔩 Ketatkan pengapit kabel</button><button class="btn sm" id="covB" ${P.grip ? "" : "disabled"}>🧩 Pasang penutup plag</button></div>`;
      $("#gripB").onclick = () => { P.grip = true; TD.beep("tick"); plugRender(); };
      $("#covB").onclick = () => { P.cover = true; P.step = 5; TD.beep("tick"); st.className = "status"; st.textContent = "Plag siap. Masa untuk menguji!"; plugRender(); };
    } else if (P.step === 5) {
      panel.innerHTML = `<b>Ujian kefungsian</b><div class="stage-actions"><button class="btn" id="testB">⚡ Masukkan plag ke soket & hidupkan suis</button></div><div id="kettle" class="mt"></div>`;
      $("#testB").onclick = plugTest;
    } else if (P.step === 6) {
      panel.innerHTML = `<div id="kettle"></div><div class="stage-actions"><button class="btn sm gray" id="again">↺ Cuba lagi</button></div>`;
      $("#kettle").innerHTML = P.result.art; $("#again").onclick = plugInit;
    }
  }
  function kettle(state) {
    const steam = state === "ok" ? `<g class="steam"><path d="M70 30 q-8 -10 0 -20 q8 -10 0 -20" stroke="#b0bec5" stroke-width="4" fill="none"/></g><g class="steam" style="animation-delay:.6s"><path d="M85 34 q-8 -10 0 -20" stroke="#b0bec5" stroke-width="4" fill="none"/></g>` : "";
    const zap = state === "shock" ? `<path d="M140 50 l-14 22 h12 l-10 22" stroke="#facc15" stroke-width="5" fill="none"/><path d="M20 60 l14 18 h-12 l12 20" stroke="#facc15" stroke-width="5" fill="none"/>` : "";
    const fire = state === "fire" ? `<text x="120" y="60" font-size="34">🔥</text>` : "";
    const light = state === "ok" || state === "fire" || state === "warn" ? "#14945a" : "#9e9e9e";
    return `<svg viewBox="0 0 170 150" style="width:170px"><path d="M40 60 h70 l10 70 h-90 z" fill="#cfd8dc" stroke="#78909c" stroke-width="3"/><path d="M110 75 q30 0 26 30 q-4 18 -22 20" fill="none" stroke="#78909c" stroke-width="8"/>
      <path d="M40 70 l-18 -14" stroke="#78909c" stroke-width="8" stroke-linecap="round"/><rect x="55" y="48" width="40" height="12" rx="4" fill="#90a4ae"/><circle cx="75" cy="110" r="6" fill="${light}"/>${steam}${zap}${fire}</svg>`;
  }
  function plugTest() {
    const w = P.wires, st = $("#plugStatus");
    let r;
    if (w.E === "coklat") r = { cls: "bad", art: kettle("shock"), msg: "⚡ BAHAYA! Wayar hidup (coklat) disambung ke tamatan BUMI. Badan cerek menjadi bercas — boleh menyebabkan kejutan elektrik!" };
    else if (w.E !== "hijau") r = { cls: "bad", art: kettle("shock"), msg: "⚠️ Wayar bumi (hijau-kuning) tidak berada pada tamatan E. Jika berlaku kebocoran arus, ia tidak dapat dialirkan ke bumi — BAHAYA kejutan elektrik." };
    else if (w.L === "biru") r = { cls: "bad", art: kettle("warn"), msg: "😬 Cerek berfungsi, TETAPI wayar hidup dan neutral tertukar! Fius kini berada pada wayar neutral — jika fius putus, cerek masih bercas. Ini BAHAYA." };
    else if (P.fuse === "foil") r = { cls: "bad", art: kettle("fire"), msg: "🔥 BAHAYA! Kerajang aluminium tidak akan putus apabila arus berlebihan. Wayar menjadi panas dan boleh menyebabkan kebakaran. Gunakan fius sebenar." };
    else if (P.fuse === "3") r = { cls: "warn", art: kettle("off"), msg: "💥 Fius 3A PUTUS! Cerek 2200 W menarik arus ≈ 2200 ÷ 240 ≈ 9.2 A — melebihi 3 A. Gunakan fius 13A untuk peralatan berkuasa tinggi.", blow: true };
    else r = { cls: "ok", art: kettle("ok"), msg: "✅ BERJAYA! Wayar pada tamatan yang betul, fius 13A sesuai, pengapit kabel ketat. Cerek berfungsi dengan selamat. 🎉", win: true };
    if (r.blow) { const fb = $("#fuseBody"); if (fb) fb.classList.add("melt"); }
    P.result = r; st.className = "status " + r.cls; st.textContent = r.msg; TD.beep(r.win ? "win" : "bad");
    setTimeout(() => { P.step = 6; plugRender(); }, r.blow ? 900 : 50);
    if (r.win) { mark("plag"); TD.confetti(); }
  }
  $("#plugReset").onclick = plugInit;
  plugInit();

  /* =========================================================
     8 & 9. ENJIN SIMULASI LANGKAH (paip & meja)
     ========================================================= */
  function SeqSim(root, cfg) {
    let stage = 0, mistakes = 0;
    root.innerHTML = `<div class="sim-head"><h3>${cfg.title}</h3><span class="pill" id="${cfg.id}Cnt"></span><button class="btn sm gray" data-r>↺ Mula semula</button></div>
      <div class="sim-body sim-split"><div><div class="sim-stage seq-art" style="padding:10px"></div><div class="status" data-st>${cfg.start}</div></div>
      <div><b>Langkah selesai</b><ol class="steps-list mt" data-done></ol><b class="mt" style="display:block">Pilih langkah seterusnya:</b><div class="next-cards mt" data-next></div></div></div>`;
    const art = root.querySelector(".seq-art"), st = root.querySelector("[data-st]"), done = root.querySelector("[data-done]"), next = root.querySelector("[data-next]");
    root.querySelector("[data-r]").onclick = () => { stage = 0; mistakes = 0; st.className = "status"; st.textContent = cfg.start; draw(); };
    function draw() {
      art.innerHTML = cfg.art(stage);
      root.querySelector(`#${cfg.id}Cnt`).textContent = `${stage}/${cfg.steps.length}`;
      done.innerHTML = cfg.steps.slice(0, stage).map(s => `<li class="done">${s.t}</li>`).join("") || `<li class="muted" style="list-style:none;padding-left:10px;background:none">Belum ada.</li>`;
      if (stage >= cfg.steps.length) {
        next.innerHTML = `<div class="status ok" style="grid-column:1/-1">🏆 Selesai dengan ${mistakes} kesilapan. ${cfg.done}</div>`;
        mark(cfg.id); TD.confetti(); TD.beep("win"); return;
      }
      const remaining = cfg.steps.map((s, i) => ({ s, i })).slice(stage);
      next.innerHTML = TD.shuffle(remaining).map(o => `<button data-i="${o.i}">${o.s.t}</button>`).join("");
      $$("button", next).forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === stage) { stage++; TD.beep("ok"); st.className = "status ok"; st.innerHTML = "✅ " + (cfg.steps[i].why || "Betul!"); draw(); }
        else { mistakes++; b.classList.add("wrong"); TD.beep("bad"); setTimeout(() => b.classList.remove("wrong"), 400); st.className = "status bad";
          st.innerHTML = "❌ Belum masa lagi. " + (cfg.steps[stage].hint || "Fikirkan apa yang mesti dibuat dahulu."); }
      });
    }
    draw();
  }

  /* ----- Paip PVC ----- */
  SeqSim($("#pipeSim"), {
    id: "paip", title: "Set simulasi paip PVC", start: "Paip di bawah singki retak dan bocor. Apakah langkah pertama?", done: "Paip PVC tidak bocor dan air mengalir lancar.",
    steps: [
      { t: "🔒 Tutup injap utama bekalan air", hint: "Utamakan keselamatan — hentikan tekanan air dahulu.", why: "Bekalan air dihentikan — tiada tekanan tinggi." },
      { t: "🧽 Keringkan lantai", hint: "Lantai basah boleh menyebabkan anda tergelincir.", why: "Lantai kering — cengkaman kasut getah lebih baik." },
      { t: "✏️ Tandakan bahagian paip yang bocor", hint: "Kenal pasti dan tanda bahagian rosak sebelum memotong.", why: "Bahagian bocor ditanda." },
      { t: "🪚 Potong & keluarkan bahagian paip yang bocor", hint: "Bahagian rosak perlu dibuang dahulu.", why: "Bahagian bocor dipotong dengan gergaji besi (paip dikunci pada ragum)." },
      { t: "📏 Ukur & potong paip baharu", hint: "Sediakan paip gantian mengikut panjang yang diperlukan.", why: "Paip baharu siap dipotong." },
      { t: "🌓 Ratakan tepi & buang gerigis (kikir separuh bulat)", hint: "Hujung paip mesti licin sebelum disambung.", why: "Hujung paip licin, tiada gerigis." },
      { t: "🧪 Sapukan simen pelarut PVC", hint: "Gam diperlukan supaya sambungan kedap air.", why: "Simen pelarut disapu — pastikan pengudaraan baik!" },
      { t: "➕ Pasang soket penyambung pada kedua-dua hujung paip baharu", hint: "Penyambung dipasang sebelum paip baharu disambung.", why: "Soket penyambung dipasang." },
      { t: "🔗 Sambungkan paip baharu pada paip lama", hint: "Sekarang paip baharu boleh dimasukkan ke tempatnya.", why: "Paip baharu tersambung." },
      { t: "🚿 Buka bekalan air & periksa kebocoran", hint: "Ujian dibuat selepas semua sambungan siap.", why: "Tiada kebocoran!" }
    ],
    art(s) {
      const flowing = s >= 10, valveClosed = s >= 1 && s < 10, cut = s >= 4, newOn = s >= 9;
      let g = `<svg viewBox="0 0 600 300"><rect width="600" height="300" fill="none"/><rect y="250" width="600" height="50" fill="#d9cdb8" opacity=".6"/>`;
      g += `<rect x="30" y="130" width="${cut ? 230 : 540}" height="34" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/>`;
      if (cut) g += `<rect x="340" y="130" width="230" height="34" fill="#eceff1" stroke="#90a4ae" stroke-width="2"/>`;
      // injap
      g += `<g transform="translate(80 147)"><circle r="20" fill="#b0bec5"/><rect x="-4" y="-46" width="8" height="30" fill="#78909c"/><rect x="${valveClosed ? -4 : -26}" y="${valveClosed ? -70 : -52}" width="${valveClosed ? 8 : 52}" height="${valveClosed ? 30 : 8}" rx="3" fill="#e53935" style="transition:all .4s"/></g>`;
      g += `<text x="80" y="200" text-anchor="middle" font-size="12" fill="currentColor">Injap ${valveClosed ? "TUTUP" : "BUKA"}</text>`;
      if (s < 4) g += `<path d="M290 132 l10 14 l-8 6 l12 10" stroke="#5d4037" stroke-width="2.5" fill="none"/>`;
      if (s === 0) g += `<circle class="drip" cx="300" cy="170" r="5" fill="#3ba3e8"/><circle class="drip" cx="306" cy="170" r="4" fill="#3ba3e8" style="animation-delay:.7s"/>`;
      if (s <= 1) g += `<ellipse cx="300" cy="262" rx="${s === 0 ? 70 : 40}" ry="9" fill="#3ba3e8" opacity="${s === 0 ? .55 : .25}"/>`;
      if (s >= 2 && s < 4) g += `<line x1="262" y1="118" x2="262" y2="176" stroke="#e53935" stroke-width="3" stroke-dasharray="6 4"/><line x1="338" y1="118" x2="338" y2="176" stroke="#e53935" stroke-width="3" stroke-dasharray="6 4"/>`;
      if (s === 4) g += `<g style="animation:pop .3s"><rect x="262" y="40" width="76" height="34" fill="#eceff1" stroke="#90a4ae" transform="rotate(25 300 57)"/><text x="300" y="230" text-anchor="middle" font-size="13" fill="currentColor">bahagian bocor dibuang</text></g>`;
      if (s >= 5 && !newOn) {
        g += `<g style="animation:pop .3s"><rect x="${s >= 8 ? 250 : 264}" y="60" width="${s >= 8 ? 100 : 72}" height="34" fill="#f5f5f5" stroke="#2f86d6" stroke-width="2"/>`;
        if (s === 5) g += `<rect x="258" y="100" width="84" height="10" fill="#cfd8dc"/><text x="300" y="125" text-anchor="middle" font-size="11" fill="currentColor">pembaris keluli</text>`;
        if (s === 6) g += `<text x="300" y="52" text-anchor="middle" font-size="18">✨</text>`;
        if (s >= 7) g += `<rect x="264" y="60" width="10" height="34" fill="#81d4fa" opacity=".8"/><rect x="326" y="60" width="10" height="34" fill="#81d4fa" opacity=".8"/>`;
        if (s >= 8) g += `<rect x="250" y="56" width="20" height="42" rx="3" fill="#cfd8dc" stroke="#78909c"/><rect x="330" y="56" width="20" height="42" rx="3" fill="#cfd8dc" stroke="#78909c"/>`;
        g += `</g>`;
      }
      if (newOn) g += `<rect x="260" y="130" width="80" height="34" fill="#f5f5f5" stroke="#2f86d6" stroke-width="2"/><rect x="248" y="126" width="22" height="42" rx="3" fill="#cfd8dc" stroke="#78909c"/><rect x="330" y="126" width="22" height="42" rx="3" fill="#cfd8dc" stroke="#78909c"/>`;
      if (flowing) g += `<line class="water" x1="40" y1="147" x2="560" y2="147" stroke="#3ba3e8" stroke-width="10" stroke-linecap="round"/><text x="300" y="215" text-anchor="middle" font-size="16" font-weight="800" fill="#14945a">✔ Tiada kebocoran</text>`;
      if (s === 6) g += `<text x="470" y="60" font-size="12" fill="currentColor">💨 pengudaraan baik</text>`;
      return g + `</svg>`;
    }
  });

  /* ----- Meja murid ----- */
  SeqSim($("#deskSim"), {
    id: "meja", title: "Set simulasi meja murid", start: "Papan meja retak. Mulakan dengan langkah keselamatan.", done: "Meja stabil, rata dan selamat digunakan.",
    steps: [
      { t: "🥽 Pakai gogal & sarung tangan", hint: "Keselamatan diri dahulu — habuk kayu boleh mencederakan mata.", why: "PPE dipakai." },
      { t: "🪛 Tanggalkan skru dan papan lama", hint: "Papan lama perlu dibuang dahulu.", why: "Papan lama ditanggalkan." },
      { t: "📏 Ukur & tanda papan baharu ikut ukuran asal", hint: "Ukur sebelum memotong.", why: "Papan baharu ditanda dengan pensel & sesiku L." },
      { t: "🪚 Potong papan baharu mengikut tanda", hint: "Papan perlu dipotong ikut saiz dahulu.", why: "Papan dipotong — jari jauh dari mata gergaji." },
      { t: "🔋 Buat lubang pandu untuk skru", hint: "Lubang pandu memudahkan skru masuk tanpa membelah kayu.", why: "Lubang pandu siap digerudi." },
      { t: "🔩 Pasang papan baharu menggunakan skru", hint: "Sekarang papan boleh dipasang.", why: "Papan dipasang dengan kukuh." },
      { t: "🟫 Isi lubang skru dengan dempul kayu & biar kering", hint: "Tutup lubang skru sebelum kemasan.", why: "Lubang skru ditutup dempul." },
      { t: "📄 Gosok permukaan & tepi dengan kertas pasir", hint: "Permukaan perlu licin sebelum disyelek.", why: "Permukaan licin." },
      { t: "🖌️ Sapu syelek di kawasan terbuka & biar kering", hint: "Kemasan dibuat selepas permukaan licin.", why: "Syelek melindungi & mencantikkan kayu." },
      { t: "📐 Periksa kerataan & kestabilan meja", hint: "Ujian kefungsian dibuat paling akhir.", why: "Meja rata dan stabil!" }
    ],
    art(s) {
      let g = `<svg viewBox="0 0 600 300"><rect y="270" width="600" height="30" fill="#d9cdb8" opacity=".6"/>`;
      g += `<rect x="170" y="140" width="12" height="130" fill="#607d8b"/><rect x="418" y="140" width="12" height="130" fill="#607d8b"/><rect x="170" y="200" width="260" height="8" fill="#78909c"/><rect x="176" y="132" width="248" height="10" fill="#78909c"/>`;
      const boardY = s >= 6 ? 112 : 112;
      if (s < 2) g += `<rect x="150" y="${boardY}" width="300" height="22" rx="3" fill="#c49a6c" stroke="#8b5a2b"/><path d="M230 112 l20 10 l-10 6 l30 6" stroke="#5d4037" stroke-width="2.5" fill="none"/><circle cx="170" cy="123" r="4" fill="#616161"/><circle cx="430" cy="123" r="4" fill="#616161"/>`;
      if (s === 2) g += `<g style="animation:pop .3s" transform="translate(40 40) rotate(-12)"><rect width="300" height="22" rx="3" fill="#c49a6c" stroke="#8b5a2b" opacity=".6"/></g><text x="300" y="80" text-anchor="middle" font-size="12" fill="currentColor">papan lama dibuang</text>`;
      if (s >= 3 && s < 6) {
        g += `<rect x="140" y="40" width="${s >= 4 ? 300 : 340}" height="22" rx="2" fill="#deb887" stroke="#a0522d" style="animation:pop .3s"/>`;
        if (s === 3) g += `<line x1="440" y1="34" x2="440" y2="68" stroke="#e53935" stroke-width="2" stroke-dasharray="4 3"/><rect x="140" y="70" width="300" height="10" fill="#fbc02d"/><text x="290" y="96" text-anchor="middle" font-size="11" fill="currentColor">pita pengukur & tanda pensel</text>`;
        if (s === 4) g += `<text x="470" y="58" font-size="26">🪚</text>`;
        if (s === 5) g += `<circle cx="160" cy="51" r="3" fill="#5d4037"/><circle cx="420" cy="51" r="3" fill="#5d4037"/><circle cx="290" cy="51" r="3" fill="#5d4037"/>`;
      }
      if (s >= 6) {
        const shine = s >= 9;
        g += `<rect x="150" y="${boardY}" width="300" height="22" rx="3" fill="${shine ? "#b5651d" : s >= 8 ? "#e3c08d" : "#deb887"}" stroke="#a0522d" style="animation:pop .3s"/>`;
        if (shine) g += `<rect x="160" y="${boardY + 3}" width="120" height="4" rx="2" fill="#fff" opacity=".5"/>`;
        const sc = s >= 7 ? "#c49a6c" : "#616161";
        [170, 300, 430].forEach(x => g += `<circle cx="${x}" cy="${boardY + 11}" r="4" fill="${sc}"/>`);
        if (s === 8) g += `<text x="470" y="100" font-size="24">📄</text><text x="300" y="${boardY - 8}" text-anchor="middle" font-size="12" fill="currentColor">~ licin ~</text>`;
        if (s === 9) g += `<text x="470" y="100" font-size="24">🖌️</text>`;
        if (s >= 10) g += `<g style="animation:pop .3s"><rect x="230" y="${boardY - 22}" width="140" height="18" rx="9" fill="#ffee58" stroke="#f9a825"/><rect x="290" y="${boardY - 19}" width="20" height="12" rx="6" fill="#aed581" stroke="#689f38"/></g><text x="300" y="250" text-anchor="middle" font-size="16" font-weight="800" fill="#14945a">✔ Rata & stabil</text>`;
      }
      if (s >= 1) g += `<text x="40" y="40" font-size="28">🥽</text>`;
      return g + `</svg>`;
    }
  });

  /* ----- Tujuh aturan ----- */
  const seven = TD.makeSortable($("#sevenList")); seven.shuffle();
  $("#sevenShuffle").onclick = () => { seven.shuffle(); $("#sevenStatus").className = "status"; $("#sevenStatus").textContent = "Dikocok semula."; };
  $("#sevenCheck").onclick = () => {
    const n = seven.check(["1", "2", "3", "4", "5", "6", "7"]); const s = $("#sevenStatus");
    s.className = "status " + (n === 7 ? "ok" : "warn"); s.textContent = n === 7 ? "🏆 Tepat sekali! Urutan proses baik pulih betul." : `${n}/7 di kedudukan betul. Baiki yang merah.`;
    TD.beep(n === 7 ? "win" : "bad"); if (n === 7) TD.confetti(40);
  };

  /* =========================================================
     10. KOS BAHAN
     ========================================================= */
  const PRESET = {
    plag: [["Plag 3 pin 13 Ampere", 1, "unit", 5.00], ["Kabel 3 teras berpenebat PVC", 1, "meter", 4.50]],
    paip: [["Paip PVC 20 mm", 1, "meter", 3.50], ["Soket penyambung PVC", 2, "unit", 1.20], ["Simen pelarut PVC", 1, "tin kecil", 6.90], ["Kertas pasir", 1, "keping", 1.00]],
    meja: [["Papan lapis 12 mm (saiz meja)", 1, "keping", 18.00], ["Skru kayu 1 inci", 8, "unit", 0.15], ["Dempul kayu", 1, "tiub", 5.50], ["Kertas pasir", 2, "keping", 1.00], ["Syelek kayu", 1, "botol kecil", 8.90]],
    kosong: [["", 1, "unit", 0]]
  };
  let costRows = [], costTouched = false;
  function costLoad(p) { costRows = PRESET[p].map(r => r.slice()); costDraw(); }
  function costDraw() {
    const tb = $("#costTable tbody");
    tb.innerHTML = costRows.map((r, i) => `<tr><td>${i + 1}</td><td><input type="text" data-i="${i}" data-c="0" value="${r[0]}"></td><td style="width:90px"><input type="number" min="0" step="1" data-i="${i}" data-c="1" value="${r[1]}"></td>
      <td style="width:110px"><input type="text" data-i="${i}" data-c="2" value="${r[2]}"></td><td style="width:120px"><input type="number" min="0" step="0.01" data-i="${i}" data-c="3" value="${(+r[3]).toFixed(2)}"></td>
      <td class="mono" data-sum="${i}">${(r[1] * r[3]).toFixed(2)}</td><td><button class="icon-btn" style="width:30px;height:30px" data-del="${i}" aria-label="Padam baris">🗑</button></td></tr>`).join("");
    $$("input", tb).forEach(inp => inp.oninput = () => { const i = +inp.dataset.i, c = +inp.dataset.c; costRows[i][c] = c === 1 || c === 3 ? (+inp.value || 0) : inp.value;
      tb.querySelector(`[data-sum="${i}"]`).textContent = (costRows[i][1] * costRows[i][3]).toFixed(2); costTotal(); if (!costTouched) { costTouched = true; mark("kos"); } repDraw(); });
    $$("[data-del]", tb).forEach(b => b.onclick = () => { costRows.splice(+b.dataset.del, 1); costDraw(); });
    costTotal(); repDraw();
  }
  function costTotal() { $("#costTotal").textContent = "RM " + costRows.reduce((s, r) => s + r[1] * r[3], 0).toFixed(2); }
  $$("#costPreset .btn").forEach(b => b.onclick = () => { $$("#costPreset .btn").forEach(x => x.classList.add("soft")); b.classList.remove("soft"); costLoad(b.dataset.p); });
  $("#costAdd").onclick = () => { costRows.push(["", 1, "unit", 0]); costDraw(); };
  $("#costCsv").onclick = () => {
    const rows = [["Bil", "Bahan", "Kuantiti", "Unit", "Kos seunit (RM)", "Jumlah (RM)"]].concat(costRows.map((r, i) => [i + 1, r[0], r[1], r[2], (+r[3]).toFixed(2), (r[1] * r[3]).toFixed(2)]));
    rows.push(["", "JUMLAH", "", "", "", costRows.reduce((s, r) => s + r[1] * r[3], 0).toFixed(2)]);
    TD.download("anggaran-kos.csv", "﻿" + rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n"), "text/csv;charset=utf-8");
  };

  /* =========================================================
     11. SENARAI SEMAK & LAPORAN
     ========================================================= */
  $$(".fc").forEach(c => c.onchange = () => { const n = $$(".fc:checked").length; const s = $("#fcStatus");
    s.className = "status" + (n === 9 ? " ok" : ""); s.textContent = n === 9 ? "✅ Semua aspek berjaya — rumusan: kerja baik pulih BERJAYA dan selamat digunakan." : `${n}/9 aspek berjaya.`; });
  const esc = s => String(s || "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function repHTML() {
    const f = $("#repForm"), v = n => f.elements[n].value;
    const list = n => v(n).split("\n").filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("");
    const tot = costRows.reduce((s, r) => s + r[1] * r[3], 0);
    return `<h2>LAPORAN KERJA BAIK PULIH:<br>${esc(v("tajuk")).toUpperCase()}</h2>
      <p><b>Nama murid/kumpulan:</b> ${esc(v("nama")) || "…"} &nbsp; <b>Kelas:</b> ${esc(v("kelas")) || "…"} &nbsp; <b>Tarikh:</b> ${new Date().toLocaleDateString("ms-MY")}</p>
      <h4>PENGENALAN</h4><p>${esc(v("pengenalan"))}</p><h4>OBJEKTIF BAIK PULIH</h4><p>${esc(v("objektif"))}</p>
      <h4>SENARAI ALATAN</h4><ol>${list("alatan")}</ol>
      <h4>SENARAI BAHAN & KOS BAHAN</h4><table style="width:100%;border-collapse:collapse"><tr><th>Bil.</th><th>Bahan</th><th>Kuantiti</th><th>Kos seunit (RM)</th><th>Jumlah (RM)</th></tr>
      ${costRows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r[0])}</td><td>${r[1]} ${esc(r[2])}</td><td>${(+r[3]).toFixed(2)}</td><td>${(r[1] * r[3]).toFixed(2)}</td></tr>`).join("")}
      <tr><td colspan="4" style="text-align:right"><b>Jumlah</b></td><td><b>${tot.toFixed(2)}</b></td></tr></table>
      <h4>LANGKAH-LANGKAH BAIK PULIH</h4><ol>${list("langkah")}</ol><h4>HASIL BAIK PULIH</h4><p>${esc(v("hasil"))}</p>
      <h4>CABARAN DIHADAPI</h4><p>${esc(v("cabaran")) || "-"}</p><h4>CADANGAN INOVASI</h4><p>${esc(v("inovasi")) || "-"}</p>
      <h4>KESIMPULAN</h4><p>${esc(v("kesimpulan"))}</p><h4>LAMPIRAN</h4><p><i>(Sertakan gambar sebelum & selepas baik pulih, resit pembelian dan dokumen berkaitan.)</i></p>`;
  }
  function repDraw() { if ($("#repForm")) $("#repPreview").innerHTML = repHTML(); }
  $("#repForm").addEventListener("input", repDraw);
  $("#repDoc").onclick = () => {
    const html = `<html><head><meta charset="utf-8"><style>body{font-family:'Times New Roman';font-size:12pt}td,th{border:1px solid #999;padding:4px}h2{text-align:center}</style></head><body>${repHTML()}</body></html>`;
    TD.download("laporan-baik-pulih.doc", "﻿" + html, "application/msword"); mark("laporan");
  };
  $("#repPrint").onclick = () => {
    const w = window.open("", "_blank"); if (!w) return TD.toast("Benarkan tetingkap timbul untuk mencetak.");
    w.document.write(`<html><head><title>Laporan Baik Pulih</title><style>body{font-family:'Times New Roman';max-width:760px;margin:30px auto;font-size:12pt}td,th{border:1px solid #999;padding:4px}h2{text-align:center}</style></head><body>${repHTML()}</body></html>`);
    w.document.close(); w.focus(); setTimeout(() => w.print(), 300); mark("laporan");
  };
  costLoad("plag");

  /* =========================================================
     12. KUIZ
     ========================================================= */
  TD.Quiz($("#quizBox"), [
    { q: "Apakah kaitan kerja baik pulih dengan kelestarian?", o: ["Peralatan rosak boleh digunakan semula, mengurangkan sisa", "Membeli peralatan baharu setiap kali rosak", "Membuang peralatan ke tapak pelupusan", "Menggunakan lebih banyak tenaga elektrik"], a: 0, e: "Baik pulih memanjangkan jangka hayat peralatan dan mengurangkan sisa." },
    { q: "Tiga langkah mengenal pasti kerosakan ialah…", o: ["Lihat → Nilai → Lapor", "Lapor → Lihat → Baiki", "Beli → Pasang → Uji", "Nilai → Buang → Lapor"], a: 0, e: "Lihat keadaan fizikal, nilai jenis kerosakan, lapor/catat pemerhatian." },
    { q: "Ciri borang digital yang baik ialah…", o: ["Tidak meminta maklumat peribadi yang tidak perlu", "Meminta nombor kad pengenalan murid", "Tiada medan wajib", "Susun atur yang padat dan panjang"], a: 0, e: "Borang yang baik selamat, ringkas, jelas dan ada medan wajib untuk maklumat penting." },
    { q: "Aplikasi yang paling sesuai untuk menganalisis data kerosakan dan menghasilkan carta ialah…", o: ["Hamparan elektronik (cth. Google Sheets)", "Pemprosesan kata", "Perisian audio", "Pelayar web"], a: 0, e: "DSKP menetapkan analisis menggunakan aplikasi hamparan elektronik." },
    { q: "Dalam plag 3 pin, wayar berwarna COKLAT ialah wayar…", o: ["Hidup (L)", "Neutral (N)", "Bumi (E)", "Fius"], a: 0, e: "Coklat = hidup, biru = neutral, hijau-kuning = bumi." },
    { q: "Wayar hijau-kuning disambungkan ke tamatan…", o: ["Bumi (E) di bahagian atas", "Neutral di kiri", "Hidup di kanan", "Fius"], a: 0, e: "Wayar bumi mengalirkan arus bocor ke bumi untuk melindungi pengguna." },
    { q: "Mengapa membalut fius dengan kerajang aluminium berbahaya?", o: ["Kerajang tidak putus apabila arus berlebihan → risiko kebakaran", "Kerajang menjadikan peralatan lebih jimat", "Kerajang menghalang arus mengalir", "Tiada bahaya"], a: 0, e: "Fius direka untuk putus bagi melindungi litar; kerajang menghilangkan perlindungan itu." },
    { q: "Apakah fungsi pena ujian?", o: ["Menguji kehadiran arus elektrik", "Menanggalkan penebat wayar", "Mengetatkan skru", "Memotong wayar"], a: 0, e: "Lampu indikator menyala jika ada arus — gunakan di bawah pengawasan guru." },
    { q: "Langkah keselamatan PERTAMA sebelum membaiki paip bocor ialah…", o: ["Tutup injap utama bekalan air", "Sapukan simen pelarut", "Potong paip", "Buka pili"], a: 0, e: "Hentikan bekalan air untuk elak tekanan tinggi dan banjir." },
    { q: "Alat yang digunakan untuk meratakan tepi paip PVC selepas dipotong ialah…", o: ["Kikir separuh bulat", "Tukul kuku kambing", "Pena ujian", "Playar muncung tirus"], a: 0, e: "Kikir separuh bulat melicinkan permukaan rata dan melengkung." },
    { q: "Mengapa lubang pandu dibuat sebelum memasang skru pada papan meja?", o: ["Memudahkan skru masuk dan elak kayu terbelah", "Supaya meja lebih berat", "Untuk menyapu syelek", "Untuk mengukur papan"], a: 0, e: "Lubang pandu membimbing skru dan mengurangkan risiko kayu pecah." },
    { q: "Peralatan yang menelan kos RM5.00 seunit, 2 unit, dan kabel RM4.50 × 1 meter. Jumlah kos ialah…", o: ["RM14.50", "RM9.50", "RM10.00", "RM19.00"], a: 0, e: "(2 × 5.00) + (1 × 4.50) = 10.00 + 4.50 = RM14.50." },
    { q: "Manakah BUKAN kandungan laporan kerja baik pulih menurut DSKP?", o: ["Nombor telefon ibu bapa", "Objektif baik pulih", "Kos bahan", "Cadangan inovasi"], a: 0, e: "Laporan: nama, pengenalan, objektif, alat & bahan, kos, langkah, hasil, cabaran, inovasi, kesimpulan, lampiran." },
    { q: "Inovasi Sistem Akuaponik Dinding Interaktif menggabungkan bidang…", o: ["Elektrik, perpaipan dan perabot", "Elektrik sahaja", "Perabot sahaja", "Makanan dan pengaturcaraan"], a: 0, e: "Lampu & sensor (elektrik), pam & paip (perpaipan), rak (perabot)." }
  ], { page: PAGE, id: "p1quiz", sec: "kuiz" });
})();
