// Banner de cookies y medición de clics en WhatsApp (todas las páginas)
(function () {
  var CLAVE = 'nocta-cookies';

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href*="wa.me/"]')) gtag('event', 'click_whatsapp');
  });

  var eleccion = null;
  try { eleccion = localStorage.getItem(CLAVE); } catch (e) { /* almacenamiento bloqueado: se pregunta */ }
  if (eleccion) return;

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

  var banner = document.createElement('div');
  banner.className = document.querySelector('.wa') ? 'nc-banner' : 'nc-banner sin-wa';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Aviso de cookies');
  banner.innerHTML =
    '<p>¿Me dejas usar cookies de Google Analytics para contar las visitas? <a href="/legal.html#cookies">Más información</a></p>' +
    '<div class="nc-botones"><button type="button" data-eleccion="aceptadas">Aceptar</button><button type="button" data-eleccion="rechazadas">Rechazar</button></div>';

  banner.addEventListener('click', function (e) {
    var valor = e.target.getAttribute('data-eleccion');
    if (!valor) return;
    try { localStorage.setItem(CLAVE, valor); } catch (err) { /* sin almacenamiento: vale solo para esta visita */ }
    if (valor === 'aceptadas') gtag('consent', 'update', { 'analytics_storage': 'granted' });
    banner.remove();
  });

  document.body.appendChild(banner);
})();
