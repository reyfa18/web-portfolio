// ============================================================================
// RAYHAN FADHILAH PORTFOLIO — DATA ANALYST EDITION (ID / EN + SLIDERS)
// ============================================================================

var CURRENT_LANG = 'id';

// 1. Live Jakarta (WIB) Clock
function updateClock() {
  var elDesktop = document.getElementById('liveClock');
  var elMobile = document.getElementById('liveClockMobile');
  var text = 'WIB';
  try {
    var now = new Date();
    var formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);
    text = formatted + ' WIB';
  } catch (e) {
    text = 'WIB';
  }
  if (elDesktop) elDesktop.textContent = text;
  if (elMobile) elMobile.textContent = text;
}
updateClock();
setInterval(updateClock, 1000);

// 2. Mobile Navigation Drawer
function toggleMobileMenu() {
  var nav = document.getElementById('navActions');
  var btn = document.getElementById('navMenuToggle');
  if (!nav || !btn) return;
  var isOpen = nav.classList.toggle('is-open');
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  btn.textContent = isOpen ? '✕' : '☰';
}

function closeMobileMenu() {
  var nav = document.getElementById('navActions');
  var btn = document.getElementById('navMenuToggle');
  if (!nav || !btn) return;
  nav.classList.remove('is-open');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '☰';
}

window.addEventListener('resize', function () {
  if (window.innerWidth >= 960) {
    closeMobileMenu();
  }
});

document.addEventListener('click', function (e) {
  var nav = document.getElementById('navActions');
  var btn = document.getElementById('navMenuToggle');
  if (!nav || !btn || !nav.classList.contains('is-open')) return;
  if (!nav.contains(e.target) && !btn.contains(e.target)) {
    closeMobileMenu();
  }
});

// 3. Floating 'VIEW CASE ↗' Cursor Pill on Project Cards
var cursorPill = document.getElementById('cursorPill');
var projectCards = document.querySelectorAll('.work-card');

if (cursorPill) {
  document.addEventListener('mousemove', function (e) {
    cursorPill.style.transform = 'translate(' + (e.clientX + 16) + 'px, ' + (e.clientY + 16) + 'px) scale(1)';
  });

  projectCards.forEach(function (card) {
    card.addEventListener('mouseenter', function () {
      cursorPill.classList.add('visible');
    });
    card.addEventListener('mouseleave', function () {
      cursorPill.classList.remove('visible');
    });
  });
}

// 4. Horizontal Carousel Controller (Projects & Certifications)
function createCarousel(trackId, prevId, nextId, dotsId) {
  var track = document.getElementById(trackId);
  var prevBtn = document.getElementById(prevId);
  var nextBtn = document.getElementById(nextId);
  var dotsEl = document.getElementById(dotsId);
  if (!track) return { refresh: function () {} };

  var wasDragged = false;

  function getVisibleCards() {
    return Array.prototype.filter.call(track.children, function (el) {
      return window.getComputedStyle(el).display !== 'none';
    });
  }

  function getStepWidth() {
    var cards = getVisibleCards();
    if (!cards.length) return 320;
    var gap = parseFloat(window.getComputedStyle(track).gap) || 20;
    return cards[0].getBoundingClientRect().width + gap;
  }

  function renderDots() {
    if (!dotsEl) return;
    var cards = getVisibleCards();
    var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    var step = getStepWidth();
    var stops = maxScroll <= 4 ? 1 : Math.min(cards.length, Math.max(2, Math.round(maxScroll / step) + 1));

    dotsEl.innerHTML = '';
    for (var i = 0; i < stops; i++) {
      (function (idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.addEventListener('click', function () {
          var targetLeft = idx === stops - 1 ? maxScroll : idx * step;
          track.scrollTo({ left: targetLeft, behavior: 'smooth' });
        });
        dotsEl.appendChild(dot);
      })(i);
    }
    syncState();
  }

  function syncState() {
    var maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    var cur = track.scrollLeft;

    if (prevBtn) prevBtn.disabled = cur <= 4;
    if (nextBtn) nextBtn.disabled = maxScroll <= 4 || cur >= maxScroll - 4;

    if (dotsEl && dotsEl.children.length) {
      var dots = dotsEl.children;
      var activeIdx = 0;
      if (maxScroll > 4) {
        var ratio = cur / maxScroll;
        activeIdx = Math.round(ratio * (dots.length - 1));
      }
      for (var i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('active', i === activeIdx);
      }
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      track.scrollBy({ left: -getStepWidth(), behavior: 'smooth' });
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      track.scrollBy({ left: getStepWidth(), behavior: 'smooth' });
    });
  }

  track.addEventListener('scroll', syncState, { passive: true });
  window.addEventListener('resize', renderDots);

  // Mouse click-and-drag scrolling with click guard
  var isDown = false;
  var startX = 0;
  var startScroll = 0;

  track.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    isDown = true;
    wasDragged = false;
    startX = e.pageX;
    startScroll = track.scrollLeft;
    track.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', function (e) {
    if (!isDown) return;
    var dx = e.pageX - startX;
    if (Math.abs(dx) > 6) wasDragged = true;
    if (wasDragged) {
      track.scrollLeft = startScroll - dx;
    }
  });

  window.addEventListener('mouseup', function () {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('is-dragging');
    setTimeout(function () { wasDragged = false; }, 60);
  });

  track.addEventListener('click', function (e) {
    if (wasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  renderDots();

  return {
    refresh: function (resetScroll) {
      if (resetScroll) track.scrollTo({ left: 0, behavior: 'auto' });
      renderDots();
    }
  };
}

var certCarousel = createCarousel('certTrack', 'certPrev', 'certNext', 'certDots');
var projectCarousel = createCarousel('projectsTrack', 'projectPrev', 'projectNext', 'projectDots');

// 5. Category Filter Tabs (synced with projectCarousel)
var filterBtns = document.querySelectorAll('.filter-btn');

filterBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    var selected = btn.getAttribute('data-filter');
    filterBtns.forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');

    projectCards.forEach(function (card) {
      var cats = (card.getAttribute('data-categories') || '').split(' ');
      if (selected === 'all' || cats.indexOf(selected) !== -1) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });

    projectCarousel.refresh(true);
  });
});

