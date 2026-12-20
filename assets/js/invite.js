/*
 * Landing di invito: …/[racket/|team/|endurance/]invite/?code=ABCD2345
 *
 * Mostra il codice invito e apre l'app del flavor con il deep link custom
 * scheme `<applicationId>://invite?code=…` (gestito da app_links in main.dart).
 * Il flavor è letto da <body data-app="…">. Nessun cookie, nessuna richiesta
 * esterna.
 */
(function () {
  'use strict';

  // applicationId Android = bundle id iOS = scheme del deep link.
  // play/appStore: URL degli store, da valorizzare alla pubblicazione.
  var APPS = {
    multisport: { id: 'com.nextmatch.multisport', name: 'Nextmatch', play: null, appStore: null },
    racket: { id: 'com.nextmatch.racket', name: 'Nextmatch Racket', play: null, appStore: null },
    team: { id: 'com.nextmatch.team', name: 'Nextmatch Teams', play: null, appStore: null },
    endurance: { id: 'com.nextmatch.endurance', name: 'Nextmatch Endurance', play: null, appStore: null }
  };

  // Stesso formato accettato dall'app (InviteLinks.parseCode).
  var CODE_PATTERN = /^[A-Z0-9]{4,16}$/;

  var TEXT = {
    it: {
      title: 'Invito a {app}',
      lead: 'Sei stato invitato su {app}. Apri l\'app per usare il codice invito.',
      codeLabel: 'Il tuo codice invito',
      open: 'Apri nell\'app',
      copy: 'Copia codice',
      copied: 'Codice copiato',
      stepsTitle: 'Come funziona',
      stepInstalled: 'Hai già l\'app? Tocca «Apri nell\'app»: il codice viene inserito in automatico.',
      stepNew: 'Non hai ancora l\'app? Installala e registrati, poi torna su questa pagina e tocca «Apri nell\'app». In alternativa copia il codice e inseriscilo al termine della registrazione.',
      notOpened: 'L\'app non si è aperta? Probabilmente non è ancora installata su questo dispositivo: installala e poi torna su questa pagina.',
      storeSoon: 'L\'app non è ancora disponibile pubblicamente sugli store.',
      play: 'Scarica da Google Play',
      appStore: 'Scarica da App Store',
      invalid: 'Questo link di invito non è valido o è incompleto. Chiedi a chi ti ha invitato di inviartelo di nuovo.',
      appPage: 'Scopri {app}',
      navHome: 'Home', navSupport: 'Supporto',
      privacy: 'Privacy', terms: 'Termini', deletion: 'Cancellazione account', support: 'Supporto',
      switchLabel: 'EN', switchTitle: 'English version'
    },
    en: {
      title: 'Invitation to {app}',
      lead: 'You have been invited to {app}. Open the app to use the invite code.',
      codeLabel: 'Your invite code',
      open: 'Open in the app',
      copy: 'Copy code',
      copied: 'Code copied',
      stepsTitle: 'How it works',
      stepInstalled: 'Already have the app? Tap “Open in the app”: the code is filled in automatically.',
      stepNew: 'Don\'t have the app yet? Install it and sign up, then come back to this page and tap “Open in the app”. Or copy the code and enter it at the end of sign-up.',
      notOpened: 'The app didn\'t open? It is probably not installed on this device yet: install it, then come back to this page.',
      storeSoon: 'The app is not publicly available on the stores yet.',
      play: 'Get it on Google Play',
      appStore: 'Download on the App Store',
      invalid: 'This invite link is invalid or incomplete. Ask the person who invited you to send it again.',
      appPage: 'Discover {app}',
      navHome: 'Home', navSupport: 'Support',
      privacy: 'Privacy', terms: 'Terms', deletion: 'Account deletion', support: 'Support',
      switchLabel: 'IT', switchTitle: 'Versione italiana'
    }
  };

  var body = document.body;
  var app = APPS[body.getAttribute('data-app')] || APPS.multisport;
  var params = new URLSearchParams(window.location.search);
  var code = (params.get('code') || '').trim().toUpperCase();
  var valid = CODE_PATTERN.test(code);

  var requested = (params.get('lang') || '').toLowerCase();
  var browser = (navigator.language || 'it').slice(0, 2).toLowerCase();
  var lang = TEXT[requested] ? requested : (browser === 'it' ? 'it' : 'en');
  var t = TEXT[lang];

  function format(text) {
    return text.replace(/\{app\}/g, app.name);
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function show(element, visible) {
    if (element) element.hidden = !visible;
  }

  // --- Testi e lingua -------------------------------------------------------
  document.documentElement.lang = lang;
  document.title = format(t.title);
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
    var key = el.getAttribute('data-i18n');
    if (t[key]) el.textContent = format(t[key]);
  });
  if (lang === 'en') {
    Array.prototype.forEach.call(document.querySelectorAll('[data-en-href]'), function (el) {
      el.setAttribute('href', el.getAttribute('data-en-href'));
    });
  }
  var langSwitch = byId('lang-switch');
  if (langSwitch) {
    var other = new URLSearchParams(window.location.search);
    other.set('lang', lang === 'it' ? 'en' : 'it');
    langSwitch.setAttribute('href', '?' + other.toString());
    langSwitch.setAttribute('title', t.switchTitle);
    langSwitch.textContent = t.switchLabel;
  }

  show(byId('invite-ready'), valid);
  show(byId('invite-invalid'), !valid);
  if (!valid) return;

  byId('invite-code').textContent = code;

  // --- Store ----------------------------------------------------------------
  var isAndroid = /Android/i.test(navigator.userAgent);
  var isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var playLink = byId('store-play');
  var appStoreLink = byId('store-appstore');
  if (app.play && !isIos) {
    playLink.setAttribute('href', app.play);
    show(playLink, true);
  }
  if (app.appStore && !isAndroid) {
    appStoreLink.setAttribute('href', app.appStore);
    show(appStoreLink, true);
  }
  show(byId('store-soon'), !app.play && !app.appStore);

  // --- Apri nell'app --------------------------------------------------------
  // Android: intent:// con package esplicito (apre il flavor giusto anche se
  // ne sono installati più di uno); se l'app manca, Chrome torna su questa
  // pagina con #app-missing invece di aprire il Play Store.
  // iOS e altri: custom scheme diretto.
  var deepLink = app.id + '://invite?code=' + encodeURIComponent(code);
  var openHref = deepLink;
  if (isAndroid) {
    var fallback = window.location.href.split('#')[0] + '#app-missing';
    openHref = 'intent://invite?code=' + encodeURIComponent(code) +
      '#Intent;scheme=' + app.id + ';package=' + app.id +
      ';S.browser_fallback_url=' + encodeURIComponent(fallback) + ';end';
  }
  var openButton = byId('open-app');
  openButton.setAttribute('href', openHref);

  var notOpened = byId('not-opened');
  var hintTimer = null;

  function showNotOpened() {
    show(notOpened, true);
  }

  openButton.addEventListener('click', function () {
    show(notOpened, false);
    window.clearTimeout(hintTimer);
    // Se dopo qualche secondo la pagina è ancora visibile, l'app non si è
    // aperta (tipicamente su iOS senza app installata).
    hintTimer = window.setTimeout(function () {
      if (document.visibilityState === 'visible') showNotOpened();
    }, 2500);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') window.clearTimeout(hintTimer);
  });
  window.addEventListener('pagehide', function () {
    window.clearTimeout(hintTimer);
  });

  function checkMissing() {
    if (window.location.hash === '#app-missing') showNotOpened();
  }
  window.addEventListener('hashchange', checkMissing);
  checkMissing();

  // --- Copia codice ---------------------------------------------------------
  var copyButton = byId('copy-code');
  var copyLabel = copyButton.textContent;

  function copied() {
    copyButton.textContent = t.copied;
    window.setTimeout(function () { copyButton.textContent = copyLabel; }, 2000);
  }

  function selectCode() {
    var range = document.createRange();
    range.selectNodeContents(byId('invite-code'));
    var selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  copyButton.addEventListener('click', function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(copied, selectCode);
    } else {
      selectCode();
    }
  });
})();
