# FAQ

## Pourquoi la vidéo ne démarre-t-elle pas automatiquement ?

Les vidéos ne démarrent que lorsque vous passez la souris dessus. Sur les appareils tactiles, la lecture ne se lance pas
automatiquement ; lorsque le paramètre « Réduire les mouvements » est activé,
la lecture au survol est également désactivée.

## Pourquoi la première image de la vidéo n'est-elle pas encore visible ?

Le widget précharge la vidéo pour afficher sa première image et n’utilise
pas d’aperçu séparé de la médiathèque. Les navigateurs peuvent retarder le préchargement sur les appareils mobiles
ou lorsque le mode d’économie de données est activé ; tant que les données d’image ne sont pas chargées,
la bannière peut donc s’afficher sans image vidéo.

## Pourquoi le widget n'apparaît-il pas dans la liste centrale des widgets ?

Le fichier `widgets.json` nécessite un dépôt GitHub existant et est utilisé pour la
synchronisation et la publication. Ce widget est actuellement exclusivement
local et n'y figure donc pas en tant que widget distant.