// 6. Bilingual Dictionary (ID & EN — 100% Data Analyst Focus)
var I18N = {
  id: {
    metaTitle: 'Rayhan Fadhilah — Junior Data Analyst Portfolio',
    'cursor.viewCase': 'LIHAT CASE',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.experience': 'Experience',
    'nav.projects': 'Projects',
    'nav.cv': 'Lihat / Cetak CV',
    'nav.contact': 'Contact',

    'hero.badge': 'JUNIOR DATA ANALYST • PYTHON • SQL • TABLEAU • DATA QA',
    'hero.callout': 'dari 43K+ data gambar menuju insight yang lebih baik! ↘',
    'hero.title': 'Turning raw<br /><span class="highlight-block">data</span> into<br />clear insight<span style="color:#0038FF;">.</span>',
    'hero.pill1': '✦ 1.500+ BBOX / HARI',
    'hero.pill2': '● 43K+ GAMBAR QA',
    'hero.pill3': '★ IPK 3,85 / 4,00',
    'hero.pill4': '<span style="color:#F59E0B;">⚡</span> 200+ VERIFIKASI / HARI',
    'hero.summary': 'Saya <span class="underline-sky">Rayhan Fadhilah</span> — lulusan S1 Sistem Informasi <strong>Universitas Bina Sarana Informatika (IPK 3,85 / 4,00)</strong> asal <strong>Kab. Bekasi, Indonesia</strong>. Memiliki pengalaman menjaga kualitas data dalam volume besar (<strong>1.500+ bounding box/hari</strong> pada anotasi 2D dan <strong>43.000+ gambar</strong> yang diklasifikasikan serta distandardisasi), pengalaman tersebut saya bawa langsung ke tahap <strong>data cleaning, validasi data, SQL querying, Python EDA,</strong> dan <strong>visualisasi Tableau</strong> untuk menghasilkan insight keputusan yang akurat.',
    'hero.available': 'SIAP BEKERJA • FULL-TIME / MAGANG',
    'hero.targetRole': 'Target: Junior Data Analyst • BI Analyst',
    'hero.location': 'Bekasi / Jabodetabek / Remote',
    'hero.ctaProjects': 'Lihat 4 Proyek',
    'hero.ctaCv': 'Lihat / Cetak CV',
    'hero.ctaCopyEmail': 'Salin Email',
    'hero.downloadPdf': 'Unduh CV (PDF)',
    'ruler.gpa': '100 CM // IPK 3.85',

    'about.kicker': 'PROFIL, PENDIDIKAN & ORGANISASI',
    'about.title': 'About',
    'about.note': 'data quality first, insight second! ↘',
    'about.id.domicileLabel': 'DOMISILI',
    'about.id.phoneLabel': 'TELEPON / WA',
    'about.id.langLabel': 'BAHASA',
    'about.id.langVal': 'Indonesia (Aktif) • Inggris (Dasar)',
    'about.edu.kicker': 'PENDIDIKAN (2021 – 2025)',
    'about.edu.degree': 'S1 Sistem Informasi',
    'about.edu.gpa': 'IPK: 3,85 / 4,00',
    'about.lang.kicker': 'KEMAMPUAN BAHASA',
    'about.lang.id': 'Bahasa Indonesia (Aktif)',
    'about.lang.en': 'Bahasa Inggris (Dasar)',
    'about.narrative.kicker': 'LATAR BELAKANG & PENDEKATAN ANALISIS',
    'about.narrative.p1': 'Sebagai lulusan <strong>S1 Sistem Informasi Universitas Bina Sarana Informatika (IPK 3,85/4,00)</strong>, saya memfokuskan karier pada <strong>analisis data berbasis kualitas dan ketelitian</strong>.',
    'about.narrative.p2': 'Pengalaman langsung menangani anotasi dan pemeriksaan kualitas <strong>1.500+ bounding box per hari</strong> untuk AI autonomous driving di PT Dalligent Solusi Indonesia serta mengklasifikasikan dan menstandarkan <strong>43.000+ data gambar</strong> di Govokasi melatih kepekaan saya terhadap anomali, inkonsistensi label, dan kebersihan data. Prinsip ketelitian inilah yang selalu saya terapkan saat melakukan <em>data cleaning</em>, <em>SQL querying</em>, eksplorasi statistik dengan <em>Python</em>, hingga menyusun visualisasi <em>Tableau</em> yang mudah dipahami pemangku kepentingan.',
    'about.stat1.k': 'AKADEMIK',
    'about.stat1.v': 'IPK 3,85 / 4,00',
    'about.stat1.sub': 'S1 Sistem Informasi',
    'about.stat2.k': 'SKALA DATA QA',
    'about.stat2.v': '43.000+ Dataset',
    'about.stat2.sub': 'Tervalidasi & Standar',
    'about.stat3.k': 'FOKUS KARIER',
    'about.org.kicker': 'PENGALAMAN ORGANISASI & INTEGRITAS LAPANGAN',
    'about.org1.date': 'NOVEMBER 2024',
    'about.org1.role': 'Bawaslu — Pengawas TPS (PTPS)',
    'about.org1.desc': 'Mengawasi proses pemungutan dan penghitungan suara sesuai prosedur serta menyampaikan laporan pengawasan tepat waktu.',
    'about.org2.date': 'AGUSTUS 2024 – SEP 2026',
    'about.org2.role': 'Karang Taruna RW — Pengurus',
    'about.org2.desc': 'Berkolaborasi dalam penyelenggaraan kegiatan masyarakat, termasuk koordinasi perlengkapan, peserta, dan rangkaian acara.',

    'skills.kicker': 'SKILLS MATRIX, TOOLS & SERTIFIKASI',
    'skills.title': 'Skills & Credentials',
    'skills.note': 'fokus 100% di Data Analytics!',
    'skills.g1.k': '01 // ANALISIS DATA & QA',
    'skills.g1.note': '<strong>Penerapan:</strong> Mengklasifikasikan dan menstandarkan 43K+ data gambar serta menjaga kualitas anotasi 2D/3D dalam proses produksi.',
    'skills.g2.k': '02 // PEMROGRAMAN, QUERY & BI',
    'skills.g2.powerbi': 'Power BI (sedang dipelajari)',
    'skills.g2.note': '<strong>Penerapan:</strong> Dashboard interaktif Tableau (US Airline Delay), eksplorasi &amp; agregasi transaksi e-commerce di MySQL &amp; Excel, dan EDA visual Titanic di Python.',
    'skills.g3.k': '03 // DATABASE & SOFT SKILLS',
    'skills.g3.heading': 'Analytical Rigor & Workflow',
    'skills.g3.analytical': 'Berpikir Analitis',
    'skills.g3.problem': 'Pemecahan Masalah',
    'skills.g3.detail': 'Ketelitian & Audit Data',
    'skills.g3.teamwork': 'Kerja Sama Tim',
    'skills.g3.note': '<strong>Penerapan:</strong> Query tabel relasional di MySQL, dokumentasi repositori analisis di GitHub, serta kolaborasi target harian lintas tim.',

    'carousel.swipeHint': 'Geser →',
    'certs.kicker': '04 // SERTIFIKASI & PELATIHAN DATA ANALYST (GESER / KLIK KARTU)',
    'certs.compHeading': 'CAKUPAN KOMPETENSI UTAMA',
    'certs.detailBtn': 'Detail & Sertifikat',
    'certs.c0.list': '<li><strong>Data Cleaning &amp; SQL Querying:</strong> Pembersihan dataset mentah, penanganan missing value, dan agregasi data dengan SQL.</li><li><strong>Python EDA &amp; Statistik:</strong> Eksplorasi distribusi dan korelasi data menggunakan Python (pandas, seaborn, matplotlib).</li><li><strong>Business Dashboarding:</strong> Penyusunan visualisasi interaktif dan storytelling insight menggunakan Tableau dan Excel.</li>',
    'certs.c1.badge': 'PELATIHAN SEDANG BERJALAN',
    'certs.c1.focusHeading': 'FOKUS PENGEMBANGAN AKTIF',
    'certs.c1.list': '<li><strong>Business Intelligence Workflow:</strong> Pemodelan metrik bisnis dan KPI untuk kebutuhan pelaporan manajemen.</li><li><strong>Power BI (Sedang Dipelajari):</strong> Eksplorasi Power BI untuk memperluas kapabilitas dashboarding selain Tableau &amp; Excel.</li><li><strong>SQL &amp; Analytical Storytelling:</strong> Penguatan analisis lintas tabel dan penyajian rekomendasi berbasis data.</li>',
    'certs.c1.footer': 'DIGITAL SKOLA • BERJALAN',
    'certs.c2.list': '<li><strong>Fondasi Data Analytics:</strong> Pemahaman siklus analisis data, perumusan masalah bisnis, dan metrik dasar.</li><li><strong>Eksplorasi &amp; Interpretasi:</strong> Penyusunan ringkasan data dan pembacaan tren untuk pengambilan keputusan.</li><li><strong>Sertifikat Terbit:</strong> Diselesaikan pada 5 Juli 2024 sebagai pijakan awal karier Data Analyst.</li>',

    'exp.kicker': 'PENGALAMAN KERJA & DATA OPS (03)',
    'exp.title': 'Work Experience',
    'exp.note': 'ketelitian operasional skala besar!',
    'exp.e0.date': 'Februari 2026 – September 2026',
    'exp.e0.m1': '1.500+ Bounding Box / Hari',
    'exp.e0.m2': '5 Scene 3D OCC (LiDAR) / Hari',
    'exp.e0.list': '<li>Mengolah dan mengklasifikasikan data visual untuk proyek <strong>2D Traffic Sign (TSR)</strong>, <strong>2D Traffic Light</strong> (pelabelan status lampu menyala: <em>Red, Yellow, Green</em>), dan <strong>3D Occupancy (OCC)</strong> dalam mendukung pengembangan AI autonomous driving.</li><li>Menyelesaikan rata-rata <strong>1.500+ bounding box per hari</strong> pada proyek 2D Traffic Sign Recognition (TSR) sesuai pedoman anotasi dan standar kualitas proyek.</li><li>Menyelesaikan rata-rata <strong>5 scene OCC per hari</strong> melalui anotasi rambu pada <strong>LiDAR point clouds</strong>, segmentasi berbasis warna &amp; referensi gambar 2D, serta klasifikasi spasial 3D.</li><li>Meninjau hasil anotasi, melakukan QC untuk mengidentifikasi kesalahan/anomali, dan memberikan umpan balik guna menjaga akurasi serta konsistensi dataset.</li>',
    'exp.e1.role': 'Data Entry — Project Based, Remote',
    'exp.e1.date': 'Oktober 2025',
    'exp.e1.m1': '43.000+ Gambar Diproses',
    'exp.e1.m2': 'Standardisasi Penamaan Brand',
    'exp.e1.m3': 'Klasifikasi Kategori Industri',
    'exp.e1.list': '<li>Mengklasifikasikan dan merevisi lebih dari <strong>43.000 data gambar</strong> agar dataset tersusun rapi dan siap digunakan untuk tahap analisis/pemodelan.</li><li>Memvalidasi kategori industri melalui pemeriksaan visual dan memastikan konsistensi klasifikasi data.</li><li>Menstandarkan penamaan brand agar data konsisten, seragam, dan mudah diidentifikasi.</li><li>Berkolaborasi dengan tim untuk menyelesaikan target pengolahan data sesuai tenggat waktu.</li>',
    'exp.e2.role': 'Registrasi Medical Check-Up (Freelance)',
    'exp.e2.date': 'Agustus 2025',
    'exp.e2.m1': '200+ Pasien / Hari',
    'exp.e2.m2': 'Verifikasi Data Administrasi & Medis',
    'exp.e2.list': '<li>Menangani registrasi dan verifikasi lebih dari <strong>200 pasien per hari</strong> dalam kegiatan medical check-up untuk klien korporasi.</li><li>Memasukkan dan memverifikasi data administrasi serta hasil pemeriksaan dasar untuk mendukung kelengkapan pencatatan.</li><li>Memeriksa informasi pasien dan alur registrasi untuk memastikan data terdokumentasi dengan baik tanpa duplikasi.</li>',

    'projects.kicker': 'DATA ANALYTICS CASE STUDIES (04)',
    'projects.title': 'Selected Projects',
    'projects.filterAll': 'All (04)',
    'projects.slideHint': 'Geser atau gunakan panah untuk melihat semua proyek • Klik kartu untuk Case Study',
    'projects.clickHint': 'Klik kartu untuk Case Study',
    'projects.p0.footer': 'MASKAPAI • BANDARA • TREN TAHUNAN',
    'projects.p0.desc': 'Visualisasi tren multi-tahun keterlambatan maskapai AS, bandara terdampak, dan perbandingan Late Aircraft vs. Carrier Delay di Tableau.',
    'projects.p1.title': 'E-Commerce Sales Analysis (SQL & Excel)',
    'projects.p1.footer': 'REVENUE TREND • PRODUK • PELANGGAN',
    'projects.p1.desc': 'Pembersihan data transaksi e-commerce dan Exploratory Data Analysis di MySQL & Excel untuk memetakan tren pendapatan Q4, produk terlaris, dan pelanggan utama.',
    'projects.p2.footer': 'MISSING VALUE CHECK • DISTRIBUSI UMUR',
    'projects.p2.title': 'Analisis Data Penumpang Titanic (EDA)',
    'projects.p2.desc': 'Eksplorasi struktur data, pengecekan missing value, statistik deskriptif, dan visualisasi distribusi umur penumpang menggunakan Python (pandas, seaborn, matplotlib).',
    'projects.p3.bannerTitle': 'High-Throughput 2D/3D Annotation & 43.000+ Dataset QA',
    'projects.p3.bannerDesc': 'Menjamin akurasi dan konsistensi dataset skala produksi untuk AI autonomous driving (TSR, Traffic Light & 3D OCC LiDAR) serta standardisasi brand.',
    'projects.p3.desc': 'Pengolahan 1.500+ bounding box/hari (2D TSR), pelabelan lampu lalu lintas, 5 scene/hari (3D OCC LiDAR) di PT Dalligent Solusi Indonesia, serta validasi 43.000+ gambar di Govokasi.',

    'contact.badge': 'OPEN FOR JUNIOR DATA ANALYST ROLES',
    'contact.desc': 'Kab. Bekasi, Indonesia • (+62) 898 7944 081 • Siap berkontribusi penuh waktu atau magang pada posisi Junior Data Analyst maupun Business Intelligence Analyst.',
    'contact.copyBtn': 'SALIN',
    'contact.cvBtn': 'Lihat / Cetak CV ↗',
    'footer.backTop': 'Kembali ke atas ↑',

    'modal.close': 'TUTUP ✕',
    'modal.done': 'Selesai',
    'modal.case.sec1': '01 // LATAR BELAKANG & PROBLEM',
    'modal.case.sec2': '02 // METODOLOGI & PROSES',
    'modal.case.sec3': '03 // KEY INSIGHTS & HASIL',
    'modal.case.sec4': '04 // RELEVANSI & DAMPAK KEPUTUSAN',
    'modal.case.sec5': '05 // HASIL & BUKTI PROYEK',
    'modal.case.repoBtn': 'Buka GitHub Repo ↗',
    'modal.cert.sec1': '01 // RINGKASAN KREDENSIAL',
    'modal.cert.sec2': '02 // UNIT KOMPETENSI & MATERI',
    'modal.cert.sec3': '03 // PENERAPAN DI PROYEK NYATA',
    'modal.cert.sec4': '04 // DOKUMEN SERTIFIKAT',

    'cv.downloadPdf': 'Unduh PDF ↓',
    'cv.print': 'Print / Save PDF ⎙',
    'cv.summaryTitle': 'RINGKASAN PROFESIONAL',
    'cv.summaryText': 'Lulusan S1 Sistem Informasi dengan pengalaman dalam pengolahan, validasi, klasifikasi, dan penjaminan kualitas data. Terbiasa menangani dataset berskala besar serta memeriksa konsistensi data. Memiliki pengalaman proyek analisis dan visualisasi data menggunakan Python dan Tableau, serta keterampilan menggunakan SQL/MySQL, Microsoft Excel, dan Google Sheets. Tertarik berkarier sebagai Junior Data Analyst dengan fokus pada data cleaning, exploratory data analysis (EDA), visualisasi, dan penyusunan insight untuk mendukung pengambilan keputusan berbasis data.',
    'cv.skillsTitle': 'KETERAMPILAN UTAMA',
    'cv.skillsList': '<li><strong>Data Analysis &amp; QA:</strong> Data Cleaning, Data Validation, Data Classification, Data Quality Assurance, Exploratory Data Analysis (EDA), Dashboard &amp; Data Visualization</li><li><strong>Tools &amp; Programming:</strong> Python (pandas, matplotlib, seaborn), SQL/MySQL, Tableau, Microsoft Excel, Google Sheets, Power BI (sedang dipelajari)</li><li><strong>Soft Skills &amp; Workflow:</strong> Berpikir Analitis, Pemecahan Masalah, Ketelitian &amp; Audit Data, Manajemen Waktu, Kerja Sama Tim, Git/GitHub</li>',
    'cv.eduTitle': 'PENDIDIKAN',
    'cv.eduDetail': 'S1 Sistem Informasi | IPK: 3,85 / 4,00',
    'cv.expTitle': 'PENGALAMAN KERJA',
    'cv.exp0': '<li>Mengolah dan mengklasifikasikan data visual untuk proyek 2D Traffic Sign (TSR), 2D Traffic Light (status lampu menyala), dan 3D Occupancy (OCC) dalam mendukung pengembangan AI autonomous driving.</li><li>Menyelesaikan rata-rata 1.500+ bounding box per hari pada proyek 2D Traffic Sign Recognition (TSR) sesuai pedoman anotasi dan standar kualitas proyek.</li><li>Menyelesaikan rata-rata 5 scene OCC per hari melalui anotasi objek rambu pada LiDAR point clouds, segmentasi berbasis warna, serta klasifikasi spasial 3D.</li><li>Meninjau hasil anotasi, mengidentifikasi kesalahan, dan memberikan umpan balik untuk menjaga akurasi serta konsistensi dataset.</li>',
    'cv.exp1Header': 'GOVOKASI — Data Entry - Project Based, Remote',
    'cv.exp1': '<li>Mengklasifikasikan dan merevisi lebih dari 43.000 data gambar agar dataset tersusun dan siap digunakan.</li><li>Memvalidasi kategori industri melalui pemeriksaan visual dan memastikan konsistensi klasifikasi data.</li><li>Menstandarkan penamaan brand agar data konsisten dan mudah diidentifikasi.</li><li>Berkolaborasi dengan tim untuk menyelesaikan target pengolahan data sesuai tenggat waktu.</li>',
    'cv.exp2Header': 'PT Galaxy Medika Perkasa — Registrasi Medical Check-Up (Freelance)',
    'cv.exp2': '<li>Menangani registrasi lebih dari 200 pasien per hari dalam kegiatan medical check-up untuk klien korporasi.</li><li>Memasukkan dan memverifikasi data administrasi serta hasil pemeriksaan dasar untuk mendukung kelengkapan pencatatan.</li><li>Memeriksa informasi pasien dan alur registrasi untuk memastikan data terdokumentasi dengan baik tanpa duplikasi.</li>',
    'cv.projTitle': 'PROYEK ANALISIS DATA',
    'cv.projList': '<div><div style="font-weight:800;">US Airline Delay Analysis 2016–2022 | Tableau (Personal Project)</div><ul style="padding-left:18px;margin-top:3px;"><li>Menganalisis data keterlambatan penerbangan di Amerika Serikat periode 2016–2022 untuk memahami pola keterlambatan dan faktor yang berkaitan.</li><li>Membangun dashboard interaktif Tableau untuk menyajikan tren berdasarkan tahun, maskapai, penyebab keterlambatan (late aircraft delay &amp; carrier delay), dan lokasi bandara.</li></ul></div><div><div style="font-weight:800;">E-Commerce Sales Analysis | SQL &amp; Excel Visualization</div><ul style="padding-left:18px;margin-top:3px;"><li>Membersihkan data transaksi e-commerce dan melakukan exploratory data analysis menggunakan SQL di MySQL serta visualisasi Excel untuk memetakan tren pendapatan bulanan, produk terlaris, dan perilaku belanja pelanggan.</li></ul></div><div><div style="font-weight:800;">Analisis Data Penumpang Titanic | Python (Personal Project)</div><ul style="padding-left:18px;margin-top:3px;"><li>Melakukan exploratory data analysis (EDA) menggunakan Python, pandas, seaborn, dan matplotlib: pengecekan missing value, statistik deskriptif, dan visualisasi distribusi umur.</li><li>Membuat visualisasi distribusi umur penumpang dan merangkum kualitas data (891 baris, 15 kolom).</li></ul></div>',
    'cv.certTitle': 'SERTIFIKASI & PELATIHAN DATA ANALYST',
    'cv.certList': '<li>Bootcamp Data Analyst (Intermediate) - Karirnex, 2025</li><li>Business Intelligence Bootcamp - Digital Skola (sedang berjalan)</li><li>Intro to Data Analytics (Mini Course) - RevoU, 2024</li>',
    'cv.langTitle': 'BAHASA',
    'cv.langText': 'Bahasa Indonesia (Aktif) | Bahasa Inggris (Dasar)',
    'cv.orgTitle': 'PENGALAMAN ORGANISASI',
    'cv.orgList': '<li><strong>Bawaslu — Pengawas TPS (PTPS)</strong> (November 2024): Mengawasi proses pemungutan dan penghitungan suara sesuai prosedur serta menyampaikan laporan pengawasan tepat waktu.</li><li><strong>Karang Taruna RW — Pengurus</strong> (Agustus 2024 - Sep 2026): Berkolaborasi dalam penyelenggaraan kegiatan masyarakat, termasuk koordinasi perlengkapan, peserta, dan rangkaian acara.</li>',

    toastEmailCopied: 'Email rayhanfadhilah01@gmail.com disalin!',
    toastPhoneCopied: 'Nomor telepon/WA (+62) 898 7944 081 disalin!',
    toastLangSwitched: 'Bahasa diubah ke Bahasa Indonesia',
    mediaTableauBtn: 'Muat dashboard interaktif ↗',
    mediaTableauCap: 'DASHBOARD TABLEAU — PETA BANDARA, DELAY PER MASKAPAI, TREN TAHUNAN',
    mediaPdfReadBtn: 'Baca laporan lengkap (PDF) di sini ↗',
    mediaPdfOpenBtn: 'Buka / Unduh PDF ↓',
    mediaSqlBtn: 'Unduh latihan.sql ↓',
    mediaEcomCap1: 'QUERY & CHART — TREN PENDAPATAN BULANAN',
    mediaEcomCap2: 'QUERY & CHART — 10 PRODUK TERLARIS',
    mediaEcomCap3: 'QUERY & CHART — NEGARA DENGAN PELANGGAN TERBANYAK',
    mediaEcomCap4: 'QUERY & CHART — PELANGGAN DENGAN PENGELUARAN TERBESAR',
    mediaTitanicCap: 'OUTPUT — DISTRIBUSI UMUR PENUMPANG (HISTPLOT + KDE)',
    mediaAnnoCap1: '2D TRAFFIC SIGN RECOGNITION (TSR) — BOUNDING BOX & KLASIFIKASI RAMBU',
    mediaAnnoCap2: '2D TRAFFIC LIGHT — DETEKSI TIANG LAMPU & STATUS NYALA (RED / YELLOW / GREEN)',
    mediaAnnoCap3: '3D OCCUPANCY (OCC) — ANOTASI & SEGMENTASI LIDAR POINT CLOUDS + REFERENSI KAMERA 2D'
  },

  en: {
    metaTitle: 'Rayhan Fadhilah — Junior Data Analyst Portfolio',
    'cursor.viewCase': 'VIEW CASE',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.experience': 'Experience',
    'nav.projects': 'Projects',
    'nav.cv': 'View / Print CV',
    'nav.contact': 'Contact',

    'hero.badge': 'JUNIOR DATA ANALYST • PYTHON • SQL • TABLEAU • DATA QA',
    'hero.callout': 'from 43K+ image records to sharper insights! ↘',
    'hero.title': 'Turning raw<br /><span class="highlight-block">data</span> into<br />clear insight<span style="color:#0038FF;">.</span>',
    'hero.pill1': '✦ 1,500+ BBOX / DAY',
    'hero.pill2': '● 43K+ IMAGES QA',
    'hero.pill3': '★ 3.85 / 4.00 GPA',
    'hero.pill4': '<span style="color:#F59E0B;">⚡</span> 200+ VERIFIED / DAY',
    'hero.summary': 'I am <span class="underline-sky">Rayhan Fadhilah</span> — a Bachelor of Information Systems graduate from <strong>Universitas Bina Sarana Informatika (GPA 3.85 / 4.00)</strong> based in <strong>Bekasi Regency, Indonesia</strong>. With hands-on experience maintaining high-volume data quality (<strong>1,500+ bounding boxes/day</strong> in 2D annotation and <strong>43,000+ images</strong> classified &amp; standardized), I bring rigorous attention to detail into <strong>data cleaning, validation, SQL querying, Python EDA,</strong> and <strong>Tableau dashboards</strong> to deliver trustworthy business insights.',
    'hero.available': 'OPEN TO WORK • FULL-TIME / INTERNSHIP',
    'hero.targetRole': 'Target: Junior Data Analyst • BI Analyst',
    'hero.location': 'Bekasi / Greater Jakarta / Remote',
    'hero.ctaProjects': 'View 4 Projects',
    'hero.ctaCv': 'View / Print CV',
    'hero.ctaCopyEmail': 'Copy Email',
    'hero.downloadPdf': 'Download CV (PDF)',
    'ruler.gpa': '100 CM // GPA 3.85',

    'about.kicker': 'PROFILE, EDUCATION & LEADERSHIP',
    'about.title': 'About',
    'about.note': 'data quality first, insight second! ↘',
    'about.id.domicileLabel': 'LOCATION',
    'about.id.phoneLabel': 'PHONE / WA',
    'about.id.langLabel': 'LANGUAGES',
    'about.id.langVal': 'Indonesian (Native) • English (Basic)',
    'about.edu.kicker': 'EDUCATION (2021 – 2025)',
    'about.edu.degree': 'B.Sc. in Information Systems',
    'about.edu.gpa': 'GPA: 3.85 / 4.00',
    'about.lang.kicker': 'LANGUAGE PROFICIENCY',
    'about.lang.id': 'Indonesian (Fluent / Native)',
    'about.lang.en': 'English (Basic)',
    'about.narrative.kicker': 'BACKGROUND & ANALYTICAL APPROACH',
    'about.narrative.p1': 'As an <strong>Information Systems graduate from Universitas Bina Sarana Informatika (GPA 3.85/4.00)</strong>, I focus my career on <strong>quality-driven data analysis and analytical rigor</strong>.',
    'about.narrative.p2': 'Hands-on experience handling annotation and quality checks for <strong>1,500+ bounding boxes per day</strong> in autonomous driving AI at PT Dalligent Solusi Indonesia, as well as classifying and standardizing <strong>43,000+ image records</strong> at Govokasi, sharpened my eye for anomalies, label inconsistencies, and clean schemas. I apply that same rigor to <em>data cleaning</em>, <em>SQL querying</em>, statistical exploration with <em>Python</em>, and clear <em>Tableau</em> visualizations for stakeholders.',
    'about.stat1.k': 'ACADEMICS',
    'about.stat1.v': 'GPA 3.85 / 4.00',
    'about.stat1.sub': 'B.Sc. Information Systems',
    'about.stat2.k': 'DATA QA SCALE',
    'about.stat2.v': '43,000+ Records',
    'about.stat2.sub': 'Validated & Standardized',
    'about.stat3.k': 'CAREER FOCUS',
    'about.org.kicker': 'ORGANIZATIONAL EXPERIENCE & FIELD INTEGRITY',
    'about.org1.date': 'NOVEMBER 2024',
    'about.org1.role': 'Bawaslu — Polling Station Supervisor (PTPS)',
    'about.org1.desc': 'Supervised voting and ballot-counting procedures to ensure compliance and submitted oversight reports accurately on schedule.',
    'about.org2.date': 'AUGUST 2024 – SEP 2026',
    'about.org2.role': 'Karang Taruna RW — Committee Member',
    'about.org2.desc': 'Collaborated on community events, coordinating logistics, participants, and program execution across teams.',

    'skills.kicker': 'SKILLS MATRIX, TOOLS & CERTIFICATIONS',
    'skills.title': 'Skills & Credentials',
    'skills.note': '100% focused on Data Analytics!',
    'skills.g1.k': '01 // DATA ANALYSIS & QA',
    'skills.g1.note': '<strong>Applied in:</strong> Classifying &amp; standardizing 43K+ image datasets and maintaining 2D/3D annotation quality in production.',
    'skills.g2.k': '02 // PROGRAMMING, SQL & BI',
    'skills.g2.powerbi': 'Power BI (currently learning)',
    'skills.g2.note': '<strong>Applied in:</strong> Interactive Tableau dashboard (US Airline Delay), e-commerce transaction cleaning &amp; SQL aggregation in MySQL &amp; Excel, and Python Titanic EDA.',
    'skills.g3.k': '03 // DATABASES & SOFT SKILLS',
    'skills.g3.heading': 'Analytical Rigor & Workflow',
    'skills.g3.analytical': 'Analytical Thinking',
    'skills.g3.problem': 'Problem Solving',
    'skills.g3.detail': 'Attention to Detail & QA',
    'skills.g3.teamwork': 'Teamwork',
    'skills.g3.note': '<strong>Applied in:</strong> Querying relational MySQL tables, documenting analysis repos on GitHub, and hitting daily team data targets.',

    'carousel.swipeHint': 'Swipe →',
    'certs.kicker': '04 // DATA ANALYST CERTIFICATIONS & TRAINING (SLIDE / CLICK CARD)',
    'certs.compHeading': 'CORE COMPETENCIES COVERED',
    'certs.detailBtn': 'Details & Certificate',
    'certs.c0.list': '<li><strong>Data Cleaning &amp; SQL Querying:</strong> Cleaning raw datasets, handling missing values, and aggregating tables with SQL.</li><li><strong>Python EDA &amp; Statistics:</strong> Exploring distributions and correlations using Python (pandas, seaborn, matplotlib).</li><li><strong>Business Dashboarding:</strong> Building interactive visuals and insight storytelling in Tableau and Excel.</li>',
    'certs.c1.badge': 'ON-GOING TRAINING',
    'certs.c1.focusHeading': 'ACTIVE UPSKILLING FOCUS',
    'certs.c1.list': '<li><strong>Business Intelligence Workflow:</strong> Modeling business metrics and KPIs for management reporting needs.</li><li><strong>Power BI (Learning):</strong> Expanding BI dashboarding skills in Power BI alongside Tableau &amp; Excel.</li><li><strong>SQL &amp; Analytical Storytelling:</strong> Strengthening multi-table analysis and actionable data recommendations.</li>',
    'certs.c1.footer': 'DIGITAL SKOLA • IN PROGRESS',
    'certs.c2.list': '<li><strong>Analytics Foundations:</strong> Core data analytics lifecycle, business problem framing, and foundational metrics.</li><li><strong>Exploration &amp; Interpretation:</strong> Summarizing datasets and spotting trends for decision support.</li><li><strong>Issued Certificate:</strong> Completed on 5 July 2024 as an early milestone into Data Analytics.</li>',

    'exp.kicker': 'WORK EXPERIENCE & DATA OPS (03)',
    'exp.title': 'Work Experience',
    'exp.note': 'high-precision data ops at scale!',
    'exp.e0.date': 'February 2026 – September 2026',
    'exp.e0.m1': '1,500+ Bounding Boxes / Day',
    'exp.e0.m2': '5 3D OCC (LiDAR) Scenes / Day',
    'exp.e0.list': '<li>Processed and classified visual data for <strong>2D Traffic Sign (TSR)</strong>, <strong>2D Traffic Light</strong> (labeling illuminated states: <em>Red, Yellow, Green</em>), and <strong>3D Occupancy (OCC)</strong> projects supporting autonomous driving AI development.</li><li>Completed an average of <strong>1,500+ bounding boxes per day</strong> on 2D Traffic Sign Recognition (TSR) strictly adhering to annotation guidelines and project QA standards.</li><li>Completed an average of <strong>5 OCC scenes per day</strong> by annotating signs inside <strong>LiDAR point clouds</strong>, segmenting via color &amp; 2D image references, and classifying 3D spatial objects.</li><li>Reviewed annotation outputs, ran QC checks to detect errors/anomalies, and provided actionable feedback to maintain dataset accuracy and consistency.</li>',
    'exp.e1.role': 'Data Entry — Project Based, Remote',
    'exp.e1.date': 'October 2025',
    'exp.e1.m1': '43,000+ Images Processed',
    'exp.e1.m2': 'Brand Naming Standardization',
    'exp.e1.m3': 'Industry Category Classification',
    'exp.e1.list': '<li>Classified and revised over <strong>43,000 image records</strong> so datasets were cleanly structured and ready for analysis/modeling.</li><li>Validated industry categories through visual inspection to guarantee classification consistency across the dataset.</li><li>Standardized brand naming conventions to keep records uniform and easily searchable.</li><li>Collaborated with the team to deliver data processing targets within project deadlines.</li>',
    'exp.e2.role': 'Medical Check-Up Registration (Freelance)',
    'exp.e2.date': 'August 2025',
    'exp.e2.m1': '200+ Patients / Day',
    'exp.e2.m2': 'Admin & Medical Data Verification',
    'exp.e2.list': '<li>Managed registration and verification for over <strong>200 patients per day</strong> during corporate medical check-up events.</li><li>Entered and verified administrative records and baseline examination results to ensure complete documentation.</li><li>Audited patient details and registration flow to prevent duplicate or missing records.</li>',

    'projects.kicker': 'DATA ANALYTICS CASE STUDIES (04)',
    'projects.title': 'Selected Projects',
    'projects.filterAll': 'All (04)',
    'projects.slideHint': 'Swipe or use arrows to browse all projects • Click any card for Case Study',
    'projects.clickHint': 'Click card for Case Study',
    'projects.p0.footer': 'CARRIERS • AIRPORTS • YEARLY TREND',
    'projects.p0.desc': 'Multi-year US airline delay trend visualization, affected airport mapping, and Late Aircraft vs. Carrier Delay comparison in Tableau.',
    'projects.p1.title': 'E-Commerce Sales Analysis (SQL & Excel)',
    'projects.p1.footer': 'REVENUE TREND • PRODUCTS • CUSTOMERS',
    'projects.p1.desc': 'E-commerce transaction cleaning and Exploratory Data Analysis in MySQL & Excel to uncover Q4 revenue seasonality, top products, and VIP customers.',
    'projects.p2.footer': 'MISSING VALUE CHECK • AGE DISTRIBUTION',
    'projects.p2.title': 'Titanic Passenger Data Analysis (EDA)',
    'projects.p2.desc': 'Data structure inspection, missing value audit, descriptive statistics, and passenger age distribution visualization using Python (pandas, seaborn, matplotlib).',
    'projects.p3.bannerTitle': 'High-Throughput 2D/3D Annotation & 43,000+ Dataset QA',
    'projects.p3.bannerDesc': 'Ensuring production-scale dataset accuracy and consistency for autonomous driving AI (TSR, Traffic Light & 3D OCC LiDAR) plus brand standardization.',
    'projects.p3.desc': 'Processed 1,500+ bounding boxes/day (2D TSR), traffic light states, and 5 scenes/day (3D OCC LiDAR) at PT Dalligent Solusi Indonesia, plus 43,000+ image QA at Govokasi.',

    'contact.badge': 'OPEN FOR JUNIOR DATA ANALYST ROLES',
    'contact.desc': 'Bekasi Regency, Indonesia • (+62) 898 7944 081 • Ready to contribute full-time or as an intern in Junior Data Analyst or Business Intelligence Analyst roles.',
    'contact.copyBtn': 'COPY',
    'contact.cvBtn': 'View / Print CV ↗',
    'footer.backTop': 'Back to top ↑',

    'modal.close': 'CLOSE ✕',
    'modal.done': 'Done',
    'modal.case.sec1': '01 // BACKGROUND & PROBLEM',
    'modal.case.sec2': '02 // METHODOLOGY & WORKFLOW',
    'modal.case.sec3': '03 // KEY INSIGHTS & FINDINGS',
    'modal.case.sec4': '04 // BUSINESS & ANALYTICAL IMPACT',
    'modal.case.sec5': '05 // DELIVERABLES & EVIDENCE',
    'modal.case.repoBtn': 'Open GitHub Repo ↗',
    'modal.cert.sec1': '01 // CREDENTIAL SUMMARY',
    'modal.cert.sec2': '02 // COMPETENCY UNITS & SYLLABUS',
    'modal.cert.sec3': '03 // REAL-WORLD APPLICATION',
    'modal.cert.sec4': '04 // CERTIFICATE DOCUMENT',

    'cv.downloadPdf': 'Download PDF ↓',
    'cv.print': 'Print / Save PDF ⎙',
    'cv.summaryTitle': 'PROFESSIONAL SUMMARY',
    'cv.summaryText': 'Information Systems graduate with hands-on experience in data processing, validation, classification, and quality assurance. Experienced in handling large-scale datasets and auditing data consistency. Skilled in Python and Tableau through analytical visualization projects, alongside SQL/MySQL, Microsoft Excel, and Google Sheets. Seeking a Junior Data Analyst role focused on data cleaning, exploratory data analysis (EDA), visualization, and actionable insights to support data-driven decisions.',
    'cv.skillsTitle': 'CORE SKILLS',
    'cv.skillsList': '<li><strong>Data Analysis &amp; QA:</strong> Data Cleaning, Data Validation, Data Classification, Data Quality Assurance, Exploratory Data Analysis (EDA), Dashboard &amp; Data Visualization</li><li><strong>Tools &amp; Programming:</strong> Python (pandas, matplotlib, seaborn), SQL/MySQL, Tableau, Microsoft Excel, Google Sheets, Power BI (learning)</li><li><strong>Soft Skills &amp; Workflow:</strong> Analytical Thinking, Problem Solving, Attention to Detail &amp; Data Auditing, Time Management, Teamwork, Git/GitHub</li>',
    'cv.eduTitle': 'EDUCATION',
    'cv.eduDetail': 'B.Sc. in Information Systems | GPA: 3.85 / 4.00',
    'cv.expTitle': 'WORK EXPERIENCE',
    'cv.exp0': '<li>Processed and classified visual data for 2D Traffic Sign (TSR), 2D Traffic Light (illuminated light states), and 3D Occupancy (OCC) projects supporting autonomous driving AI development.</li><li>Completed an average of 1,500+ bounding boxes per day in 2D Traffic Sign Recognition (TSR) according to project quality guidelines.</li><li>Completed an average of 5 OCC scenes per day by annotating traffic signs in LiDAR point clouds, color-based segmentation, and 3D spatial classification.</li><li>Reviewed annotation outputs, identified errors, and delivered feedback to maintain dataset accuracy and consistency.</li>',
    'cv.exp1Header': 'GOVOKASI — Data Entry - Project Based, Remote',
    'cv.exp1': '<li>Classified and revised over 43,000 image records so the dataset was structured and ready for downstream use.</li><li>Validated industry categories via visual checks to maintain consistent data classification.</li><li>Standardized brand naming conventions to keep records uniform and identifiable.</li><li>Collaborated with the team to meet data processing targets on schedule.</li>',
    'cv.exp2Header': 'PT Galaxy Medika Perkasa — Medical Check-Up Registration (Freelance)',
    'cv.exp2': '<li>Handled registration for over 200 patients per day during corporate medical check-up operations.</li><li>Entered and verified administrative details and baseline screening results to support complete record-keeping.</li><li>Audited patient details and registration workflow to prevent duplicate records.</li>',
    'cv.projTitle': 'DATA ANALYSIS PROJECTS',
    'cv.projList': '<div><div style="font-weight:800;">US Airline Delay Analysis 2016–2022 | Tableau (Personal Project)</div><ul style="padding-left:18px;margin-top:3px;"><li>Analyzed US flight delay records across 2016–2022 to uncover delay patterns and contributing factors.</li><li>Built an interactive Tableau dashboard visualizing trends by year, carrier, delay cause (late aircraft delay &amp; carrier delay), and airport location.</li></ul></div><div><div style="font-weight:800;">E-Commerce Sales Analysis | SQL &amp; Excel Visualization</div><ul style="padding-left:18px;margin-top:3px;"><li>Cleaned e-commerce transaction records and conducted exploratory data analysis using SQL queries in MySQL and Excel charts to map monthly revenue trends, top products, and customer spending behavior.</li></ul></div><div><div style="font-weight:800;">Titanic Passenger Data Analysis | Python (Personal Project)</div><ul style="padding-left:18px;margin-top:3px;"><li>Performed exploratory data analysis (EDA) with Python, pandas, seaborn, and matplotlib: missing value audit, descriptive statistics, and age distribution plots.</li><li>Visualized passenger age distribution and summarized dataset quality (891 rows, 15 columns).</li></ul></div>',
    'cv.certTitle': 'DATA ANALYST CERTIFICATIONS & TRAINING',
    'cv.certList': '<li>Data Analyst Bootcamp (Intermediate) - Karirnex, 2025</li><li>Business Intelligence Bootcamp - Digital Skola (in progress)</li><li>Intro to Data Analytics (Mini Course) - RevoU, 2024</li>',
    'cv.langTitle': 'LANGUAGES',
    'cv.langText': 'Indonesian (Fluent) | English (Basic)',
    'cv.orgTitle': 'ORGANIZATIONAL EXPERIENCE',
    'cv.orgList': '<li><strong>Bawaslu — Polling Station Supervisor (PTPS)</strong> (November 2024): Monitored voting and counting procedures and submitted timely oversight reports.</li><li><strong>Karang Taruna RW — Committee Member</strong> (August 2024 – Sep 2026): Collaborated on community event operations, coordinating equipment, participants, and schedules.</li>',

    toastEmailCopied: 'Email rayhanfadhilah01@gmail.com copied!',
    toastPhoneCopied: 'Phone/WA (+62) 898 7944 081 copied!',
    toastLangSwitched: 'Language switched to English',
    mediaTableauBtn: 'Load interactive dashboard ↗',
    mediaTableauCap: 'TABLEAU DASHBOARD — AIRPORT MAP, CARRIER DELAYS, YEARLY TREND',
    mediaPdfReadBtn: 'Read full report (PDF) here ↗',
    mediaPdfOpenBtn: 'Open / Download PDF ↓',
    mediaSqlBtn: 'Download latihan.sql ↓',
    mediaEcomCap1: 'QUERY & CHART — MONTHLY REVENUE TREND',
    mediaEcomCap2: 'QUERY & CHART — TOP 10 SELLING PRODUCTS',
    mediaEcomCap3: 'QUERY & CHART — TOP 10 CUSTOMER COUNTRIES',
    mediaEcomCap4: 'QUERY & CHART — TOP 10 CUSTOMERS BY SPENDING',
    mediaTitanicCap: 'OUTPUT — PASSENGER AGE DISTRIBUTION (HISTPLOT + KDE)',
    mediaAnnoCap1: '2D TRAFFIC SIGN RECOGNITION (TSR) — BOUNDING BOX & SIGN CLASSIFICATION',
    mediaAnnoCap2: '2D TRAFFIC LIGHT — SIGNAL BOUNDING BOX & ILLUMINATED STATE LABELING',
    mediaAnnoCap3: '3D OCCUPANCY (OCC) — LIDAR POINT CLOUD SEGMENTATION + 2D CAMERA REFERENCE'
  }
};

