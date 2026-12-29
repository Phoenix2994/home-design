# Fluidità

1. Camminando si disegnano solo gli oggetti della stanza in cui sei e quelli che si vedono davvero attraverso le porte (il vetro rigato lascia vedere, un'anta di legno chiusa no). I muri di una stanza dietro una porta chiusa restano, perché si intravedono dalle fessure.
2. Se uno specchio è inquadrato, la sua stanza resta intera (e anche quelle accanto, se lo specchio è nella stanza in cui sei), così il riflesso è completo. Uno specchio nascosto dal muro non si ridisegna.
3. Le ombre si ricalcolano solo quando cambia qualcosa (porte, oggetti spostati o nascosti), non a ogni fotogramma.
4. Nella Panoramica, e mentre si sposta un oggetto, si disegna tutto come prima.
5. I pezzi fissi di uno stesso oggetto si disegnano uniti; tocco, spostamento e pezzi da togliere funzionano come prima e l'aspetto non cambia.
6. In cucina, guardando verso il forno con la porta chiusa, i pezzi disegnati sono meno di 400 (all'inizio erano oltre 10.000), verso l'ingresso meno di 500, da nessun punto più di 1.000.
7. Se il telefono resta sotto i 40 fotogrammi al secondo circa, la nitidezza scende a gradini, mai sotto 1,5 punti per pixel.
8. Lo sfondo del cortile si vede solo dal terrazzino, o attraverso la finestra e la portafinestra della cucina: non passa mai dentro le stanze e non si vede dal portone.
9. Al buio ogni punto dell'immagine calcola solo le lampade che lo raggiungono (accese, abbastanza vicine, dal lato giusto della faccia). L'immagine è identica a quella con tutte le lampade calcolate.
