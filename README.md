# Nextmatch — microsito (GitHub Pages)

Sito statico di presentazione di **Nextmatch** e **Nextmatch Racket**, con
Privacy Policy, Termini di servizio e pagina di cancellazione account (IT/EN).

> **Stato: preparazione locale — NON pubblicato, nessun remote configurato.**
> URL GitHub Pages previsto: `https://peronc.github.io/nextmatch-site/`.

## Struttura

```
.
├─ index.html                     # home IT
├─ racket/index.html              # landing Racket IT
├─ multisport/index.html          # landing Multisport IT
├─ privacy/index.html             # Privacy Policy IT
├─ terms/index.html               # Termini di servizio IT
├─ account-deletion/index.html    # Cancellazione account IT
├─ support/index.html             # Supporto + FAQ IT
├─ invite/index.html              # landing invito multisport (?code=)
├─ racket/invite/index.html       # landing invito Racket (?code=)
├─ team/invite/index.html         # landing invito Teams (?code=)
├─ endurance/invite/index.html    # landing invito Endurance (?code=)
├─ en/                            # versioni inglesi delle stesse pagine
├─ assets/css/style.css           # stile unico, nessuna risorsa esterna
├─ assets/img/                    # icone e feature graphic copiate da store/common/branding
├─ assets/js/invite.js            # logica landing invito (unico JS del sito)
├─ .github/workflows/pages.yml    # deploy GitHub Pages su push main
├─ .nojekyll
├─ tools/check_links.py          # controllo link/asset interni
├─ robots.txt
└─ sitemap.xml
```

- Sito **senza cookie, senza analytics, senza font/CDN esterni**.
- I testi legali derivano dalle bozze in
  `/home/carlo/flutterapps/nextmatch/store/legal/` (da far validare legalmente).
- Le pagine sono statiche e usano link relativi: funzionano sia su
  `https://peronc.github.io/nextmatch-site/` sia su un futuro dominio custom.

## Landing di invito

L'app condivide i codici invito come link a `…/[racket/|team/|endurance/]invite/?code=XXXX`.
La pagina (IT/EN in base alla lingua del browser, `?lang=` per forzarla):

- mostra il codice con il pulsante **Copia codice**;
- **Apri nell'app** apre il deep link `<applicationId>://invite?code=XXXX`
  (Android: `intent://` con `package` del flavor; se l'app manca torna sulla
  pagina con `#app-missing`);
- le pagine sono `noindex` e non compaiono in `sitemap.xml`.

Flavor, applicationId e URL degli store (`play`/`appStore`, oggi `null`) sono in
`assets/js/invite.js`: valorizzare gli store alla pubblicazione delle app.
Le pagine invito condividono lo stesso markup: modificarle insieme.

## Anteprima locale

```bash
cd /home/carlo/flutterapps/nextmatch-site
python3 -m http.server 8080
# apri http://localhost:8080/
```

Controllo rapido link interni:

```bash
python3 tools/check_links.py
```

## Pubblicazione su GitHub Pages (quando i contenuti sono approvati)

Dal requisito: account GitHub `peronc`; repo pubblico `peronc/nextmatch-site`.

Il repo locale è già inizializzato (`main`, commit iniziale) e **non ha remote**.
Quando deciderete di pubblicare:

```bash
cd /home/carlo/flutterapps/nextmatch-site
gh repo create peronc/nextmatch-site --public --source=. --remote=origin --push
# Abilita Pages con sorgente GitHub Actions (Settings → Pages → Build and deployment → GitHub Actions)
# poi eventualmente: gh api -X POST repos/peronc/nextmatch-site/pages -f build_type=workflow
```

Se preferite creare prima il repo vuoto su GitHub:

```bash
git remote add origin https://github.com/peronc/nextmatch-site.git
git push -u origin main
```

Il workflow `.github/workflows/pages.yml` pubblica la root del repo a ogni push
su `main` (o manualmente da Actions → workflow_dispatch).

### Dominio personalizzato (in futuro, quando disponibile)

1. Scegliere un dominio **proprio** (non `nextmatch.app`, che è di terzi).
2. Aggiungere un file `CNAME` con il dominio e configurare DNS (CNAME/A).
3. In Settings → Pages abilitare “Enforce HTTPS”.
4. Sostituire la base URL in canonical, `sitemap.xml`, `robots.txt` e nei
   link/assetlinks.
5. Aggiornare `LegalLinks`/`ContactLinks` nell'app e gli URL negli store.
6. Per gli App Links, pubblicare `/.well-known/assetlinks.json` e
   `/.well-known/apple-app-site-association` sulla **root del dominio** (o nel
   repo `peronc/peronc.github.io` se si resta su GitHub Pages).

## Prima di pubblicare

- [ ] Revisione legale di privacy/termini/cancellazione (allineare a `store/legal/`).
- [ ] Aggiornare i canonical se cambia URL/dominio.
- [ ] Pubblicare `assetlinks.json` / AASA sul dominio definitivo.
- [ ] Aggiornare `LegalLinks` e `ContactLinks` nell'app (vedi `store/common/legal-links.md`).
- [ ] Verificare che il sito non contenga dati di test o segreti.