// 7. Bilingual Case Study Modal Data (04 Pure Data Analytics / Data QA Cases)
var PROJECTS_I18N = {
  id: [
    {
      badge: 'CASE 01 // TABLEAU PERSONAL PROJECT',
      title: 'US Airline Delay Analysis (2016–2022)',
      sub: 'Visualisasi Tren Multi-Tahun Keterlambatan Penerbangan AS & Analisis Akar Masalah',
      metrics: [
        { k: 'PERIODE DATA', v: 'Des 2016 – Jun 2022' },
        { k: 'PENYEBAB TERBESAR', v: 'Late Aircraft (14.56B)' },
        { k: 'TOTAL ARR_DELAY', v: '38.61B (Tableau)' }
      ],
      problem: 'Maskapai dan otoritas bandara menghadapi fluktuasi keterlambatan penerbangan yang kompleks sepanjang Desember 2016–Juni 2022, sehingga dibutuhkan pemetaan visual yang jelas untuk memisahkan penyebab operasional internal dari gangguan eksternal.',
      methodology: 'Mengolah dataset penerbangan AS multi-tahun berdasarkan bulan/tahun, maskapai, lokasi bandara, dan 5 kategori penyebab keterlambatan (carrier, late aircraft, NAS, weather, security), lalu merancang dashboard interaktif Tableau dengan peta geografis, bar chart maskapai, dan line chart tren.',
      insights: 'Dari total 38,61B arr_delay, faktor terbesar adalah Late Aircraft Delay (14,56B) dan Carrier Delay (13,35B), diikuti NAS Delay (8,48B). Southwest Airlines (WN) mencatat total arr_delay tertinggi (>6B), tren rata-rata carrier delay memuncak sekitar 2020 (56,3%), dan bandara pantai Timur serta Barat menjadi titik padat delay.',
      impact: 'Membantu tim operasional memprioritaskan mitigasi pada domino keterlambatan pesawat (late aircraft propagation) dan penjadwalan maskapai di hub berisiko tinggi, ketimbang hanya berfokus pada faktor cuaca atau keamanan.',
      tags: ['Tableau', 'Data Cleaning', 'Root Cause Analysis', 'Geospatial Visualization'],
      repo: 'https://github.com/reyfa18/analisis_data_US_airline_delay'
    },
    {
      badge: 'CASE 02 // SQL & BI PERSONAL PROJECT',
      title: 'E-Commerce Sales Analysis (SQL & Excel)',
      sub: 'Data Cleaning & Exploratory Data Analysis dengan MySQL & Visualisasi Excel',
      metrics: [
        { k: 'PERIODE DATA', v: 'Des 2010 – Des 2011' },
        { k: 'TOP MARKET', v: 'UK (3.921 Pelanggan)' },
        { k: 'PARETO PELANGGAN', v: '10% = ~60% Revenue' }
      ],
      problem: 'Dataset transaksi e-commerce Kaggle memiliki nilai kosong pada InvoiceNo, CustomerID, dan Description, format tanggal string, serta baris retur (Quantity <= 0) yang perlu dibersihkan agar metrik penjualan akurat.',
      methodology: 'Membangun database MySQL (ecommerce_db), mengimpor CSV via LOAD DATA INFILE, membersihkan data (menghapus kolom kunci kosong, menghapus retur Quantity <= 0, konversi InvoiceDate dengan STR_TO_DATE), lalu menjalankan 4 query agregasi utama dan memvisualisasikannya di Excel.',
      insights: 'Pendapatan melonjak tajam pada Q4 (puncak November 2011 mendekati 1,16M) yang menandakan musim belanja akhir tahun. Produk terlaris adalah "PAPER CRAFT , LITTLE BIRDIE" (80.995 unit) & "MEDIUM CERAMIC TOP STORAGE JAR" (77.916). Inggris mendominasi dengan 3.921 pelanggan (diikuti Jerman 94 & Prancis 87), dan sekitar 10% pelanggan teratas menyumbang ~60% pendapatan.',
      impact: 'Memberikan dasar kuantitatif bagi tim bisnis untuk menyiapkan stok produk terlaris menjelang Q4, fokus kampanye retensi pada segmen 10% pelanggan bernilai tinggi, dan memprioritaskan pasar Inggris.',
      tags: ['SQL', 'MySQL', 'Data Cleaning', 'Exploratory Data Analysis', 'Excel Visualization'],
      repo: 'https://github.com/reyfa18/E-Commerce-Sales-Analysis-using-SQL'
    },
    {
      badge: 'CASE 03 // PYTHON PERSONAL PROJECT',
      title: 'Analisis Data Penumpang Titanic (EDA)',
      sub: 'Eksplorasi Struktur Data, Missing Value & Distribusi Umur dengan Python',
      metrics: [
        { k: 'DATASET', v: '891 Baris • 15 Kolom' },
        { k: 'AUDIT UMUR', v: '714 Terisi • 177 Kosong' },
        { k: 'MEDIAN / RATA-RATA', v: '28 thn / 29,7 thn' }
      ],
      problem: 'Sebelum membangun analisis lanjutan atau pemodelan, dataset penumpang Titanic perlu diaudit kualitas datanya: tipe data, kolom dengan nilai hilang ekstrem, dan sebaran karakteristik usia penumpang.',
      methodology: 'Memuat dataset Titanic melalui seaborn dengan pandas, memeriksa struktur & tipe data (df.info()), menghitung jumlah missing value per kolom (df.isnull().sum()), menghitung statistik deskriptif (df.describe()), dan memplot histogram + kurva KDE menggunakan seaborn & matplotlib.',
      insights: 'Ditemukan 177 nilai kosong pada kolom age dari 891 baris, 688 nilai kosong pada kolom deck, serta masing-masing 2 pada embarked/embark_town. Dari 714 penumpang dengan usia tercatat, rata-rata usia 29,7 tahun, median 28 tahun (rentang 0,4–80 tahun), dengan mayoritas penumpang berada pada rentang 20–38 tahun.',
      impact: 'Mengilustrasikan alur kerja Exploratory Data Analysis yang disiplin—mendeteksi kelengkapan data sebelum menarik kesimpulan agar strategi imputasi atau pembersihan data selanjutnya tepat sasaran.',
      tags: ['Python', 'pandas', 'seaborn', 'matplotlib', 'EDA'],
      repo: 'https://github.com/reyfa18/analisis_data_penumpang_titanic'
    },
    {
      badge: 'CASE 04 // PRODUCTION DATA OPS & QA',
      title: 'Autonomous AI Visual Annotation & Brand Dataset QA',
      sub: 'Pengolahan 2D TSR, Traffic Light, 3D Occupancy (LiDAR) & Validasi 43.000+ Dataset',
      metrics: [
        { k: '2D TSR RATE', v: '1.500+ BBox/Hari' },
        { k: '3D OCC (LIDAR)', v: '5 Scene/Hari' },
        { k: 'DATASET QA', v: '43.000+ Gambar' }
      ],
      problem: 'Model AI autonomous driving dan sistem klasifikasi industri sangat sensitif terhadap inkonsistensi label, kesalahan koordinat bounding box, segmentasi LiDAR yang kurang presisi, dan penamaan brand yang tidak seragam.',
      methodology: 'Melaksanakan anotasi 2D TSR, identifikasi status warna 2D Traffic Light (Red, Yellow, Green), serta anotasi & segmentasi rambu pada LiDAR point clouds 3D OCC di PT Dalligent Solusi Indonesia; serta validasi kategori industri dan standardisasi brand pada 43.000+ gambar di Govokasi.',
      insights: 'Menjaga konsistensi skema pelabelan dan menekan anomali pada throughput produksi harian tinggi—disiplin ketelitian yang langsung relevan dengan data cleaning dan validasi data sebelum pelaporan analitik.',
      impact: 'Menunjukkan keandalan kerja di lingkungan target produksi nyata dengan volume puluhan ribu data, di mana akurasi label menentukan kualitas output sistem.',
      tags: ['Data Quality Assurance', '2D TSR & Traffic Light', '3D LiDAR OCC', 'Brand Standardization'],
      repo: 'https://github.com/reyfa18'
    }
  ],
  en: [
    {
      badge: 'CASE 01 // TABLEAU PERSONAL PROJECT',
      title: 'US Airline Delay Analysis (2016–2022)',
      sub: 'Multi-Year US Flight Delay Trend Visualization & Root Cause Breakdown',
      metrics: [
        { k: 'DATA PERIOD', v: 'Dec 2016 – Jun 2022' },
        { k: 'TOP CAUSE', v: 'Late Aircraft (14.56B)' },
        { k: 'TOTAL ARR_DELAY', v: '38.61B (Tableau)' }
      ],
      problem: 'Airlines and airport authorities faced complex delay fluctuations across December 2016–June 2022, requiring clear visual segmentation to separate internal operational bottlenecks from external disruptions.',
      methodology: 'Processed multi-year US flight records across date, airline carrier, airport geography, and 5 delay categories (carrier, late aircraft, NAS, weather, security), then designed an interactive Tableau dashboard combining a US airport map, carrier bar chart, and monthly trend line.',
      insights: 'Out of 38.61B total arr_delay, Late Aircraft Delay (14.56B) and Carrier Delay (13.35B) were the largest drivers, followed by NAS Delay (8.48B). Southwest Airlines (WN) recorded the highest total arr_delay (>6B), average carrier delay peaked around 2020 (56.3%), and East/West Coast hubs emerged as primary congestion points.',
      impact: 'Helps operations teams prioritize mitigating cascading aircraft turnarounds (late aircraft propagation) and carrier scheduling at high-traffic hubs rather than focusing solely on weather or security.',
      tags: ['Tableau', 'Data Cleaning', 'Root Cause Analysis', 'Geospatial Visualization'],
      repo: 'https://github.com/reyfa18/analisis_data_US_airline_delay'
    },
    {
      badge: 'CASE 02 // SQL & BI PERSONAL PROJECT',
      title: 'E-Commerce Sales Analysis (SQL & Excel)',
      sub: 'Data Cleaning & Exploratory Data Analysis Using MySQL & Excel Charts',
      metrics: [
        { k: 'DATA PERIOD', v: 'Dec 2010 – Dec 2011' },
        { k: 'TOP MARKET', v: 'UK (3,921 Customers)' },
        { k: 'CUSTOMER PARETO', v: '10% = ~60% Revenue' }
      ],
      problem: 'The Kaggle e-commerce transaction dataset contained blank identifiers/descriptions, raw text timestamps, and return entries (Quantity <= 0) requiring thorough cleaning prior to business reporting.',
      methodology: 'Created the ecommerce_db schema in MySQL, imported CSV data via LOAD DATA INFILE, cleaned invalid records (removed blank InvoiceNo/CustomerID/Description, filtered Quantity <= 0, parsed InvoiceDate using STR_TO_DATE), and executed 4 analytical SQL queries visualized in Excel.',
      insights: 'Revenue surged strongly in Q4 (peaking in November 2011 near 1.16M), highlighting year-end seasonality. Top-selling items included "PAPER CRAFT , LITTLE BIRDIE" (80,995 units) and "MEDIUM CERAMIC TOP STORAGE JAR" (77,916 units). The UK led with 3,921 customers (vs. Germany 94, France 87), while roughly 10% of customers generated ~60% of total revenue.',
      impact: 'Provides quantitative guidance for inventory stocking ahead of Q4 demand spikes, targeted VIP retention campaigns for the top 10% customer segment, and market prioritization in the UK.',
      tags: ['SQL', 'MySQL', 'Data Cleaning', 'Exploratory Data Analysis', 'Excel Visualization'],
      repo: 'https://github.com/reyfa18/E-Commerce-Sales-Analysis-using-SQL'
    },
    {
      badge: 'CASE 03 // PYTHON PERSONAL PROJECT',
      title: 'Titanic Passenger Data Analysis (EDA)',
      sub: 'Schema Audit, Missing Value Profiling & Age Distribution in Python',
      metrics: [
        { k: 'DATASET', v: '891 Rows • 15 Cols' },
        { k: 'AGE AUDIT', v: '714 Valid • 177 Null' },
        { k: 'MEDIAN / MEAN', v: '28 yrs / 29.7 yrs' }
      ],
      problem: 'Before running downstream predictive or comparative analysis, the Titanic passenger dataset required a structured quality audit covering data types, severe missingness, and age distribution.',
      methodology: 'Loaded the Titanic dataset via seaborn and pandas, inspected schema and data types (df.info()), quantified missing values per column (df.isnull().sum()), generated summary statistics (df.describe()), and plotted an age histogram with KDE overlay using seaborn and matplotlib.',
      insights: 'Identified 177 missing values in age (out of 891 rows), 688 missing in deck, and 2 each in embarked/embark_town. Among the 714 passengers with recorded ages, mean age was 29.7 years and median 28 years (range 0.4–80), concentrated largely between ages 20 and 38.',
      impact: 'Demonstrates disciplined first-mile EDA habits—auditing completeness and distributions before drawing conclusions or choosing imputation strategies.',
      tags: ['Python', 'pandas', 'seaborn', 'matplotlib', 'EDA'],
      repo: 'https://github.com/reyfa18/analisis_data_penumpang_titanic'
    },
    {
      badge: 'CASE 04 // PRODUCTION DATA OPS & QA',
      title: 'Autonomous AI Visual Annotation & Brand Dataset QA',
      sub: '2D TSR, Traffic Light, 3D Occupancy (LiDAR) & 43,000+ Image Dataset QA',
      metrics: [
        { k: '2D TSR RATE', v: '1,500+ BBox/Day' },
        { k: '3D OCC (LIDAR)', v: '5 Scenes/Day' },
        { k: 'DATASET QA', v: '43,000+ Images' }
      ],
      problem: 'Autonomous driving perception models and industry classification pipelines are highly sensitive to label inconsistencies, inaccurate bounding boxes, imprecise LiDAR point-cloud segmentation, and unstandardized brand naming.',
      methodology: 'Executed 2D TSR annotation, 2D Traffic Light illuminated state labeling (Red, Yellow, Green), and 3D OCC traffic-sign annotation & segmentation inside LiDAR point clouds at PT Dalligent Solusi Indonesia; plus category validation and brand standardization across 43,000+ images at Govokasi.',
      insights: 'Maintained strict schema consistency and reduced labeling anomalies under high daily production quotas—the exact QA mindset applied to data cleaning before analytical reporting.',
      impact: 'Proves operational reliability under real production SLAs at tens-of-thousands scale where label precision directly governs downstream model quality.',
      tags: ['Data Quality Assurance', '2D TSR & Traffic Light', '3D LiDAR OCC', 'Brand Standardization'],
      repo: 'https://github.com/reyfa18'
    }
  ]
};

