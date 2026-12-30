/* =========================================================================
   NUIT DE LA TRAVERSÉE 2026 — LA MAISON DE LA TRANSFORMATION (MDT COTONOU)
   Interactive Invitation & Downloadable VIP Pass Generator
   ========================================================================= */

(function () {
  'use strict';

  // Optional webhook (e.g. Google Apps Script / Formspree URL) if you ever want cloud sheet logging
  const OPTIONAL_WEBHOOK_URL = '';
  const CHURCH_WHATSAPP = '2290141373741';
  const EVENT_ISO_WAT = '2026-12-31T20:00:00+01:00';
  const LEADS_STORAGE_KEY = 'mdt_traversee_2026_leads';

  // Preload official logos for Canvas rendering
  const logoColorImg = new Image();
  logoColorImg.crossOrigin = 'anonymous';
  logoColorImg.src = './assets/logo-mdt.png';

  // -------------------------------------------------------------------------
  // 1. Animated Golden Bokeh & Confetti Background (60fps Canvas)
  // -------------------------------------------------------------------------
  const bgCanvas = document.getElementById('particles-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let particles = [];
  let burstParticles = [];

  function resizeBg() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeBg);
  resizeBg();

  for (let i = 0; i < 42; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.8 + 0.9,
      vy: -(Math.random() * 0.35 + 0.12),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.55 + 0.15,
      phase: Math.random() * Math.PI * 2
    });
  }

  function triggerGoldConfettiBurst() {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.38;
    const palette = ['#F9DFA0', '#E6B861', '#1261E0', '#FFFFFF'];
    for (let i = 0; i < 75; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 2.5;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: Math.random() * 7 + 4,
        color: palette[i % palette.length],
        life: 1.0,
        rot: Math.random() * Math.PI
      });
    }
  }

  function animateBg() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

    for (const p of particles) {
      p.y += p.vy;
      p.x += p.vx;
      p.phase += 0.02;
      if (p.y < -10) {
        p.y = bgCanvas.height + 10;
        p.x = Math.random() * bgCanvas.width;
      }
      const a = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(245, 203, 121, ${a.toFixed(3)})`;
      bgCtx.fill();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.16;
      b.life -= 0.016;
      b.rot += 0.08;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      bgCtx.save();
      bgCtx.translate(b.x, b.y);
      bgCtx.rotate(b.rot);
      bgCtx.globalAlpha = Math.max(0, b.life);
      bgCtx.fillStyle = b.color;
      bgCtx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.65);
      bgCtx.restore();
    }

    requestAnimationFrame(animateBg);
  }
  requestAnimationFrame(animateBg);

  // -------------------------------------------------------------------------
  // 2. Live Countdown to Dec 31, 2026 20:00 (Cotonou UTC+1)
  // -------------------------------------------------------------------------
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMins = document.getElementById('cd-mins');
  const elSecs = document.getElementById('cd-secs');

  function updateCountdown() {
    const target = new Date(EVENT_ISO_WAT).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    elDays.textContent = String(d).padStart(2, '0');
    elHours.textContent = String(h).padStart(2, '0');
    elMins.textContent = String(m).padStart(2, '0');
    elSecs.textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // -------------------------------------------------------------------------
  // 3. QR Code Helper (uses local qrcode.min.js)
  // -------------------------------------------------------------------------
  function createQrCanvas(text, pixelSize, darkColor, lightColor) {
    const qrCanvas = document.createElement('canvas');
    qrCanvas.width = pixelSize;
    qrCanvas.height = pixelSize;
    const ctx = qrCanvas.getContext('2d');
    ctx.fillStyle = lightColor || '#FFFFFF';
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    if (typeof window.qrcode === 'function') {
      const qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      const pad = Math.floor(pixelSize * 0.07);
      const cell = (pixelSize - pad * 2) / count;
      ctx.fillStyle = darkColor || '#060C1F';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              Math.floor(pad + c * cell),
              Math.floor(pad + r * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
      }
    }
    return qrCanvas;
  }

  function getPublicSiteUrl() {
    const customInput = document.getElementById('qr-url-input');
    if (customInput && customInput.value.trim()) {
      return customInput.value.trim();
    }
    if (window.location.protocol.startsWith('http')) {
      return window.location.origin + window.location.pathname;
    }
    return 'https://nuit-de-la-traversee-mdt.vercel.app';
  }

  // -------------------------------------------------------------------------
  // 4. High-Resolution VIP Invitation Card Generator (1080 x 1520 Canvas)
  // -------------------------------------------------------------------------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCenteredText(ctx, text, cx, startY, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, cx, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, cx, y);
      y += lineHeight;
    }
    return y;
  }

  function drawPersonalizedCard(guest) {
    const canvas = document.getElementById('invitation-canvas');
    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1520;

    // 1. Deep Royal-Navy & Warm Gala Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#07112B');
    bgGrad.addColorStop(0.55, '#0B193D');
    bgGrad.addColorStop(1, '#1A0F04');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Golden top spotlight
    const glow = ctx.createRadialGradient(W / 2, 220, 30, W / 2, 260, 620);
    glow.addColorStop(0, 'rgba(246, 204, 122, 0.30)');
    glow.addColorStop(1, 'rgba(7, 17, 43, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle vertical light pillars
    ctx.strokeStyle = 'rgba(230, 184, 97, 0.06)';
    ctx.lineWidth = 2;
    for (let x = 70; x < W; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // 2. Chiseled Double Gold Gala Border
    roundRect(ctx, 36, 36, W - 72, H - 72, 38);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#E6B861';
    ctx.stroke();

    roundRect(ctx, 54, 54, W - 108, H - 108, 28);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(249, 223, 160, 0.42)';
    ctx.stroke();

    // 3. Official Logo Cream Medallion at Top
    roundRect(ctx, 330, 88, 420, 118, 26);
    ctx.fillStyle = '#FFF9EE';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E6B861';
    ctx.stroke();

    if (logoColorImg.complete && logoColorImg.naturalWidth > 0) {
      const ratio = logoColorImg.naturalWidth / logoColorImg.naturalHeight;
      const lh = 86;
      const lw = Math.min(360, lh * ratio);
      ctx.drawImage(logoColorImg, W / 2 - lw / 2, 104, lw, lh);
    } else {
      ctx.fillStyle = '#7A4B12';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('La Maison de la Transformation', W / 2, 156);
    }

    // Pass Number Pill
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E6B861';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`CARTE D'INVITATION PERSONNELLE  •  N° ${guest.passId}`, W / 2, 254);

    // 4. Event Title
    const titleGrad = ctx.createLinearGradient(200, 280, 880, 390);
    titleGrad.addColorStop(0, '#FFF6DF');
    titleGrad.addColorStop(0.5, '#F2C36B');
    titleGrad.addColorStop(1, '#C98E2B');
    ctx.fillStyle = titleGrad;
    ctx.font = '900 66px "Cinzel", Georgia, serif';
    ctx.fillText('NUIT DE LA', W / 2, 336);
    ctx.fillText('TRAVERSÉE', W / 2, 412);

    // Date & Time Royal-Blue Pill
    roundRect(ctx, 190, 444, 700, 74, 22);
    ctx.fillStyle = '#1261E0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('JEUDI 31 DÉC 2026  •  20H00 – 02H00', W / 2, 492);

    // 5. Personalized Guest VIP Box
    roundRect(ctx, 92, 556, W - 184, 258, 28);
    ctx.fillStyle = 'rgba(6, 13, 34, 0.88)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#E6B861';
    ctx.stroke();

    ctx.fillStyle = '#B8C4DC';
    ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('INVITÉ(E) SPÉCIAL(E)', W / 2, 606);

    // Auto-fit Guest Name size
    let nameFontSize = 54;
    const cleanName = guest.name.toUpperCase();
    ctx.font = `900 ${nameFontSize}px "Cinzel", Georgia, serif`;
    while (ctx.measureText(cleanName).width > W - 260 && nameFontSize > 30) {
      nameFontSize -= 2;
      ctx.font = `900 ${nameFontSize}px "Cinzel", Georgia, serif`;
    }
    ctx.fillStyle = '#F9DFA0';
    ctx.fillText(cleanName, W / 2, 678);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Tél : ${guest.phone}   •   ${guest.mode}`, W / 2, 736);

    ctx.fillStyle = '#86EFAC';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('✓ ACCÈS GRATUIT — ENTRÉE LIBRE', W / 2, 782);

    // 6. Host & Practical Venue Details Box
    roundRect(ctx, 92, 846, W - 184, 330, 26);
    ctx.fillStyle = 'rgba(255, 249, 238, 0.96)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E6B861';
    ctx.stroke();

    ctx.fillStyle = '#7A4B12';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HÔTE & ORATEUR', W / 2, 892);

    ctx.fillStyle = '#07112B';
    ctx.font = '900 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Berger CARLOS AMOUSSOU', W / 2, 936);

    // Divider
    ctx.strokeStyle = 'rgba(7, 17, 43, 0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(160, 962);
    ctx.lineTo(W - 160, 962);
    ctx.stroke();

    ctx.fillStyle = '#1261E0';
    ctx.font = '900 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('📍 MDT COTONOU — SAINTE-RITA', W / 2, 1004);

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    wrapCenteredText(
      ctx,
      'La Maison Blanche, dans la 2è rue à droite après la station JNP en quittant Wologuèdé.',
      W / 2,
      1044,
      W - 260,
      34
    );

    // Dress code row inside cream card
    const swatchY = 1134;
    const swatches = [
      { color: '#1261E0', x: W / 2 - 225 },
      { color: '#FFFFFF', x: W / 2 - 190 },
      { color: '#E6B861', x: W / 2 - 155 }
    ];
    for (const sw of swatches) {
      ctx.beginPath();
      ctx.arc(sw.x, swatchY - 8, 12, 0, Math.PI * 2);
      ctx.fillStyle = sw.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#07112B';
      ctx.stroke();
    }
    ctx.fillStyle = '#07112B';
    ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DRESS CODE : BLEU – BLANC – OR', W / 2 + 52, swatchY);

    // 7. Bottom Footer with QR Code + Infoline
    const qrCanvas = createQrCanvas(getPublicSiteUrl(), 184, '#07112B', '#FFFFFF');
    roundRect(ctx, 96, 1212, 204, 204, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.drawImage(qrCanvas, 106, 1222, 184, 184);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F9DFA0';
    ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('INFOLINE & ORIENTATION', 332, 1262);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('+229 01 41 37 37 41', 332, 1312);

    ctx.fillStyle = '#B8C4DC';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('En présentiel & En direct sur YouTube :', 332, 1358);
    ctx.fillStyle = '#E6B861';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('@LAMAISONDELATRANSFORMATION', 332, 1390);
  }

  // -------------------------------------------------------------------------
  // 5. Form Handling, Local Lead Save & Download / WhatsApp / Share
  // -------------------------------------------------------------------------
  const modeOptions = document.querySelectorAll('.mode-option');
  modeOptions.forEach((opt) => {
    opt.addEventListener('click', () => {
      modeOptions.forEach((o) => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });

  const form = document.getElementById('invite-form');
  const formView = document.getElementById('form-view');
  const resultView = document.getElementById('result-view');
  const errEl = document.getElementById('form-error');
  let currentGuest = null;

  function saveLead(guest) {
    try {
      const existing = JSON.parse(localStorage.getItem(LEADS_STORAGE_KEY) || '[]');
      existing.push(guest);
      localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(existing));
      updateAdminButtonVisibility();
    } catch (_) {}

    if (OPTIONAL_WEBHOOK_URL) {
      fetch(OPTIONAL_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guest),
        mode: 'no-cors'
      }).catch(() => {});
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value.trim();
    const phone = document.getElementById('guest-phone').value.trim();
    const modeInput = document.querySelector('input[name="attendanceMode"]:checked');
    const mode = modeInput ? modeInput.value : 'En présentiel (Cotonou)';

    if (name.length < 2) {
      errEl.textContent = 'Merci d’indiquer ton prénom et ton nom.';
      errEl.hidden = false;
      return;
    }
    if (phone.replace(/\D/g, '').length < 6) {
      errEl.textContent = 'Merci d’indiquer un numéro de téléphone ou WhatsApp valide.';
      errEl.hidden = false;
      return;
    }
    errEl.hidden = true;

    const passId = 'MDT-' + String(Math.floor(1000 + Math.random() * 9000));
    currentGuest = {
      passId,
      name,
      phone,
      mode,
      createdAt: new Date().toISOString()
    };

    saveLead(currentGuest);
    drawPersonalizedCard(currentGuest);

    // Prepare WhatsApp confirmation link
    const waText = encodeURIComponent(
      `Bonjour La Maison de la Transformation ! ✨\nJe suis *${name}* (${phone}).\nJe viens de générer ma carte d'invitation *${passId}* (${mode}) pour la *Nuit de la Traversée* du 31 Décembre à 20H !`
    );
    document.getElementById('btn-whatsapp-confirm').href = `https://wa.me/${CHURCH_WHATSAPP}?text=${waText}`;

    formView.hidden = true;
    resultView.hidden = false;
    triggerGoldConfettiBurst();
    resultView.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.getElementById('btn-download').addEventListener('click', () => {
    const canvas = document.getElementById('invitation-canvas');
    const safeSlug = (currentGuest ? currentGuest.name : 'Invite')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const filename = `Invitation-Nuit-Traversee-${safeSlug || 'MDT'}.png`;

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    }, 'image/png');
  });

  document.getElementById('btn-share-friend').addEventListener('click', async () => {
    const shareUrl = getPublicSiteUrl();
    const shareData = {
      title: 'Invitation — Nuit de la Traversée 2026 (MDT Cotonou)',
      text: 'Obtiens ta carte d’invitation personnelle gratuite pour la Nuit de la Traversée ce 31 Décembre dès 20H à Cotonou Sainte-Rita !',
      url: shareUrl
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (_) {}
    }
    try {
      await navigator.clipboard.writeText(`${shareData.text} ${shareUrl}`);
      alert('Lien d’invitation copié ! Tu peux le coller sur WhatsApp.');
    } catch (_) {}
  });

  document.getElementById('btn-reset-form').addEventListener('click', () => {
    form.reset();
    modeOptions.forEach((o, i) => o.classList.toggle('active', i === 0));
    resultView.hidden = true;
    formView.hidden = false;
  });

  // -------------------------------------------------------------------------
  // 6. Mobilizer Full-Screen QR Modal & Printable A4 6-QR Coupon Sheet
  // -------------------------------------------------------------------------
  const qrModal = document.getElementById('qr-modal');
  const qrMount = document.getElementById('modal-qr-mount');
  const qrUrlInput = document.getElementById('qr-url-input');

  function renderMobilizerQr() {
    const url = getPublicSiteUrl();
    qrMount.innerHTML = '';
    const c = createQrCanvas(url, 320, '#000000', '#FFFFFF');
    qrMount.appendChild(c);
  }

  function openQrModal() {
    if (!qrUrlInput.value) {
      qrUrlInput.value = window.location.protocol.startsWith('http')
        ? window.location.origin + window.location.pathname
        : 'https://nuit-de-la-traversee-mdt.vercel.app';
    }
    renderMobilizerQr();
    qrModal.hidden = false;
  }

  document.getElementById('btn-open-qr').addEventListener('click', openQrModal);
  document.getElementById('btn-footer-qr').addEventListener('click', openQrModal);
  document.getElementById('btn-close-qr').addEventListener('click', () => {
    qrModal.hidden = true;
  });
  qrModal.addEventListener('click', (e) => {
    if (e.target === qrModal) qrModal.hidden = true;
  });
  qrUrlInput.addEventListener('input', renderMobilizerQr);

  document.getElementById('btn-download-qr-png').addEventListener('click', () => {
    const c = createQrCanvas(getPublicSiteUrl(), 900, '#000000', '#FFFFFF');
    c.toBlob((blob) => {
      if (!blob) return;
      const u = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = u;
      a.download = 'QR-Invitation-Nuit-Traversee-MDT.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(u), 2000);
    }, 'image/png');
  });

  document.getElementById('btn-print-qr-sheet').addEventListener('click', () => {
    const grid = document.getElementById('print-grid-mount');
    grid.innerHTML = '';
    const targetUrl = getPublicSiteUrl();

    for (let i = 0; i < 6; i++) {
      const coupon = document.createElement('div');
      coupon.className = 'print-coupon';
      coupon.innerHTML = `
        <img class="p-logo" src="./assets/logo-mdt-bw.png" alt="La Maison de la Transformation" />
        <div>
          <div style="font-size:8pt;font-style:italic;">Invitation personnelle gratuite</div>
          <h4>NUIT DE LA TRAVERSÉE</h4>
        </div>
        <div class="p-date">JEUDI 31 DÉC 2026 • 20H00 – 02H00</div>
        <div class="p-qr-slot"></div>
        <div class="p-cta">📱 SCANNEZ CE CODE POUR TÉLÉCHARGER<br/>VOTRE CARTE D'INVITATION NOMINATIVE</div>
        <div class="p-loc"><strong>MDT COTONOU – SAINTE-RITA</strong> (2è rue après station JNP)<br/>Berger CARLOS AMOUSSOU • Infoline : +229 01 41 37 37 41</div>
      `;
      coupon.querySelector('.p-qr-slot').appendChild(createQrCanvas(targetUrl, 280, '#000000', '#FFFFFF'));
      grid.appendChild(coupon);
    }

    window.print();
  });

  // -------------------------------------------------------------------------
  // 7. CSV Export for Local Mobilizer Leads (?admin=1 or after registrations)
  // -------------------------------------------------------------------------
  const btnExport = document.getElementById('btn-export-leads');
  function updateAdminButtonVisibility() {
    try {
      const leads = JSON.parse(localStorage.getItem(LEADS_STORAGE_KEY) || '[]');
      const isAdminUrl = window.location.search.includes('admin');
      btnExport.hidden = !(isAdminUrl || leads.length > 0);
      if (leads.length > 0) {
        btnExport.textContent = `📥 Exporter les invités enregistrés sur cet appareil (${leads.length})`;
      }
    } catch (_) {}
  }
  updateAdminButtonVisibility();

  btnExport.addEventListener('click', () => {
    const leads = JSON.parse(localStorage.getItem(LEADS_STORAGE_KEY) || '[]');
    if (!leads.length) return;
    const header = 'Numero_Pass,Nom,Telephone,Participation,Date_Inscription\n';
    const rows = leads
      .map((l) => `"${l.passId}","${l.name.replace(/"/g, '""')}","${l.phone.replace(/"/g, '""')}","${l.mode}","${l.createdAt}"`)
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Invites-Nuit-Traversee-MDT.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
})();
