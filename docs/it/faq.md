# Domande frequenti

## Perché il video non parte automaticamente?

I video partono solo quando si passa il mouse sopra. Sui dispositivi touch la riproduzione non
avviene automaticamente; se è attivata l’impostazione “Riduci movimento”,
viene disattivata anche la riproduzione al passaggio del mouse.

## Perché il primo fotogramma del video non è ancora visibile?

Il widget precarica il video per mostrare il primo fotogramma e non utilizza
un’anteprima separata dalla libreria multimediale. I browser potrebbero ritardare il precaricamento sui dispositivi mobili
o in presenza di impostazioni di risparmio dati; pertanto, finché i dati dell’immagine non vengono caricati,
il banner potrebbe apparire senza l’immagine del video.

## Perché il widget non è presente nell’elenco centrale dei widget?

`widgets.json` richiede un repository GitHub esistente e viene utilizzato per la
sincronizzazione e la pubblicazione. Questo widget è attualmente esclusivamente
locale e pertanto non viene elencato lì come widget remoto.
