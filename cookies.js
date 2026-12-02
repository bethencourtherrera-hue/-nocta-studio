// Consentimiento de cookies y Google Analytics 4 (todas las páginas).
// Nada de Google Analytics se carga ni se envía hasta que se pulsa "Aceptar".
(function () {
  var CLAVE = 'nocta-cookies';
  var GA_ID = 'G-FPRS55HNC4';
  var activo = false;
  var cargado = false;
  var banner = null;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function leerEleccion() {
    try { return localStorage.getItem(CLAVE); } catch (e) { return null; /* almacenamiento bloqueado */ }
  }

  function guardarEleccion(valor) {
    try { localStorage.setItem(CLAVE, valor); } catch (e) { /* vale solo para esta visita */ }
  }

  // El script de Google guarda eventos en cola y los manda segundos después,
  // incluso ya desactivado. Sin consentimiento, esos envíos se descartan aquí.
  function bloquearEnviosSinPermiso() {
    var ES_ENVIO_GA = /google-analytics\.com|analytics\.google\.com/;
    var fetchOriginal = window.fetch;
    window.fetch = function (recurso) {
      if (!activo && ES_ENVIO_GA.test(String((recurso && recurso.url) || recurso))) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return fetchOriginal.apply(window, arguments);
    };
    if (!navigator.sendBeacon) return;
    var beaconOriginal = navigator.sendBeacon;
    navigator.sendBeacon = function (url) {
      if (!activo && ES_ENVIO_GA.test(String(url))) return true;
      return beaconOriginal.apply(navigator, arguments);
    };
  }

  function activar() {
    activo = true;
    window['ga-disable-' + GA_ID] = false;
    if (cargado) {
      gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    cargado = true;
    bloquearEnviosSinPermiso();
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA_ID);
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(script);
  }

  function borrarCookiesGA() {
    var partes = location.hostname.split('.');
    var dominios = [''];
    partes.forEach(function (_, i) {
      var dominio = partes.slice(i).join('.');
      dominios.push(dominio, '.' + dominio);
    });
    document.cookie.split(';').forEach(function (par) {
      var nombre = par.split('=')[0].trim();
      if (nombre !== '_ga' && nombre.indexOf('_ga_') !== 0) return;
      dominios.forEach(function (dominio) {
        document.cookie = nombre + '=; Max-Age=0; path=/' + (dominio ? '; domain=' + dominio : '');
      });
    });
  }

  function desactivar() {
    activo = false;
    // Interruptor oficial de Google: con él, el script ya cargado deja de enviar
    window['ga-disable-' + GA_ID] = true;
    borrarCookiesGA();
  }

  function elegir(valor) {
    guardarEleccion(valor);
    if (valor === 'aceptadas') activar(); else desactivar();
  }

  function ponerEstilos() {
    var estilo = document.createElement('style');
    estilo.textContent =
      '.nc-banner{position:fixed;left:12px;right:12px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:97;max-width:400px;background:#F7F3E8;color:#38421F;border:1px solid rgba(56,66,31,.32);border-top:3px solid #C9A227;border-radius:14px;box-shadow:0 14px 34px rgba(56,66,31,.18);padding:14px 16px;font-family:"DM Sans",system-ui,sans-serif;text-align:left}' +
      '.nc-banner.sin-wa{bottom:calc(12px + env(safe-area-inset-bottom,0px))}' +
      '.nc-banner p{margin:0 0 12px;font-size:.85rem;line-height:1.5;color:#38421F}' +
      '.nc-banner a{color:#7F5C12;text-decoration:underline;text-underline-offset:3px}' +
      '.nc-botones{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.nc-botones button{min-height:44px;border:2px solid #38421F;border-radius:100px;background:#38421F;color:#F7F3E8;font:700 .9rem "DM Sans",system-ui,sans-serif;cursor:pointer}' +
      '.nc-botones button:hover{background:#2E3516}' +
      '.nc-banner a:focus-visible,.nc-botones button:focus-visible{outline:2px solid #96701A;outline-offset:2px}';
    document.head.appendChild(estilo);
  }

  function mostrarBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = document.querySelector('.wa') ? 'nc-banner' : 'nc-banner sin-wa';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML =
      '<p>¿Me dejas usar cookies de Google Analytics para contar las visitas? <a href="/legal.html#cookies">Más información</a></p>' +
      '<div class="nc-botones"><button type="button" data-eleccion="aceptadas">Aceptar</button><button type="button" data-eleccion="rechazadas">Rechazar</button></div>';
    banner.addEventListener('click', function (e) {
      var valor = e.target.getAttribute('data-eleccion');
      if (!valor) return;
      elegir(valor);
      banner.remove();
      banner = null;
    });
    document.body.appendChild(banner);
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('[data-cambiar-cookies]')) {
      e.preventDefault();
      mostrarBanner();
      banner.querySelector('button').focus();
    }
    if (activo && e.target.closest('a[href*="wa.me/"]')) gtag('event', 'click_whatsapp');
  });

  // Si se cambia la elección en otra pestaña, se aplica también en esta
  window.addEventListener('storage', function (e) {
    if (e.key !== CLAVE) return;
    if (e.newValue === 'aceptadas') activar(); else desactivar();
  });

  ponerEstilos();
  var eleccion = leerEleccion();
  if (eleccion === 'aceptadas') activar(); else desactivar();
  if (!eleccion) mostrarBanner();
})();
