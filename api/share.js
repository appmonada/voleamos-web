export const config = {
  runtime: 'edge',
};

const SHARE_FN_URL = 'https://uifxmmhetbefdhrxkvue.supabase.co/functions/v1/share-data';
const SITE_ORIGIN = 'https://voleamos-web.vercel.app';
const APK_URL = 'https://github.com/appmonada/voleamos-web/releases/download/v1.0.0/Voleamos-1.0.0.apk';

function esc(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function argbToHex(raw, fallback) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  const unsigned = n >>> 0;
  const rgb = unsigned & 0xffffff;
  return '#' + rgb.toString(16).padStart(6, '0');
}

function formatLimaDate(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Próximamente';
    return new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return 'Próximamente';
  }
}

function cleanNotes(notes) {
  if (!notes) return '';
  return String(notes).split('[voleamos_meta]')[0].trim();
}

function renderShell({ title, description, canonicalPath, appSchemeUrl, badgeText, isLive, cardHtml, livePollerCode }) {
  const fullUrl = `${SITE_ORIGIN}${canonicalPath}`;
  const ogImg = `${SITE_ORIGIN}/og-voleamos.jpg`;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="VOLEAMOS · Vóley en Lima" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(fullUrl)}" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root {
      --navy: #0B1D3A;
      --navy-card: #12284C;
      --coral: #FF5B45;
      --coral-hover: #FF715E;
      --mint: #18C97E;
      --text: #F8FAFC;
      --muted: #94A3B8;
      --border: rgba(255, 255, 255, 0.11);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      background: radial-gradient(circle at 50% 0%, #17376B 0%, #081428 68%);
      color: var(--text);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px 16px 32px;
    }
    .wrap {
      width: 100%;
      max-width: 460px;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }
    .brand {
      font-family: 'Archivo', sans-serif;
      font-weight: 900;
      font-size: 20px;
      letter-spacing: -0.02em;
      text-decoration: none;
      color: #fff;
    }
    .brand span { color: var(--coral); }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      background: ${isLive ? 'rgba(255, 91, 69, 0.18)' : 'rgba(255, 255, 255, 0.1)'};
      border: 1px solid ${isLive ? 'rgba(255, 91, 69, 0.45)' : 'var(--border)'};
      color: ${isLive ? '#FF8575' : '#E2E8F0'};
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--coral);
      animation: pulse 1.4s ease-in-out infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.82); }
    }
    .card {
      background: rgba(18, 40, 76, 0.88);
      backdrop-filter: blur(16px);
      border: 1px solid var(--border);
      border-radius: 24px;
      padding: 24px 20px;
      box-shadow: 0 24px 54px rgba(0, 0, 0, 0.42);
    }
    h1 {
      font-family: 'Archivo', sans-serif;
      font-size: 24px;
      line-height: 1.15;
      margin: 0 0 10px;
      letter-spacing: -0.02em;
    }
    .meta-list {
      display: grid;
      gap: 9px;
      margin: 16px 0;
      padding: 14px;
      border-radius: 16px;
      background: rgba(8, 20, 40, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.07);
      font-size: 14px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    .meta-row span:first-child { color: var(--muted); }
    .meta-row strong { text-align: right; color: #fff; }
    .bar-bg {
      height: 8px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      overflow: hidden;
      margin-top: 8px;
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--mint);
    }
    .sb-grid {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 10px;
      margin: 16px 0;
    }
    .team-box {
      border-radius: 18px;
      padding: 16px 10px;
      text-align: center;
      border: 1px solid rgba(255, 255, 255, 0.16);
    }
    .team-name {
      font-size: 12.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      opacity: 0.92;
      margin-bottom: 6px;
      word-break: break-word;
    }
    .team-score {
      font-family: 'Archivo', sans-serif;
      font-size: 52px;
      font-weight: 900;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }
    .team-sets {
      margin-top: 8px;
      font-size: 12px;
      font-weight: 700;
      opacity: 0.88;
      font-variant-numeric: tabular-nums;
    }
    .vs {
      font-family: 'Archivo', sans-serif;
      font-size: 13px;
      font-weight: 900;
      color: var(--muted);
    }
    .history {
      font-size: 12.5px;
      color: var(--muted);
      text-align: center;
      margin-top: 8px;
      min-height: 18px;
    }
    .actions {
      display: grid;
      gap: 10px;
      margin-top: 20px;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 15px 18px;
      border-radius: 14px;
      font-weight: 800;
      font-size: 15px;
      text-decoration: none;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    .btn:active { transform: scale(0.98); }
    .btn-primary {
      background: var(--coral);
      color: #fff;
      box-shadow: 0 10px 24px rgba(255, 91, 69, 0.32);
    }
    .btn-primary:hover { background: var(--coral-hover); }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.09);
      color: #fff;
      border: 1px solid var(--border);
    }
    .foot {
      text-align: center;
      margin-top: 16px;
      font-size: 12.5px;
      color: var(--muted);
    }
    .foot a { color: #CBD5E1; }
  </style>
</head>
<body>
  <main class="wrap">
    <div class="topbar">
      <a class="brand" href="${SITE_ORIGIN}/">VOLE<span>AMOS</span></a>
      <span class="pill" id="live-pill">${isLive ? '<span class="dot"></span>' : ''}<span id="pill-label">${esc(badgeText)}</span></span>
    </div>
    <section class="card">
      ${cardHtml}
      <div class="actions">
        <a class="btn btn-primary" id="open-app-btn" href="${esc(appSchemeUrl)}">Abrir en la app VOLEAMOS</a>
        <a class="btn btn-secondary" id="dl-apk-btn" href="${esc(APK_URL)}" download>¿No tienes la app? Descargar APK (Android)</a>
        <a class="btn btn-secondary" id="ios-pwa-btn" href="${SITE_ORIGIN}/app/" style="display:none;">Abrir VOLEAMOS en iPhone (Safari)</a>
        <p id="pp-tip" style="display:none;margin:4px 0 0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.07);border:1px solid var(--border);font-size:12.5px;line-height:1.45;color:#E2E8F0;">
          ✅ <strong>Instalación rápida:</strong> 1) Abre el APK al terminar la descarga. 2) Si aparece <em>Play Protect</em>, toca <strong>Más detalles → Instalar de todos modos</strong>.
        </p>
      </div>
    </section>
    <p class="foot">Comunidad de vóley en Lima · <a href="${SITE_ORIGIN}/">Ver más en voleamos-web.vercel.app</a></p>
  </main>
  <script>
    (function () {
      var isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      var openBtn = document.getElementById('open-app-btn');
      var dlBtn = document.getElementById('dl-apk-btn');
      var iosBtn = document.getElementById('ios-pwa-btn');
      var tip = document.getElementById('pp-tip');
      if (isIOS) {
        if (openBtn) openBtn.style.display = 'none';
        if (dlBtn) dlBtn.style.display = 'none';
        if (iosBtn) iosBtn.style.display = 'flex';
        if (tip) {
          tip.innerHTML = '📲 <strong>iPhone (Safari):</strong> toca <strong>Compartir (⬆️) → Agregar a inicio</strong> para instalar VOLEAMOS como app en tu pantalla.';
          tip.style.display = 'block';
        }
      } else if (dlBtn) {
        dlBtn.addEventListener('click', function () {
          if (tip) tip.style.display = 'block';
          try {
            if (navigator.sendBeacon) {
              navigator.sendBeacon('/api/share?type=download&source=share');
            } else {
              fetch('/api/share?type=download&source=share', { method: 'POST', keepalive: true });
            }
          } catch (_) {}
        });
      }
    })();
  </script>
  ${
    livePollerCode
      ? `<script>
    (function () {
      const code = ${JSON.stringify(livePollerCode)};
      const sA = document.getElementById('score-a');
      const sB = document.getElementById('score-b');
      const setsA = document.getElementById('sets-a');
      const setsB = document.getElementById('sets-b');
      const pill = document.getElementById('pill-label');
      const hist = document.getElementById('live-history');
      async function refresh() {
        if (document.hidden) return;
        try {
          const r = await fetch('/api/share?type=live&id=' + encodeURIComponent(code) + '&format=json', { cache: 'no-store' });
          if (!r.ok) return;
          const payload = await r.json();
          const it = payload && payload.item;
          if (!it) return;
          if (sA) sA.textContent = String(it.score_a ?? 0);
          if (sB) sB.textContent = String(it.score_b ?? 0);
          if (setsA) setsA.textContent = it.is_quick_mode ? 'Modo libre' : ('Sets: ' + (it.sets_a ?? 0));
          if (setsB) setsB.textContent = it.is_quick_mode ? 'Modo libre' : ('Sets: ' + (it.sets_b ?? 0));
          if (pill) pill.textContent = (!it.is_live || it.is_match_over) ? 'FINALIZADO' : ('EN VIVO · ' + (it.mode_label || 'SET 1'));
          if (hist && Array.isArray(it.recent_history) && it.recent_history.length > 0) {
            hist.textContent = 'Últimos sets: ' + it.recent_history.slice(0, 3).join(' · ');
          }
        } catch (_) {}
      }
      setInterval(refresh, 3000);
    })();
  </script>`
      : ''
  }
