/* =========================================================
   Products renderer — builds light, premium-feeling cassette
   cards into any .prod-grid container from the inline JSON.

   The cassette is rendered on a soft white/cream backdrop so
   each card reads like a product photograph rather than a
   sci-fi UI element.
   ========================================================= */

(function () {
  const data = JSON.parse(document.getElementById('products-data').textContent);

  function cassetteSVG(p) {
    const seed = p.sku.charCodeAt(p.sku.length - 1);
    const bandT = 22 + (seed % 5) * 4;
    return `
      <svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="ct-body-${p.sku}" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%"  stop-color="#ffffff"/>
            <stop offset="55%" stop-color="#f4f7fc"/>
            <stop offset="100%" stop-color="#dce3ef"/>
          </linearGradient>
          <linearGradient id="ct-window-${p.sku}" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%"  stop-color="#fbfcff"/>
            <stop offset="100%" stop-color="#eef2f9"/>
          </linearGradient>
          <radialGradient id="ct-drop-${p.sku}" cx="0.5" cy="0.35">
            <stop offset="0%"  stop-color="#56e0b3"/>
            <stop offset="50%" stop-color="#1DB887"/>
            <stop offset="100%" stop-color="#0d6e51"/>
          </radialGradient>
        </defs>

        <!-- soft floor shadow -->
        <ellipse cx="120" cy="124" rx="92" ry="5" fill="#060d1f" opacity="0.12"/>

        <!-- cassette body -->
        <rect x="28" y="50" width="184" height="62" rx="5"
              fill="url(#ct-body-${p.sku})"
              stroke="#bdc4d1" stroke-width="0.6"/>
        <!-- top highlight -->
        <rect x="28" y="50" width="184" height="1.2" fill="#ffffff" opacity="0.85"/>
        <!-- bottom shading -->
        <rect x="28" y="110" width="184" height="1" fill="#000" opacity="0.06"/>

        <!-- sample well -->
        <circle cx="56" cy="81" r="9" fill="#f8fafd" stroke="#1DB887" stroke-width="0.7"/>
        <circle cx="56" cy="81" r="4" fill="url(#ct-drop-${p.sku})" opacity="0.85"/>
        <text x="56" y="103" text-anchor="middle" fill="#1e5cf0" font-family="Inter, sans-serif" font-size="6" letter-spacing="1.4" font-weight="700">S</text>

        <!-- result window -->
        <rect x="80" y="68" width="124" height="26" rx="1"
              fill="url(#ct-window-${p.sku})"
              stroke="#cbd1dc" stroke-width="0.4"/>
        <!-- control + test bands -->
        <rect x="${80 + 14}"        y="70" width="1.6" height="22" fill="#1DB887"/>
        <rect x="${80 + 14 + bandT*2}" y="70" width="1.6" height="22" fill="#1DB887" opacity="0.75"/>
        <text x="${80 + 14 + 0.8}"        y="103" text-anchor="middle" fill="#1e5cf0" font-family="Inter" font-size="6" letter-spacing="1.4" font-weight="600">C</text>
        <text x="${80 + 14 + bandT*2 + 0.8}" y="103" text-anchor="middle" fill="#1e5cf0" font-family="Inter" font-size="6" letter-spacing="1.4" font-weight="600">T</text>

        <!-- product wordmark -->
        <text x="142" y="64" text-anchor="middle" fill="#060d1f" font-family="DM Serif Display, serif" font-size="9" letter-spacing="1.2">${p.name}</text>
        <!-- footer -->
        <text x="120" y="125" text-anchor="middle" fill="#7a8497" font-family="Inter, sans-serif" font-size="5" letter-spacing="2">RAINA · IVD · ${p.sku} · CDSCO ✓</text>
      </svg>`;
  }

  function renderInto(container, items) {
    container.innerHTML = items.map((p) => `
      <article class="prod-card reveal" data-cat="${p.cat}">
        <span class="corner-mini" aria-hidden="true"></span>
        <div class="prod-img">
          <div class="grid-overlay"></div>
          ${cassetteSVG(p)}
        </div>
        <span class="prod-badge">${p.catLabel}</span>
        <h3 class="prod-name">${p.name}</h3>
        <p class="prod-desc">${p.desc || ''}</p>
        <a class="prod-cta" href="contact.html">
          <span>Request Quote</span>
          <span style="color:var(--blue);">→</span>
        </a>
      </article>
    `).join('');
  }

  const homeGrid = document.getElementById('prod-grid');
  if (homeGrid) renderInto(homeGrid, data);

  window.__rainaProducts = data;
})();
