# Luna – súkromný menštruačný kalendár (PWA)

React + Vite + Tailwind + Lucide. Všetky dáta sa ukladajú iba lokálne v zariadení (localStorage), nič sa neodosiela na server.

## Lokálne spustenie
```bash
npm install
npm run dev
```

## Nasadenie na GitHub Pages
1. Vytvor repozitár na GitHube a nahraj do neho celý projekt do vetvy `main`.
2. V repozitári otvor **Settings → Pages**.
3. V časti **Build and deployment → Source** vyber **GitHub Actions**.
4. Po pushi do `main` sa automaticky spustí workflow `.github/workflows/deploy.yml` (záložka **Actions**).
5. Aplikácia pobeží na `https://<uzivatel>.github.io/<nazov-repozitara>/`.

Cesty sú relatívne (`base: './'`), preto netreba nič meniť pri inom názve repozitára. Navigácia je stavová (bez routera), takže obnovenie stránky nespôsobí chybu 404.

## Pridanie na plochu iPhonu
Otvor adresu v **Safari** → tlačidlo Zdieľať → **Pridať na plochu**.

## Dôležité o dátach
Safari môže po dlhšej nečinnosti vymazať dáta webov. Pravidelne používaj **Nastavenia → Exportovať zálohu**; zálohu načítaš cez **Importovať zálohu**.