</body>
</html>`;
}

export default async function handler(req) {
  const url = new URL(req.url);
  const type = (url.searchParams.get('type') || '').trim();
  const id = (url.searchParams.get('id') || '').trim();
  const format = (url.searchParams.get('format') || 'html').trim();

  if (type === 'download' && req.method === 'POST') {
    const source = (url.searchParams.get('source') || 'landing').slice(0, 24);
    try {
      const r = await fetch(`${SHARE_FN_URL}?source=${encodeURIComponent(source)}`, {
        method: 'POST',
      });
      const out = await r.text();
      return new Response(out, {
        status: r.status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    } catch {
      return new Response('{"ok":false}', {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }
  }

  if (!['s', 't', 'live'].includes(type) || !id) {
    return Response.redirect(`${SITE_ORIGIN}/`, 302);
  }

  let data = null;
  try {
    const upstream = await fetch(
      `${SHARE_FN_URL}?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
      { headers: { Accept: 'application/json' } },
    );
    if (upstream.ok) {
      data = await upstream.json();
    }
  } catch (_) {}

  if (format === 'json') {
    const ttl = type === 'live' ? 'public, max-age=0, s-maxage=3, stale-while-revalidate=8' : 'public, max-age=0, s-maxage=10, stale-while-revalidate=30';
    return new Response(JSON.stringify(data ?? { found: false }), {
      status: data?.found ? 200 : 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': data?.found ? ttl : 'no-store',
        'CDN-Cache-Control': data?.found ? ttl : 'no-store',
      },
    });
  }

  const item = data?.item;

  if (!item) {
    const html = renderShell({
      title: 'VOLEAMOS · Vóley en Lima',
      description: 'Encuentra partidos de vóley en Lima, arma tu equipo y comparte el marcador en vivo.',
      canonicalPath: `/${type}/${encodeURIComponent(id)}`,
      appSchemeUrl: 'voleamos://explore',
      badgeText: 'VOLEAMOS LIMA',
      isLive: false,
      cardHtml: `
        <h1>Este enlace ya finalizó o no está disponible</h1>
        <p style="color:var(--muted);margin:0;">Abre VOLEAMOS para explorar todos los partidos, equipos y marcadores activos hoy en Lima.</p>
      `,
      livePollerCode: null,
    });
    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  }

  if (type === 'live') {
    const code = String(item.code || id).toUpperCase();
    const isLive = item.is_live !== false && item.is_match_over !== true;
    const modeLabel = item.mode_label || 'SET 1';
    const colorA = argbToHex(item.team_a_color, '#163B73');
    const colorB = argbToHex(item.team_b_color, '#D94836');
    const histArr = Array.isArray(item.recent_history) ? item.recent_history.slice(0, 3) : [];
    const title = `${item.team_a} ${item.score_a} - ${item.score_b} ${item.team_b} · Marcador en Vivo VOLEAMOS`;
    const desc = `${isLive ? '🔴 EN VIVO' : 'FINAL'} (${modeLabel}) · Código ${code}. Sigue punto a punto el partido en VOLEAMOS.`;

    const html = renderShell({
      title,
      description: desc,
      canonicalPath: `/live/${encodeURIComponent(code)}`,
      appSchemeUrl: `voleamos://live/${encodeURIComponent(code)}`,
      badgeText: isLive ? `EN VIVO · ${modeLabel}` : 'FINALIZADO',
      isLive,
      livePollerCode: code,
      cardHtml: `
        <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:4px;">CÓDIGO DE TRANSMISIÓN · ${esc(code)}</div>
        <h1>${esc(item.title || `${item.team_a} vs ${item.team_b}`)}</h1>
        <div class="sb-grid">
          <div class="team-box" style="background:${esc(colorA)}33;border-color:${esc(colorA)}88;">
            <div class="team-name">${esc(item.team_a)}</div>
            <div class="team-score" id="score-a">${esc(item.score_a ?? 0)}</div>
            <div class="team-sets" id="sets-a">${item.is_quick_mode ? 'Modo libre' : `Sets: ${esc(item.sets_a ?? 0)}`}</div>
          </div>
          <div class="vs">VS</div>
          <div class="team-box" style="background:${esc(colorB)}33;border-color:${esc(colorB)}88;">
            <div class="team-name">${esc(item.team_b)}</div>
            <div class="team-score" id="score-b">${esc(item.score_b ?? 0)}</div>
            <div class="team-sets" id="sets-b">${item.is_quick_mode ? 'Modo libre' : `Sets: ${esc(item.sets_b ?? 0)}`}</div>
          </div>
        </div>
        <div class="history" id="live-history">${histArr.length > 0 ? `Últimos sets: ${esc(histArr.join(' · '))}` : 'Actualización automática cada 3 segundos'}</div>
      `,
    });

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=3, stale-while-revalidate=10',
      },
    });
  }

  if (type === 's') {
    const cap = Math.max(1, Number(item.capacity || 12));
    const taken = Math.max(0, Number(item.taken || 0));
    const free = Math.max(0, cap - taken);
    const pct = Math.min(100, Math.round((taken / cap) * 100));
    const priceNum = Number(item.price || 0);
    const priceStr = priceNum <= 0 ? 'Gratis' : `S/ ${priceNum}`;
    const whenStr = formatLimaDate(item.starts_at);
    const notesStr = cleanNotes(item.notes);
    const title = `🏐 ${item.title} en ${item.district} · VOLEAMOS`;
    const desc = `${whenStr} · ${item.venue} (${item.district}) · Nivel ${item.level} · ${free > 0 ? `Quedan ${free} cupos` : 'Lista de espera'} · ${priceStr}`;

    const html = renderShell({
      title,
      description: desc,
      canonicalPath: `/s/${encodeURIComponent(item.id)}`,
      appSchemeUrl: `voleamos://session/${encodeURIComponent(item.id)}`,
      badgeText: free > 0 ? `${free} CUPOS LIBRES` : 'COMPLETO',
      isLive: false,
      livePollerCode: null,
      cardHtml: `
        <h1>${esc(item.title)}</h1>
        <p style="margin:0;color:#CBD5E1;font-size:14.5px;">Organiza <strong>${esc(item.organizer_name)}</strong></p>
        <div class="meta-list">
          <div class="meta-row"><span>Cuándo</span><strong>${esc(whenStr)} (${esc(item.duration_hours || 2)}h)</strong></div>
          <div class="meta-row"><span>Cancha</span><strong>${esc(item.venue)} · ${esc(item.district)}</strong></div>
          <div class="meta-row"><span>Nivel</span><strong>${esc(item.level)}</strong></div>
          <div class="meta-row"><span>Cuota</span><strong>${esc(priceStr)}</strong></div>
          <div>
            <div class="meta-row"><span>Cupos confirmados</span><strong>${taken}/${cap}</strong></div>
            <div class="bar-bg"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
        ${notesStr ? `<p style="margin:0;font-size:13px;color:var(--muted);">${esc(notesStr)}</p>` : ''}
      `,
    });

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=30',
      },
    });
  }

  // type === 't'
  const wins = Number(item.wins || 0);
  const losses = Number(item.losses || 0);
  const total = wins + losses;
  const wr = total > 0 ? `${Math.round((wins / total) * 100)}%` : 'Nuevo';
  const title = `🛡️ ${item.name} (${item.district}) · Equipo en VOLEAMOS`;
  const desc = `Récord ${wins}V - ${losses}D · Capitán: ${item.captain_name} · ${item.member_count} jugadores en Lima.`;

  const html = renderShell({
    title,
    description: desc,
    canonicalPath: `/t/${encodeURIComponent(item.id)}`,
    appSchemeUrl: `voleamos://team/${encodeURIComponent(item.id)}`,
    badgeText: `EQUIPO · ${item.district}`,
    isLive: false,
    livePollerCode: null,
    cardHtml: `
      <h1>🛡️ ${esc(item.name)}</h1>
      <p style="margin:0;color:#CBD5E1;font-size:14.5px;">Capitán: <strong>${esc(item.captain_name)}</strong></p>
      <div class="meta-list">
        <div class="meta-row"><span>Distrito base</span><strong>${esc(item.district)}</strong></div>
        <div class="meta-row"><span>Récord oficial</span><strong>${wins} victorias · ${losses} derrotas</strong></div>
        <div class="meta-row"><span>Efectividad</span><strong>${esc(wr)}</strong></div>
        <div class="meta-row"><span>Plantilla</span><strong>${esc(item.member_count)} jugadores</strong></div>
      </div>
    `,
  });

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=45',
    },
  });
}