// 8. Bilingual Certifications Modal Data (03 Data Analyst / BI Credentials)
var CERTIFICATIONS_I18N = {
  id: [
    {
      badge: 'INTENSIVE DATA ANALYST BOOTCAMP // 2025',
      title: 'Bootcamp Data Analyst',
      issuer: 'Karirnex by PT Ebiz Karisma Internasional',
      meta: [
        { k: 'NO. SERTIFIKAT', v: '05140/.../KRX/XI/2025' },
        { k: 'LEVEL KEAHLIAN', v: 'Intermediate' },
        { k: 'PERIODE', v: '25–29 Nov 2025' }
      ],
      summary: 'Program intensif "Bootcamp Data Analyst Pakai Excel, SQL, & Persiapan Kerja" dengan predikat keahlian Intermediate, mencakup pembersihan dataset mentah, kueri SQL, Exploratory Data Analysis (EDA), hingga penyusunan visualisasi bisnis.',
      units: [
        'Data Cleaning & Preprocessing: Menangani missing values, duplikasi data, inkonsistensi format, dan validasi anomali dataset.',
        'SQL Querying & Aggregation: Melakukan filtering, grouping, join antar tabel, dan perhitungan metrik bisnis pada dataset berskala besar.',
        'Python EDA & Visualization: Menganalisis pola statistik menggunakan pandas, seaborn, dan matplotlib serta membangun dashboard interaktif di Tableau dan Excel.'
      ],
      application: 'Diterapkan dalam pengerjaan proyek US Airline Delay Analysis (2016–2022) di Tableau, E-Commerce Sales Analysis dengan SQL & Excel, serta Analisis Data Penumpang Titanic menggunakan Python.',
      image: 'assets/certificates/karirnex-data-analyst.jpg',
      imageCap: 'CERTIFICATE OF APPRECIATION KARIRNEX — LEVEL INTERMEDIATE (NOV 2025)',
      tags: ['Data Cleaning', 'SQL Querying', 'Python (pandas, seaborn)', 'Tableau Dashboard', 'Intermediate']
    },
    {
      badge: 'PELATIHAN SEDANG BERJALAN // ON-GOING',
      title: 'Business Intelligence Bootcamp',
      issuer: 'Digital Skola',
      meta: [
        { k: 'PENYELENGGARA', v: 'Digital Skola' },
        { k: 'STATUS', v: 'Sedang Berjalan' },
        { k: 'FOKUS', v: 'BI & Power BI' }
      ],
      summary: 'Pelatihan Business Intelligence yang sedang berlangsung untuk memperdalam perancangan KPI, pemodelan data bisnis, dan pembuatan dashboard menggunakan Power BI serta SQL.',
      units: [
        'Perancangan metrik bisnis, KPI tracking, dan alur pelaporan Business Intelligence end-to-end.',
        'Pengembangan skill Power BI (sedang dipelajari) untuk melengkapi penguasaan Tableau dan Microsoft Excel.',
        'Analytical storytelling guna menyampaikan temuan data secara ringkas kepada pemangku kepentingan non-teknis.'
      ],
      application: 'Memperluas cakupan tool BI dari Tableau dan Excel ke ekosistem Power BI serta mempertajam penyusunan narasi dampak bisnis pada setiap proyek portofolio.',
      image: '',
      imageCap: '',
      tags: ['Business Intelligence', 'Power BI (Learning)', 'KPI Modeling', 'SQL & Storytelling']
    },
    {
      badge: '2-WEEKS CERTIFIED MINI COURSE // 2024',
      title: 'Intro to Data Analytics',
      issuer: 'RevoU',
      meta: [
        { k: 'PENYELENGGARA', v: 'RevoU' },
        { k: 'TANGGAL TERBIT', v: '5 Juli 2024' },
        { k: 'DURASI', v: '2 Minggu' }
      ],
      summary: 'Sertifikat kelulusan kursus online bersertifikat selama 2 minggu di RevoU yang memperkenalkan fondasi analisis data, kerangka berpikir analitis, dan penyampaian insight bisnis.',
      units: [
        'Pengenalan siklus kerja Data Analyst: mendefinisikan problem bisnis, menyiapkan data, dan menyusun metrik.',
        'Teknik eksplorasi data dasar dan interpretasi pola untuk mendukung keputusan tim bisnis.',
        'Pengenalan praktik komunikasi insight visual yang ringkas dan relevan bagi stakeholder.'
      ],
      application: 'Menjadi titik awal terstruktur dalam membangun proyek-proyek analitik lanjutan menggunakan SQL, Python, dan Tableau.',
      image: 'assets/certificates/revou-data-analytics.jpg',
      imageCap: 'SERTIFIKAT KELULUSAN REVOU — INTRO TO DATA ANALYTICS (5 JULI 2024)',
      tags: ['RevoU', 'Data Analytics Foundations', 'Business Metrics', 'Analytical Thinking']
    }
  ],
  en: [
    {
      badge: 'INTENSIVE DATA ANALYST BOOTCAMP // 2025',
      title: 'Data Analyst Bootcamp',
      issuer: 'Karirnex by PT Ebiz Karisma Internasional',
      meta: [
        { k: 'CERTIFICATE NO.', v: '05140/.../KRX/XI/2025' },
        { k: 'SKILL LEVEL', v: 'Intermediate' },
        { k: 'PERIOD', v: '25–29 Nov 2025' }
      ],
      summary: 'Project-based intensive training ("Bootcamp Data Analyst using Excel, SQL, & Career Prep") achieved at the Intermediate skill level, covering raw data cleaning, SQL querying, Python EDA, and business dashboard reporting.',
      units: [
        'Data Cleaning & Preprocessing: Handling missing values, duplicates, format inconsistencies, and dataset anomalies.',
        'SQL Querying & Aggregation: Filtering, grouping, multi-table joins, and business metric calculations at scale.',
        'Python EDA & Visualization: Analyzing statistical distributions with pandas, seaborn, and matplotlib and building interactive Tableau & Excel dashboards.'
      ],
      application: 'Applied across the US Airline Delay Analysis (2016–2022) Tableau dashboard, E-Commerce SQL & Excel sales analysis, and Titanic Python EDA project.',
      image: 'assets/certificates/karirnex-data-analyst.jpg',
      imageCap: 'KARIRNEX CERTIFICATE OF APPRECIATION — INTERMEDIATE LEVEL (NOV 2025)',
      tags: ['Data Cleaning', 'SQL Querying', 'Python (pandas, seaborn)', 'Tableau Dashboard', 'Intermediate']
    },
    {
      badge: 'ACTIVE TRAINING // IN PROGRESS',
      title: 'Business Intelligence Bootcamp',
      issuer: 'Digital Skola',
      meta: [
        { k: 'PROVIDER', v: 'Digital Skola' },
        { k: 'STATUS', v: 'In Progress' },
        { k: 'FOCUS', v: 'BI & Power BI' }
      ],
      summary: 'Ongoing Business Intelligence bootcamp focused on strengthening KPI design, business data modeling, and dashboard reporting with Power BI and SQL.',
      units: [
        'Designing business metrics, KPI tracking frameworks, and end-to-end BI reporting pipelines.',
        'Building hands-on Power BI skills (currently learning) to complement Tableau and Microsoft Excel proficiency.',
        'Analytical storytelling to communicate data insights concisely to non-technical stakeholders.'
      ],
      application: 'Expanding BI capabilities from Tableau and Excel into Power BI while sharpening business-impact framing across portfolio case studies.',
      image: '',
      imageCap: '',
      tags: ['Business Intelligence', 'Power BI (Learning)', 'KPI Modeling', 'SQL & Storytelling']
    },
    {
      badge: '2-WEEKS CERTIFIED MINI COURSE // 2024',
      title: 'Intro to Data Analytics',
      issuer: 'RevoU',
      meta: [
        { k: 'PROVIDER', v: 'RevoU' },
        { k: 'ISSUED', v: '5 July 2024' },
        { k: 'DURATION', v: '2 Weeks' }
      ],
      summary: 'Certificate of completion for RevoU’s 2-week certified online course introducing data analytics foundations, structured problem framing, and business insight delivery.',
      units: [
        'Data analytics workflow fundamentals: framing business problems, preparing datasets, and defining metrics.',
        'Foundational data exploration and trend interpretation to support business decisions.',
        'Clear visual insight communication tailored for decision-makers.'
      ],
      application: 'Served as an early structured launchpad toward hands-on SQL, Python, and Tableau portfolio projects.',
      image: 'assets/certificates/revou-data-analytics.jpg',
      imageCap: 'REVOU CERTIFICATE OF COMPLETION — INTRO TO DATA ANALYTICS (5 JULY 2024)',
      tags: ['RevoU', 'Data Analytics Foundations', 'Business Metrics', 'Analytical Thinking']
    }
  ]
};

