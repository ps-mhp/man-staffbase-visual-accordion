# FAQ

## Warum spielt das Video nicht automatisch?

Videos starten ausschließlich bei Maus-Hover. Auf Touch-Geräten wird nicht
automatisch abgespielt; bei aktivierter Einstellung „Bewegung reduzieren“ wird
auch die Hover-Wiedergabe unterdrückt.

## Warum ist das erste Videobild noch nicht sichtbar?

Das Widget lädt das Video vor, um sein erstes Bild zu zeigen, und verwendet
keine separate Mediathek-Vorschau. Browser dürfen das Vorladen auf Mobilgeräten
oder bei Datenspar-Einstellungen verzögern; bis die Bilddaten geladen sind,
kann das Banner deshalb ohne Videobild erscheinen.

## Warum ist das Widget nicht in der zentralen Widget-Liste?

`widgets.json` setzt ein existierendes GitHub-Repository voraus und wird für
Sync und Veröffentlichung verwendet. Dieses Widget ist derzeit ausschließlich
lokal und wird dort deshalb nicht als Remote-Widget geführt.
