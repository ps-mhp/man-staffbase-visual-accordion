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

const loadEditor = () => import("./accordion-editor").then((module) => ({ default: module.AccordionEditor }));
const LazyEditor = React.lazy(loadEditor);
const LOADING = React.createElement("p", { className: "p-6 text-sm text-muted-foreground" }, "Editor wird geladen …");

export const accordionEditorShell: FieldModalShellOptions<AccordionValue> = {
  widgetName: "Visual Accordion",
  title: "Einträge bearbeiten",
  icon: PanelsTopLeft,
  preview: false,
  statusText: (draft) => `${draft.items.length} Einträge`,
  help: React.createElement(
    "p",
    null,
    "Legen Sie die Banner und Inhalte der Einträge fest. Videos zeigen nach dem Laden ihr erstes Bild und spielen nur stumm bei Maus-Hover; reduzierte Bewegung wird respektiert.",
  ),
};

export function startAccordionEditorInjector(root: ParentNode = document): () => void {
  return startFieldModalInjector<AccordionValue>({
    fieldKey: CONFIG_ATTRIBUTE,
    root,
    reopenLabel: "Accordion bearbeiten",
    modalTestId: "visual-accordion-modal",
    reopenTestId: "visual-accordion-reopen",
    panelClassName: "max-w-[1440px]",
    bodyClassName: "min-h-0 p-0",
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
