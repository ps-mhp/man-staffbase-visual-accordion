/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React, { ReactElement, useCallback, useMemo, useState } from "react";
import { ConfigWorkspace } from "@man/config-ui/layout/config-workspace";
import { useConfigShell } from "@man/config-ui/shell/shell-context";
import { MediaClient, createMediaClient } from "@shared/media/media-client";
import { PickedMedia } from "@shared/media/media-picker";
import { useMediaPanel } from "@shared/media/use-media-panel";
import { AccordionItem, AccordionMedia, AccordionValue } from "./accordion-value";
import { emptyValue } from "./editor-value";
import { AccordionInspector } from "./editors/accordion-inspector";
import { EntryMain } from "./editors/entry-main";
import { EntrySidebar } from "./editors/entry-sidebar";
import type { PickImage } from "./plate-editor";
import { VisualAccordion } from "./visual-accordion";

export interface AccordionEditorProps {
  value: AccordionValue;
  onChange: (value: AccordionValue) => void;
  mediaClient?: MediaClient;
}

export function moveItem(items: AccordionItem[], from: number, by: -1 | 1): AccordionItem[] {
  const to = from + by;
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  [next[from], next[to]] = [next[to]!, next[from]!];
  return next;
}

/** Die Einträge in der Reihenfolge der Kennungen; Unbekanntes fällt weg, Fehlendes bleibt hinten. */
export function orderItems(items: readonly AccordionItem[], ids: readonly string[]): AccordionItem[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const ordered = ids.flatMap((id) => byId.get(id) ?? []);
  const placed = new Set(ids);
  return [...ordered, ...items.filter((item) => !placed.has(item.id))];
}

function newItemId(): string {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `item-${random}`;
}

const emptyItem = (): AccordionItem => ({ id: newItemId(), title: "", subtitle: "", media: null, content: emptyValue() });

function pickedVisual(media: PickedMedia): AccordionMedia {
  return { type: media.type === "video" ? "video" : "image", url: media.url };
}

/** Wählt per Kennung; verschwindet der Eintrag, rückt der an seiner Stelle nach. */
function useSelection(items: readonly AccordionItem[]) {
  const [selection, setSelection] = useState<{ id: string | null; index: number }>({ id: items[0]?.id ?? null, index: 0 });
  const found = items.findIndex((item) => item.id === selection.id);
  const index = found >= 0 ? found : items.length === 0 ? -1 : Math.min(Math.max(selection.index, 0), items.length - 1);
  const select = useCallback((id: string): void => setSelection({ id, index: items.findIndex((item) => item.id === id) }), [items]);
  return { index, item: index >= 0 ? items[index] : undefined, select };
}

function PreviewStage({ value }: { value: AccordionValue }): ReactElement {
  return (
    // `inert`: die Vorschau ist zum Ansehen da, nicht zum Bedienen.
    <div inert data-testid="visual-accordion-preview">
      {value.items.length === 0 ? (
        <p className="p-6 text-sm text-muted-foreground">Noch keine Einträge. Ohne Einträge erscheint das Accordion auf der Seite nicht.</p>
      ) : (
        <VisualAccordion config={value} />
      )}
    </div>
  );
}

export function AccordionEditor({ value, onChange, mediaClient }: AccordionEditorProps): ReactElement {
  const { issuesVisible } = useConfigShell();
  const client = useMemo(() => mediaClient ?? createMediaClient(), [mediaClient]);
  const media = useMediaPanel(client);
  const { items } = value;
  const { index, item, select } = useSelection(items);
  const setItems = (next: AccordionItem[]): void => onChange({ ...value, items: next });
  const patchItem = (id: string, patch: Partial<AccordionItem>): void =>
    setItems(items.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));

  const add = (): void => {
    const fresh = emptyItem();
    setItems([...items, fresh]);
    select(fresh.id);
  };
  const duplicate = (): void => {
    if (item === undefined) return;
    const copy = { ...item, id: newItemId() };
    setItems([...items.slice(0, index + 1), copy, ...items.slice(index + 1)]);
    select(copy.id);
  };
  const remove = (): void => {
    if (item === undefined) return;
    const rest = items.filter((entry) => entry.id !== item.id);
    setItems(rest);
    const next = rest[Math.min(index, rest.length - 1)];
    if (next !== undefined) select(next.id);
  };
  const pickVisual = (): void => {
    if (item === undefined) return;
    const itemId = item.id;
    media.openMedia({
      title: `Visual für Eintrag ${index + 1}`,
      accept: ["image", "video"],
      onSelect: (picked) => patchItem(itemId, { media: pickedVisual(picked) }),
    });
  };
  const pickImage: PickImage = (insert) =>
    media.openMedia({
      title: "Bild im Inhalt",
      accept: ["image"],
      onSelect: (picked) => insert({ url: picked.url, alt: picked.alt }),
    });

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col" data-testid="visual-accordion-editor">
      <ConfigWorkspace
        className="flex-1"
        sidebar={
          <EntrySidebar
            items={items}
            selectedId={item?.id}
            onSelect={select}
            onAdd={add}
            onReorder={(ids) => setItems(orderItems(items, ids))}
          />
        }
        inspector={<AccordionInspector value={value} onChange={onChange} />}
        preview={<PreviewStage value={value} />}
      >
        <EntryMain
          item={item}
          position={index}
          total={items.length}
          issuesVisible={issuesVisible}
          onChange={(next) => setItems(items.map((entry) => (entry.id === next.id ? next : entry)))}
          onMove={(by) => setItems(moveItem(items, index, by))}
          onDuplicate={duplicate}
          onRemove={remove}
          onPickVisual={pickVisual}
          onPickImage={pickImage}
        />
      </ConfigWorkspace>
      {media.overlay}
    </div>
  );
}
