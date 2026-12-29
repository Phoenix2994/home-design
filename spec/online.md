# Salvataggio online

1. Oggi e i progetti si salvano sul dispositivo e, se è collegato, anche nel file `casa.json` del ramo `dati` di questo repository. Il ramo separato lascia intatto il codice e non fa ripubblicare il sito a ogni salvataggio.
2. All'apertura (e tornando sull'app) si legge la versione online: chiunque abbia il link vede Oggi e i progetti. Solo un dispositivo collegato li cambia.
3. Per collegarsi si incolla una chiave di GitHub limitata a questo repository (Contents: Read and write). La chiave resta solo nella memoria del browser, va solo ad api.github.com, non è mai nel codice, nei dati o nei messaggi. "Scollega" la toglie. Si rifiutano le chiavi che non sono limitate a repository scelti (devono cominciare con github_pat_).
4. Al primo collegamento ciò che c'è già sul telefono va online: niente si perde.
5. Se due dispositivi cambiano cose diverse, restano tutte e due. Se cambiano la stessa cosa, vale l'ultimo salvataggio e l'altro resta come progetto "Nome (altra versione)".
6. Senza rete si salva lo stesso sul dispositivo; va online da solo appena torna la rete o alla riapertura.
7. Le modifiche non ancora salvate non vengono mai toccate da ciò che arriva online: si aspetta Salva o Annulla.
8. In Stanza, Progetti una riga dice sempre a che punto è: tutto online, da mandare, solo su questo dispositivo, chiave da cambiare. Lo stesso pannello si apre dalle impostazioni.
9. Ogni salvataggio è un commit che nomina ciò che è cambiato, senza nome né email di chi salva: le versioni vecchie si recuperano dallo storico.
10. La copia per l'uso senza rete (sw.js) non tiene niente che arrivi da GitHub.
11. I test usano un finto GitHub e non toccano mai i dati veri.