// 9. Project Media Builder (Localized Captions & Controls)
function mImg(src, alt, cap) {
  return '<figure class="case-fig"><img src="' + src + '" alt="' + alt + '" loading="lazy" />' + (cap ? '<figcaption class="mono">' + cap + '</figcaption>' : '') + '</figure>';
}
function mCode(title, code) {
  return '<div class="case-code"><div class="case-code-title mono">' + title + '</div><pre><code>' + code + '</code></pre></div>';
}

function getProjectMediaHtml(idx, lang) {
  var t = I18N[lang] || I18N.id;
  if (idx === 0) {
    return (
      mImg('assets/images/projects/airline-dashboard-full.png', 'Dashboard Tableau US Airline Delay', t.mediaTableauCap) +
      '<button type="button" class="btn btn-sky" style="padding:8px 16px;font-size:12px;" onclick="loadTableau(this)">' + t.mediaTableauBtn + '</button><div id="tableauSlot"></div>'
    );
  }
  if (idx === 1) {
    return (
      '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      '<button type="button" class="btn btn-sky" style="padding:8px 16px;font-size:12px;" onclick="loadPdf(this)">' + t.mediaPdfReadBtn + '</button>' +
      '<a class="btn btn-surface" style="padding:8px 16px;font-size:12px;" href="assets/docs/E-Commerce_Sales_Analysis_using_SQL.pdf" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">' + t.mediaPdfOpenBtn + '</a>' +
      '<a class="btn btn-surface" style="padding:8px 16px;font-size:12px;" href="assets/docs/latihan.sql" download onclick="event.stopPropagation();">' + t.mediaSqlBtn + '</a>' +
      '</div><div id="pdfSlot"></div>' +
      mCode('SQL — DATA CLEANING', 'DELETE FROM ecommerce_sales\nWHERE InvoiceNo IS NULL OR TRIM(InvoiceNo) = \'\'\n   OR CustomerID IS NULL OR TRIM(CustomerID) = \'\'\n   OR Description IS NULL OR TRIM(Description) = \'\';\n\nDELETE FROM ecommerce_sales WHERE Quantity &lt;= 0;  -- retur\n\nUPDATE ecommerce_sales\nSET InvoiceDate = STR_TO_DATE(InvoiceDate, \'%m/%d/%Y %H:%i\');') +
      '<div class="case-media-grid">' +
      mImg('assets/images/projects/ecommerce-1.jpg', 'Monthly revenue trend chart', t.mediaEcomCap1) +
      mImg('assets/images/projects/ecommerce-2.jpg', 'Top 10 selling products chart', t.mediaEcomCap2) +
      mImg('assets/images/projects/ecommerce-3.jpg', 'Top 10 customer countries chart', t.mediaEcomCap3) +
      mImg('assets/images/projects/ecommerce-4.jpg', 'Top 10 customers by spending chart', t.mediaEcomCap4) +
      '</div>'
    );
  }
  if (idx === 2) {
    return (
      mImg('assets/images/projects/titanic-distribusi-umur.png', 'Titanic passenger age distribution histogram', t.mediaTitanicCap) +
      mCode('PYTHON — titanic.py', 'df = sns.load_dataset(\'titanic\')\n\nprint(df.head())          # preview data\nprint(df.info())          # schema & types\nprint(df.isnull().sum())  # missing values\nprint(df.describe())      # descriptive stats\n\nsns.histplot(df[\'age\'].dropna(), bins=20, kde=True)\nplt.title(\'Distribusi Umur Penumpang Titanic\')')
    );
  }
  if (idx === 3) {
    return (
      mImg('assets/images/projects/annotation-2d-tsr.jpg', '2D Traffic Sign Recognition bounding box annotation', t.mediaAnnoCap1) +
      mImg('assets/images/projects/annotation-2d-traffic-light.jpg', '2D Traffic Light bounding box and state annotation', t.mediaAnnoCap2) +
      mImg('assets/images/projects/annotation-3d-occ-lidar.jpg', '3D Occupancy LiDAR point cloud segmentation', t.mediaAnnoCap3)
    );
  }
  return '';
}

