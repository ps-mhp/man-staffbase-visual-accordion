/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React from "react";
import { PanelsTopLeft } from "lucide-react";
import { FieldModalShellOptions, startFieldModalInjector } from "@shared/config-modal";
import { CONFIG_ATTRIBUTE } from "./configuration-schema";
import { AccordionValue, parseAccordionValue, serializeAccordionValue } from "./accordion-value";
import { validateAccordion } from "./accordion-validation";

const loadEditor = () => import("./accordion-editor").then((module) => ({ default: module.AccordionEditor }));
const LazyEditor = React.lazy(loadEditor);
const LOADING = React.createElement("p", { className: "p-6 text-sm text-muted-foreground" }, "Editor wird geladen …");

export const accordionEditorShell: FieldModalShellOptions<AccordionValue> = {
  widgetName: "Visual Accordion",
  title: "Einträge bearbeiten",
  icon: PanelsTopLeft,
  preview: true,
  statusText: (draft) => (draft.items.length === 1 ? "1 Eintrag" : `${draft.items.length} Einträge`),
  validate: validateAccordion,
  help: React.createElement(
    "p",
    null,
    "Links legen Sie die Einträge an und ordnen sie per Ziehen. In der Mitte stehen Titel, Untertitel, Visual und Inhalt des gewählten Eintrags; rechts, ob mehrere gleichzeitig offen sein dürfen. Videos zeigen ihr erstes Bild und spielen stumm, solange die Maus über dem Banner steht.",
  ),
};

export function startAccordionEditorInjector(root: ParentNode = document): () => void {
  return startFieldModalInjector<AccordionValue>({
    fieldKey: CONFIG_ATTRIBUTE,
    root,
    reopenLabel: "Accordion bearbeiten",
    modalTestId: "visual-accordion-modal",
    reopenTestId: "visual-accordion-reopen",
    parse: parseAccordionValue,
    serialize: serializeAccordionValue,
    shell: accordionEditorShell,
    render: ({ value, onChange }) =>
      React.createElement(
        React.Suspense,
        { fallback: LOADING },
        React.createElement(LazyEditor, { value, onChange }),
      ),
  });
}
