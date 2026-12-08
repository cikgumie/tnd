/* =========================================================
   TekDigi T1 — skrip bersama (navigasi, tema, kemajuan, kuiz,
   seret & lepas, susun urutan, glosari)
   ========================================================= */
(function () {
  "use strict";

  /* ---------- storan selamat ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("tekdigi:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("tekdigi:" + k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  };

  /* ---------- tema & pilihan paparan ---------- */
  const root = document.documentElement;
  const savedTheme = store.get("theme", "light");
  root.setAttribute("data-theme", savedTheme === "dark" ? "dark" : "light");

  const T1_MODULES = [
    { href: "projek1.html", label: "Projek 1: Penyiasat Muda", sub: "Teknologi Kelestarian (Baik Pulih)", icon: "🔧", color: "var(--p1)", soft: "var(--p1-soft)", border: "var(--p1-border)" },
    { href: "projek2.html", label: "Projek 2: Promo Saji", sub: "Teknologi Makanan & Promosi", icon: "🥪", color: "var(--p2)", soft: "var(--p2-soft)", border: "var(--p2-border)" },
    { href: "projek3.html", label: "Projek 3: Adiwira Digital", sub: "Pengaturcaraan & Pembangunan Game", icon: "🎮", color: "var(--p3)", soft: "var(--p3-soft)", border: "var(--p3-border)" },
    { divider: true },
    { href: "ai.html", label: "Misi AI", sub: "Kecerdasan Buatan & Prompt", icon: "🤖", color: "var(--ai)", soft: "var(--ai-soft)", border: "var(--ai-border)" }
  ];

  function header() {
    const here = (location.pathname.split("/").pop() || "index.html");
    const isT1Active = ["projek1.html", "projek2.html", "projek3.html", "ai.html"].includes(here);

    const t1ItemsHtml = T1_MODULES.map(m => {
      if (m.divider) return '<div class="dropdown-divider"></div>';
      const active = m.href === here ? "active" : "";
      return `<a href="${m.href}" class="dropdown-item ${active}">
        <span class="item-icon" style="background:${m.soft}; color:${m.color}; border-color:${m.border};">${m.icon}</span>
        <div class="item-text">
          <b>${m.label}</b>
          <span class="small muted">${m.sub}</span>
        </div>
      </a>`;
    }).join("");

    const el = document.createElement("header");
    el.className = "topbar";
    el.innerHTML = `<div class="topbar-in">
      <a class="logo" href="index.html">
        <span class="logo-mark">TD</span>
        <span>TekDigi <span style="font-weight:800; color:var(--accent)">T1</span></span>
      </a>
      <button class="icon-btn menu-btn" aria-label="Menu" id="menuBtn">☰</button>
      <nav class="nav" id="mainNav">
        <a href="index.html" class="${here === "index.html" ? "active" : ""}">Utama</a>
        <div class="nav-dropdown" id="t1Dropdown">
          <button class="nav-dropdown-btn ${isT1Active ? "active" : ""}" id="t1DropdownBtn" aria-expanded="false" aria-haspopup="true">
            <span>Tingkatan 1</span>
            <span class="dropdown-arrow">▾</span>
          </button>
          <div class="nav-dropdown-menu" id="t1Menu">
            <div class="dropdown-header">
              <span class="small muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em;">Modul KSSM Tingkatan 1</span>
            </div>
            ${t1ItemsHtml}
          </div>
        </div>
        <a href="sumber.html" class="${here === "sumber.html" ? "active" : ""}">Sumber</a>
        <a href="guru.html" class="${here === "guru.html" ? "active" : ""}">Sudut Guru</a>
      </nav>
      <div class="tools">
        <button class="icon-btn" id="glBtn" title="Glosari Istilah" aria-label="Glosari">📖</button>
        <button class="icon-btn" id="txtBtn" title="Saiz Teks Besar" aria-label="Besarkan teks">A+</button>
        <button class="icon-btn" id="guruBtn" title="Mod Guru" aria-label="Mod Guru">🎓</button>
        <button class="icon-btn" id="themeBtn" title="Tukar Tema (Cerah / Gelap)" aria-label="Tukar tema">🌓</button>
      </div></div>`;
    document.body.prepend(el);

    const dropdown = document.getElementById("t1Dropdown");
    const dropdownBtn = document.getElementById("t1DropdownBtn");
    dropdownBtn.onclick = (e) => {
      e.stopPropagation();
      const open = dropdown.classList.toggle("open");
      dropdownBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };

    document.addEventListener("click", (e) => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove("open");
        dropdownBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.getElementById("menuBtn").onclick = () => document.getElementById("mainNav").classList.toggle("open");
    document.getElementById("themeBtn").onclick = () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      const t = isDark ? "light" : "dark";
      root.setAttribute("data-theme", t); store.set("theme", t);
      toast(t === "light" ? "☀️ Mod Cerah Diaktifkan" : "🌙 Mod Gelap Diaktifkan");
    };
    document.getElementById("txtBtn").onclick = () => {
      document.body.classList.toggle("big-text"); store.set("big", document.body.classList.contains("big-text"));
    };
    document.getElementById("guruBtn").onclick = () => {
      document.body.classList.toggle("guru");
      const on = document.body.classList.contains("guru");
      store.set("guru", on);
      toast(on ? "🎓 Mod Guru AKTIF — nota guru dipaparkan" : "Mod Murid — nota guru disembunyikan");
    };
    document.getElementById("glBtn").onclick = openGlossary;
    if (store.get("big", false)) document.body.classList.add("big-text");
    if (store.get("guru", false)) document.body.classList.add("guru");
  }

  function footer() {
    const f = document.createElement("footer");
    f.innerHTML = `<div class="wrap">
      <div class="row" style="justify-content:space-between">
        <div><b>TekDigi T1</b> — Laman pembelajaran interaktif Teknologi dan Digital Tingkatan 1 (KSSM, DSKP 2025).</div>
        <div class="row"><button class="btn sm gray" id="resetProg">Set semula kemajuan</button></div>
      </div>
      <p class="small mt">Kandungan disusun berdasarkan Dokumen Kurikulum (DSKP) dan buku teks Teknologi dan Digital Tingkatan 1 untuk tujuan pengajaran dan pembelajaran. Semua ilustrasi dan simulasi dilukis semula. Kemajuan murid disimpan dalam pelayar peranti ini sahaja.</p>
    </div>`;
    document.body.append(f);
    f.querySelector("#resetProg").onclick = () => {
      if (confirm("Padam semua rekod kemajuan pada peranti ini?")) {
        try { Object.keys(localStorage).filter(k => k.startsWith("tekdigi:prog")).forEach(k => localStorage.removeItem(k)); } catch (e) {}
        location.reload();
      }
    };
  }

  /* ---------- toast & konfeti ---------- */
  let toastEl, toastT;
  function toast(msg, ms) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; document.body.append(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), ms || 2600);
  }
  function confetti(n) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#e8820c", "#1e9e5a", "#6b3fd6", "#2f5bea", "#f2c94c", "#e84a5f"];
    for (let i = 0; i < (n || 80); i++) {
      const c = document.createElement("div"); c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw"; c.style.background = colors[i % colors.length];
      document.body.append(c);
      const dx = (Math.random() - .5) * 300, rot = Math.random() * 720;
      c.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${dx}px, ${innerHeight + 40}px) rotate(${rot}deg)` }],
        { duration: 1800 + Math.random() * 1400, easing: "cubic-bezier(.2,.6,.4,1)" }).onfinish = () => c.remove();
    }
  }

  /* ---------- bunyi ringkas (Web Audio) ---------- */
  let actx;
  function beep(type) {
    if (store.get("mute", false)) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      const map = { ok: [660, 880], bad: [220, 160], tick: [520, 520], win: [523, 1047] };
      const [f1, f2] = map[type] || map.tick;
      o.frequency.setValueAtTime(f1, actx.currentTime);
      o.frequency.exponentialRampToValueAtTime(f2, actx.currentTime + .15);
      o.type = type === "bad" ? "sawtooth" : "sine";
      g.gain.setValueAtTime(.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .25);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .26);
    } catch (e) { /* tiada audio */ }
  }

  /* ---------- kemajuan ---------- */
  const progress = {
    key(page) { return "prog:" + page; },
    get(page) { return store.get(this.key(page), {}); },
    mark(page, id) {
      const p = this.get(page); if (p[id]) return; p[id] = Date.now(); store.set(this.key(page), p);
      const a = document.querySelector(`.subnav a[href="#${id}"]`); if (a) a.classList.add("done");
      updateBars();
    },
    count(page) { return Object.keys(this.get(page)).length; }
  };
  function updateBars() {
    document.querySelectorAll("[data-prog]").forEach(el => {
      const page = el.dataset.prog, total = +el.dataset.total || 1;
      const n = Math.min(progress.count(page), total);
      const bar = el.querySelector(".prog-bar span"); if (bar) bar.style.width = (n / total * 100) + "%";
      const t = el.querySelector(".prog-txt"); if (t) t.textContent = `${n}/${total} aktiviti`;
    });
  }
  function initSubnavDone() {
    const page = document.body.dataset.page; if (!page) return;
    const p = progress.get(page);
    Object.keys(p).forEach(id => { const a = document.querySelector(`.subnav a[href="#${id}"]`); if (a) a.classList.add("done"); });
  }

  /* ---------- tab & flip ---------- */
  function initTabs(scope) {
    (scope || document).querySelectorAll("[data-tabs]").forEach(group => {
      const tabs = group.querySelectorAll(":scope > .tabs .tab");
      const panels = group.querySelectorAll(":scope > .tab-panel");
      tabs.forEach((t, i) => t.onclick = () => {
        tabs.forEach(x => x.classList.remove("on")); panels.forEach(x => x.classList.remove("on"));
        t.classList.add("on"); panels[i] && panels[i].classList.add("on");
      });
    });
  }
  function initFlips(scope) {
    (scope || document).querySelectorAll(".flip").forEach(f => {
      f.setAttribute("tabindex", "0");
      const tog = () => { f.classList.toggle("on"); const pg = f.closest("[data-flipgroup]");
        if (pg && pg.querySelectorAll(".flip.on").length === pg.querySelectorAll(".flip").length && document.body.dataset.page) progress.mark(document.body.dataset.page, pg.dataset.flipgroup); };
      f.onclick = tog; f.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } };
    });
  }

  /* ---------- seret & lepas (tetikus + sentuh) ----------
     makeDraggable(el, {onDrop(el, target) -> true|false|undefined, targets: selector}) */
  function makeDraggable(el, opt) {
    let sx, sy, ox, oy, moving = false, over = null, ph;
    el.addEventListener("pointerdown", e => {
      if (el.classList.contains("placed") || e.button > 0) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; moving = true;
      ph = document.createElement(el.tagName === "LI" ? "li" : "span");
      ph.style.cssText = `display:inline-block;width:${r.width}px;height:${r.height}px;visibility:hidden`;
      el.parentNode.insertBefore(ph, el);
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
      el.style.position = "fixed"; el.style.left = ox + "px"; el.style.top = oy + "px"; el.style.width = r.width + "px";
      el.style.margin = "0";
    });
    el.addEventListener("pointermove", e => {
      if (!moving) return;
      el.style.left = (ox + e.clientX - sx) + "px"; el.style.top = (oy + e.clientY - sy) + "px";
      el.style.visibility = "hidden";
      const t = document.elementFromPoint(e.clientX, e.clientY);
      el.style.visibility = "";
      const tgt = t && t.closest(opt.targets || ".drop");
      if (over && over !== tgt) over.classList.remove("over");
      over = tgt; if (over) over.classList.add("over");
    });
    const end = e => {
      if (!moving) return; moving = false;
      el.classList.remove("dragging");
      el.style.position = ""; el.style.left = ""; el.style.top = ""; el.style.width = ""; el.style.margin = "";
      if (ph) { ph.remove(); ph = null; }
      if (over) over.classList.remove("over");
      if (over && opt.onDrop) opt.onDrop(el, over, e);
      over = null;
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  /* ---------- senarai susun (sortable) dengan butang naik/turun untuk kebolehcapaian ---------- */
  function makeSortable(ul) {
    let drag = null, startY = 0;
    const lis = () => [...ul.children];
    const renumber = () => lis().forEach((li, i) => { const n = li.querySelector(".n"); if (n) n.textContent = i + 1; });
    lis().forEach(li => {
      if (!li.querySelector(".mv")) {
        const mv = document.createElement("span"); mv.className = "mv";
        mv.innerHTML = `<button type="button" aria-label="Naik">▲</button><button type="button" aria-label="Turun">▼</button>`;
        li.append(mv);
        mv.children[0].onclick = e => { e.stopPropagation(); const p = li.previousElementSibling; if (p) ul.insertBefore(li, p); clear(); renumber(); };
        mv.children[1].onclick = e => { e.stopPropagation(); const n = li.nextElementSibling; if (n) ul.insertBefore(n, li); clear(); renumber(); };
      }
      li.addEventListener("pointerdown", e => {
        if (e.target.closest("button")) return;
        drag = li; startY = e.clientY; li.classList.add("ghost"); li.setPointerCapture(e.pointerId); clear();
      });
      li.addEventListener("pointermove", e => {
        if (drag !== li) return;
        const after = lis().find(x => { if (x === li) return false; const r = x.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
        if (after) ul.insertBefore(li, after); else ul.append(li);
        renumber();
      });
      const up = () => { if (drag === li) { li.classList.remove("ghost"); drag = null; } };
      li.addEventListener("pointerup", up); li.addEventListener("pointercancel", up);
    });
    function clear() { lis().forEach(x => x.classList.remove("right", "wrong")); }
    renumber();
    return {
      order: () => lis().map(li => li.dataset.k),
      check(correct) {
        let ok = 0; lis().forEach((li, i) => { const r = li.dataset.k === correct[i]; li.classList.toggle("right", r); li.classList.toggle("wrong", !r); if (r) ok++; });
        return ok;
      },
      shuffle() { const a = lis(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } a.forEach(x => ul.append(x)); clear(); renumber(); }
    };
  }
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------- enjin kuiz ----------
     Quiz(el, questions[{q, o:[], a:index, e:"penerangan"}], {page, id}) */
  function Quiz(el, qs, meta) {
    let i = 0, score = 0, order = shuffle(qs);
    const best = () => store.get("quiz:" + meta.id, null);
    function render() {
      if (i >= order.length) return finish();
      const q = order[i];
      const opts = q.o.map((t, k) => ({ t, k }));
      const so = q.keep ? opts : shuffle(opts);
      el.innerHTML = `<div class="quiz">
        <div class="row" style="justify-content:space-between"><span class="pill">Soalan ${i + 1} / ${order.length}</span><span class="small muted">Skor: ${score}</span></div>
        <div class="q-progress mt"><span style="width:${i / order.length * 100}%"></span></div>
        <div class="q-text">${q.q}</div>
        <div class="q-opts">${so.map(o => `<button class="q-opt" data-k="${o.k}">${o.t}</button>`).join("")}</div>
        <div class="q-after"></div></div>`;
      el.querySelectorAll(".q-opt").forEach(b => b.onclick = () => {
        const k = +b.dataset.k, right = k === q.a;
        el.querySelectorAll(".q-opt").forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add("right"); });
        if (!right) b.classList.add("wrong"); else score++;
        beep(right ? "ok" : "bad");
        el.querySelector(".q-after").innerHTML = `<div class="q-explain">${right ? "✅ Betul! " : "❌ Kurang tepat. "}${q.e || ""}</div>
          <div class="row mt"><button class="btn">${i + 1 < order.length ? "Soalan seterusnya →" : "Lihat keputusan"}</button></div>`;
        el.querySelector(".q-after .btn").onclick = () => { i++; render(); };
      });
    }
    function finish() {
      const pct = Math.round(score / order.length * 100);
      const prev = best(); if (prev === null || pct > prev) store.set("quiz:" + meta.id, pct);
      if (pct >= 60 && meta.page) progress.mark(meta.page, meta.sec || "kuiz");
      if (pct >= 80) { confetti(); beep("win"); }
      const msg = pct >= 80 ? "Cemerlang! Anda menguasai topik ini. 🏆" : pct >= 60 ? "Bagus! Ulang kaji sedikit lagi. 👍" : "Jangan putus asa — baca semula nota dan cuba lagi. 💪";
      el.innerHTML = `<div class="quiz center"><div class="q-score">${pct}%</div><p><b>${score} / ${order.length}</b> betul. ${msg}</p>
        <p class="small muted">Skor terbaik: ${Math.max(pct, prev || 0)}%</p><button class="btn">Cuba lagi</button></div>`;
      el.querySelector(".btn").onclick = () => { i = 0; score = 0; order = shuffle(qs); render(); };
    }
    render();
  }

  /* ---------- glosari ---------- */
  const GLOSARI = [
    ["algoritma", "Siri langkah tersusun dan logik untuk menyelesaikan masalah atau melaksanakan tugas."],
    ["aliran permainan (game flow)", "Urutan perjalanan permainan dari mula hingga tamat, contohnya menu utama → tahap 1 → tamat → main semula."],
    ["antara muka pengguna (UI)", "Reka bentuk visual seperti menu, ikon dan butang yang digunakan pemain."],
    ["beretika", "Menggunakan teknologi seperti AI dan internet berdasarkan nilai moral dan prinsip yang betul."],
    ["borang digital", "Borang elektronik (cth. Google Forms, Microsoft Forms) untuk mengumpul dan merekod maklumat."],
    ["carta alir", "Gambar rajah bersimbol piawai yang menunjukkan logik dan urutan sesuatu atur cara."],
    ["dokumen pustaka", "Dokumen rujukan teknikal dan panduan pengendalian sesuatu permainan."],
    ["enjin permainan (game engine)", "Perisian untuk mencipta dan menggabungkan grafik, logik, bunyi dan interaktiviti permainan (cth. Scratch, Godot, Unity)."],
    ["gaya permainan (game play)", "Cara pemain berinteraksi dalam permainan termasuk cabaran, strategi dan misi."],
    ["hamparan elektronik", "Perisian seperti Microsoft Excel, Google Sheets, WPS Spreadsheet atau LibreOffice Calc."],
    ["input", "Data atau arahan yang dimasukkan melalui peranti seperti papan kekunci dan tetikus."],
    ["inovasi", "Memperkenalkan sesuatu yang baharu atau menambah baik yang sedia ada supaya lebih berkualiti dan berkesan."],
    ["interaktif", "Pengaliran maklumat dua hala yang berterusan antara pengguna dengan sistem."],
    ["kecerdasan buatan (AI)", "Keupayaan komputer meniru cara manusia berfikir: membuat keputusan, mengenal corak, memahami bahasa."],
    ["kelestarian", "Keupayaan memelihara sumber supaya tidak habis atau rosak dan boleh digunakan untuk generasi akan datang."],
    ["keselamatan makanan", "Keadaan makanan yang bebas daripada bahaya dan pencemaran fizikal, kimia dan biologi."],
    ["makanan sihat", "Makanan yang membekalkan nutrien mencukupi serta mengehadkan lemak, gula dan garam."],
    ["manual pengguna", "Panduan langkah demi langkah untuk memasang, menggunakan atau menyelenggara produk."],
    ["media kreatif digital", "Media seperti video, animasi, AR, VR, podcast dan poster digital untuk menyampaikan maklumat secara kreatif."],
    ["mekanik permainan (game mechanics)", "Peraturan dan sistem yang mengawal tindakan pemain (cth. nyawa, mata, kawalan)."],
    ["membaik pulih", "Membaiki dan memulihkan sesuatu yang rosak supaya boleh berfungsi semula."],
    ["nyahpepijat (debug)", "Proses mengesan dan membetulkan ralat (pepijat) dalam kod."],
    ["pelancaran", "Peringkat produk atau permainan yang siap dibuka secara rasmi kepada pengguna."],
    ["pencemaran silang", "Pemindahan bakteria, bahan kimia atau alergen dari satu sumber ke makanan lain yang selamat."],
    ["pengalaman pengguna (UX)", "Tahap kepuasan, emosi dan persepsi pengguna semasa menggunakan produk."],
    ["pengaturcaraan", "Proses menulis, menguji dan menyelenggara kod arahan supaya komputer melaksanakan fungsi."],
    ["perisian", "Program atau arahan elektronik yang mengarahkan komputer melaksanakan tugas."],
    ["perkakasan", "Komponen fizikal seperti komputer, monitor, fon kepala dan pen digital."],
    ["prompt", "Arahan atau soalan yang diberikan kepada sistem AI untuk melaksanakan tugas."],
    ["pseudokod", "Penerangan algoritma dalam bahasa mudah berstruktur (MULA, PAPAR, JIKA, SELAGI, TAMAT)."],
    ["sanitasi makanan", "Semua langkah memastikan kebersihan dan keselamatan makanan dari pengeluaran hingga dihidang."],
    ["seimbang", "Gabungan makanan yang membekalkan nutrien dalam nisbah yang sesuai (konsep Suku-Suku Separuh)."],
    ["sederhana", "Mengambil makanan dalam kuantiti yang tidak berlebihan, mengawal gula, garam dan lemak."],
    ["teknologi", "Penggunaan ilmu sains untuk mencipta alat, sistem atau kaedah yang menyelesaikan masalah dan memudahkan urusan harian."]
  ];
  let glModal;
  function openGlossary() {
    if (!glModal) {
      glModal = document.createElement("div"); glModal.className = "modal";
      glModal.innerHTML = `<div class="modal-box" role="dialog" aria-label="Glosari">
        <div class="modal-head"><b style="font-size:1.1rem">📖 Glosari</b><input type="text" placeholder="Cari istilah…" style="flex:1" id="glQ"><button class="icon-btn" id="glX" aria-label="Tutup">✕</button></div>
        <div class="modal-body" id="glList"></div></div>`;
      document.body.append(glModal);
      const list = glModal.querySelector("#glList"), q = glModal.querySelector("#glQ");
      const draw = () => { const s = q.value.toLowerCase();
        list.innerHTML = GLOSARI.filter(g => (g[0] + g[1]).toLowerCase().includes(s)).map(g => `<div class="gl-item"><b>${g[0]}</b><div class="muted">${g[1]}</div></div>`).join("") || "<p class='muted'>Tiada padanan.</p>"; };
      q.oninput = draw; draw();
      glModal.querySelector("#glX").onclick = () => glModal.classList.remove("open");
      glModal.onclick = e => { if (e.target === glModal) glModal.classList.remove("open"); };
      document.addEventListener("keydown", e => { if (e.key === "Escape") glModal.classList.remove("open"); });
    }
    glModal.classList.add("open"); setTimeout(() => glModal.querySelector("#glQ").focus(), 50);
  }

  /* ---------- muat turun teks / cetak ---------- */
  function download(name, text, type) {
    const blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- carta bar ringkas (SVG) ---------- */
  function barChart(el, data, opt) {
    opt = opt || {};
    const max = Math.max(1, ...data.map(d => d.v));
    const w = 100 / Math.max(data.length, 1);
    el.innerHTML = `<svg viewBox="0 0 320 ${opt.h || 180}" role="img" aria-label="${opt.label || "Carta"}" style="width:100%;height:auto">
      ${data.map((d, i) => { const h = (d.v / max) * ((opt.h || 180) - 50); const x = i * (320 / data.length) + 8; const bw = 320 / data.length - 16;
        return `<rect x="${x}" y="${(opt.h || 180) - 28 - h}" width="${bw}" height="${h}" rx="6" fill="${d.c || "var(--accent)"}"><animate attributeName="height" from="0" to="${h}" dur=".5s"/><animate attributeName="y" from="${(opt.h || 180) - 28}" to="${(opt.h || 180) - 28 - h}" dur=".5s"/></rect>
        <text x="${x + bw / 2}" y="${(opt.h || 180) - 34 - h}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${d.v}</text>
        <text x="${x + bw / 2}" y="${(opt.h || 180) - 10}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${d.l}</text>`; }).join("")}
    </svg>`;
    void w;
  }
  function pieChart(el, data, opt) {
    opt = opt || {};
    const tot = data.reduce((s, d) => s + d.v, 0) || 1; let a0 = -Math.PI / 2;
    const arcs = data.filter(d => d.v > 0).map(d => {
      const a1 = a0 + d.v / tot * Math.PI * 2; const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a) => [80 + 70 * Math.cos(a), 80 + 70 * Math.sin(a)];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      const path = data.filter(x => x.v > 0).length === 1 ? `<circle cx="80" cy="80" r="70" fill="${d.c}"/>` :
        `<path d="M80 80 L${x0} ${y0} A70 70 0 ${large} 1 ${x1} ${y1} Z" fill="${d.c}" stroke="var(--surface)" stroke-width="2"/>`;
      a0 = a1; return path;
    }).join("");
    el.innerHTML = `<div class="row" style="align-items:center;gap:16px"><svg viewBox="0 0 160 160" style="width:150px;height:150px" role="img" aria-label="${opt.label || "Carta pai"}">${arcs || '<circle cx="80" cy="80" r="70" fill="var(--surface-2)"/>'}</svg>
      <div>${data.map(d => `<div class="small"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${d.c};margin-right:6px"></span>${d.l}: <b>${d.v}</b> (${Math.round(d.v / tot * 100)}%)</div>`).join("")}</div></div>`;
  }

  /* ---------- pemerhati bahagian semasa (subnav aktif) ---------- */
  function initSpy() {
    const links = [...document.querySelectorAll(".subnav a")];
    if (!links.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { links.forEach(l => l.style.borderColor = ""); const l = links.find(x => x.getAttribute("href") === "#" + e.target.id);
        if (l) { l.style.borderColor = "var(--accent)"; l.scrollIntoView({ block: "nearest", inline: "center" }); } }
    }), { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(l => { const s = document.querySelector(l.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------- enjin simulasi langkah: pilih langkah seterusnya ----------
     SeqSim(root, {id, title, start, done, steps:[{t, hint, why}], art(stage)->svg}) */
  function SeqSim(root, cfg) {
    let stage = 0, mistakes = 0;
    root.innerHTML = `<div class="sim-head"><h3>${cfg.title}</h3><span class="pill" data-cnt></span><button class="btn sm gray" data-r>↺ Mula semula</button></div>
      <div class="sim-body sim-split"><div><div class="sim-stage seq-art" style="padding:10px"></div><div class="status" data-st>${cfg.start}</div></div>
      <div><b>Langkah selesai</b><ol class="steps-list mt" data-done></ol><b class="mt" style="display:block">Pilih langkah seterusnya:</b><div class="next-cards mt" data-next></div></div></div>`;
    const q = s => root.querySelector(s);
    const art = q(".seq-art"), st = q("[data-st]"), done = q("[data-done]"), next = q("[data-next]");
    q("[data-r]").onclick = () => { stage = 0; mistakes = 0; st.className = "status"; st.textContent = cfg.start; draw(); };
    function draw() {
      art.innerHTML = cfg.art(stage);
      q("[data-cnt]").textContent = `${stage}/${cfg.steps.length}`;
      done.innerHTML = cfg.steps.slice(0, stage).map(s => `<li class="done">${s.t}</li>`).join("") || `<li class="muted" style="list-style:none;padding-left:10px;background:none">Belum ada.</li>`;
      if (cfg.onStage) cfg.onStage(stage, art);
      if (stage >= cfg.steps.length) {
        next.innerHTML = `<div class="status ok" style="grid-column:1/-1">🏆 Selesai dengan ${mistakes} kesilapan. ${cfg.done}</div>`;
        progress.mark(document.body.dataset.page, cfg.id); confetti(); beep("win"); return;
      }
      const remaining = cfg.steps.map((s, i) => ({ s, i })).slice(stage);
      next.innerHTML = shuffle(remaining).map(o => `<button data-i="${o.i}">${o.s.t}</button>`).join("");
      next.querySelectorAll("button").forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === stage) { stage++; beep("ok"); st.className = "status ok"; st.innerHTML = "✅ " + (cfg.steps[i].why || "Betul!"); draw(); }
        else { mistakes++; b.classList.add("wrong"); beep("bad"); setTimeout(() => b.classList.remove("wrong"), 400); st.className = "status bad";
          st.innerHTML = "❌ Belum masa lagi. " + (cfg.steps[stage].hint || "Fikirkan apa yang mesti dibuat dahulu."); }
      });
    }
    draw();
  }

  /* ---------- eksport ---------- */
  window.TD = { SeqSim, store, toast, confetti, beep, progress, makeDraggable, makeSortable, shuffle, Quiz, initTabs, initFlips, download, barChart, pieChart, updateBars };

  document.addEventListener("DOMContentLoaded", () => {
    header(); footer(); initTabs(); initFlips(); initSubnavDone(); updateBars(); initSpy();
  });
})();