function loadPdf(btn) {
  var slot = document.getElementById('pdfSlot');
  if (!slot) return;
  slot.innerHTML = '<iframe title="E-Commerce Sales Analysis using SQL (PDF)" src="assets/docs/E-Commerce_Sales_Analysis_using_SQL.pdf#view=FitH" style="width:100%;height:560px;border:1px solid rgba(17,18,18,0.12);border-radius:8px;margin-top:10px;background:#fff;" loading="lazy"></iframe>';
  btn.style.display = 'none';
}

function loadTableau(btn) {
  var slot = document.getElementById('tableauSlot');
  if (!slot) return;
  slot.innerHTML = '<iframe title="US Airline Delay Dashboard (Tableau Public)" src="https://public.tableau.com/views/DashboardUSAirlaneDelay/DashboardUSAirlineDelay?:showVizHome=no&:embed=true" style="width:100%;height:720px;border:1px solid rgba(17,18,18,0.12);border-radius:8px;margin-top:10px;background:#fff;" loading="lazy"></iframe>';
  btn.style.display = 'none';
}

// 10. Modals (Case Study, Certification, Printable CV) with Scroll Lock
var ACTIVE_CASE_IDX = null;
var ACTIVE_CERT_IDX = null;

function syncModalBodyLock() {
  var anyOpen = document.querySelector('.modal-backdrop.open');
  document.body.style.overflow = anyOpen ? 'hidden' : '';
}

