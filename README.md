# Visual Accordion

Lokales Staffbase-Widget im Meta-Repo. Es ist absichtlich nicht in `widgets.json`
registriert: diese Liste setzt ein vorhandenes GitHub-Repository voraus und
steuert Synchronisierung und Veröffentlichung. Dieses Widget hat derzeit keine
Remote und wird weder synchronisiert noch released.

```bash
npm test -- --runInBand src/widgets/visual-accordion/src
npm run type-check
npm run build -- --env widget=visual-accordion
```

Der Build findet das Widget über `src/widgets/visual-accordion/src/index.tsx`.
`src/widgets/` ist im Meta-Repo gitignored; die Quellen bleiben daher lokal.
