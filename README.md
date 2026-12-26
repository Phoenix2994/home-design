# home-design

Il salotto in 3D, da aprire sul telefono.

## Come è fatto
- `3d/index.html`: il sorgente. I file nella radice sono l'app costruita (GitHub Pages).
- `spec/`: cosa deve fare l'app, regola per regola.
- `test/`: i test delle regole, su un telefono simulato.

## Modificare
Prima la spec, poi il test (deve fallire), poi il codice.

    npm install
    npm test        # serve Chrome (variabile CHROME se non è in /usr/bin/google-chrome)
    npm run build