function openCaseModal(idx) {
  var list = PROJECTS_I18N[CURRENT_LANG] || PROJECTS_I18N.id;
  var p = list[idx];
  if (!p) return;
  ACTIVE_CASE_IDX = idx;
  document.getElementById('cmBadge').textContent = p.badge;
  document.getElementById('cmTitle').textContent = p.title;
  document.getElementById('cmSub').textContent = p.sub;
  document.getElementById('cmProblem').textContent = p.problem;
  document.getElementById('cmMethodology').textContent = p.methodology;
  document.getElementById('cmInsights').textContent = p.insights;
  document.getElementById('cmImpact').textContent = p.impact;
  document.getElementById('cmRepoBtn').setAttribute('href', p.repo);

  var mediaHtml = getProjectMediaHtml(idx, CURRENT_LANG);
  document.getElementById('cmMedia').innerHTML = mediaHtml;
  document.getElementById('cmMediaWrap').style.display = mediaHtml ? 'block' : 'none';

  var metricsHtml = p.metrics.map(function (m) {
    return '<div><div class="mono" style="font-size:10px;color:#64748B;">' + m.k + '</div><div style="font-size:14.5px;font-weight:800;margin-top:2px;">' + m.v + '</div></div>';
  }).join('');
  document.getElementById('cmMetrics').innerHTML = metricsHtml;

  var tagsHtml = p.tags.map(function (t) {
    return '<span class="mono" style="background:#F8FAFC;border:1px solid rgba(17,18,18,0.12);padding:4px 10px;border-radius:9999px;font-size:11px;">' + t + '</span>';
  }).join('');
  document.getElementById('cmTags').innerHTML = tagsHtml;

  document.getElementById('caseModal').classList.add('open');
  syncModalBodyLock();
}

function closeCaseModal() {
  ACTIVE_CASE_IDX = null;
  document.getElementById('caseModal').classList.remove('open');
  var mm = document.getElementById('cmMedia');
  if (mm) mm.innerHTML = '';
  syncModalBodyLock();
}

function openCertModal(idx) {
  var list = CERTIFICATIONS_I18N[CURRENT_LANG] || CERTIFICATIONS_I18N.id;
  var c = list[idx];
  if (!c) return;
  ACTIVE_CERT_IDX = idx;
  document.getElementById('certModalBadge').textContent = c.badge;
  document.getElementById('certModalTitle').textContent = c.title;
  document.getElementById('certModalIssuer').textContent = c.issuer;
  document.getElementById('certModalSummary').textContent = c.summary;
  document.getElementById('certModalApplication').textContent = c.application;

  var metaHtml = c.meta.map(function (m) {
    return '<div><div class="mono" style="font-size:10px;color:#64748B;">' + m.k + '</div><div style="font-size:14.5px;font-weight:800;margin-top:2px;">' + m.v + '</div></div>';
  }).join('');
  document.getElementById('certModalMeta').innerHTML = metaHtml;

  var unitsHtml = c.units.map(function (u) {
    return '<li>' + u + '</li>';
  }).join('');
  document.getElementById('certModalUnits').innerHTML = unitsHtml;

  var tagsHtml = c.tags.map(function (t) {
    return '<span class="mono" style="background:#F8FAFC;border:1px solid rgba(17,18,18,0.12);padding:4px 10px;border-radius:9999px;font-size:11px;">' + t + '</span>';
  }).join('');
  document.getElementById('certModalTags').innerHTML = tagsHtml;

  var imgWrap = document.getElementById('certModalImageWrap');
  var imgEl = document.getElementById('certModalImage');
  var imgCap = document.getElementById('certModalImageCap');
  if (imgWrap && imgEl && imgCap) {
    if (c.image) {
      imgEl.setAttribute('src', c.image);
      imgEl.setAttribute('alt', c.title);
      imgCap.textContent = c.imageCap || '';
      imgWrap.style.display = 'block';
    } else {
      imgEl.setAttribute('src', '');
      imgWrap.style.display = 'none';
    }
  }

  document.getElementById('certModal').classList.add('open');
  syncModalBodyLock();
}

function closeCertModal() {
  ACTIVE_CERT_IDX = null;
  document.getElementById('certModal').classList.remove('open');
  syncModalBodyLock();
}

function openCvModal() {
  document.getElementById('cvModal').classList.add('open');
  syncModalBodyLock();
}

function closeCvModal() {
  document.getElementById('cvModal').classList.remove('open');
  syncModalBodyLock();
}

// 11. Language Switching Engine (ID / EN)
function setLanguage(lang, silent) {
  if (lang !== 'id' && lang !== 'en') lang = 'id';
  CURRENT_LANG = lang;
  document.documentElement.setAttribute('lang', lang);

  var dict = I18N[lang];
  if (dict.metaTitle) {
    document.title = dict.metaTitle;
  }

  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    var key = el.getAttribute('data-i18n');
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
    var key = el.getAttribute('data-i18n-html');
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      el.innerHTML = dict[key];
    }
  });

  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    var isActive = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  if (ACTIVE_CASE_IDX !== null && document.getElementById('caseModal').classList.contains('open')) {
    openCaseModal(ACTIVE_CASE_IDX);
  }
  if (ACTIVE_CERT_IDX !== null && document.getElementById('certModal').classList.contains('open')) {
    openCertModal(ACTIVE_CERT_IDX);
  }

  try {
    localStorage.setItem('portfolio_lang', lang);
  } catch (e) {
    // ignore storage restriction
  }

  if (!silent) {
    showToast(dict.toastLangSwitched);
  }
}

(function initLanguage() {
  var saved = 'id';
  try {
    var stored = localStorage.getItem('portfolio_lang');
    if (stored === 'en' || stored === 'id') saved = stored;
  } catch (e) {
    saved = 'id';
  }
  setLanguage(saved, true);
})();

// 12. Copy to Clipboard + Toast Notification
var toastTimer = null;
function showToast(msg) {
  var toast = document.getElementById('toast');
  var toastMsg = document.getElementById('toastMsg');
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('show');
  }, 2400);
}

function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      showToast(successMsg);
    }).catch(function () {
      fallbackCopy(text, successMsg);
    });
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  var input = document.createElement('input');
  input.value = text;
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch (err) {
    showToast(text);
  }
  document.body.removeChild(input);
}

function copyEmail() {
  var dict = I18N[CURRENT_LANG] || I18N.id;
  copyText('rayhanfadhilah01@gmail.com', dict.toastEmailCopied);
}

function copyPhone() {
  var dict = I18N[CURRENT_LANG] || I18N.id;
  copyText('+628987944081', dict.toastPhoneCopied);
}

// 13. Keyboard Accessibility (Single Escape Handler + Card Enter/Space)
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    closeCaseModal();
    closeCertModal();
    closeCvModal();
    closeMobileMenu();
  }
});

document.querySelectorAll('.work-card, .cert-card').forEach(function (card) {
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', function (e) {
    if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      card.click();
    }
  });
});
