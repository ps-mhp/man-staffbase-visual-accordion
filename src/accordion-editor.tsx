/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React, { ReactElement, useMemo, useRef, useState } from "react";
import { Button } from "@man/config-ui/primitives/button";
import { Field } from "@man/config-ui/form/field";
import { Input } from "@man/config-ui/primitives/input";
import { createMediaClient } from "@shared/media/media-client";
import { MediaPicker, PickedMedia } from "@shared/media/media-picker";
import { AccordionItem, AccordionValue } from "./accordion-value";
import { emptyValue } from "./editor-value";
import PlateEditor from "./plate-editor";

export interface AccordionEditorProps {
  value: AccordionValue;
  onChange: (value: AccordionValue) => void;
}

function itemId(sequence: number): string {
  const randomId = globalThis.crypto?.randomUUID?.();
  return randomId === undefined ? `item-${Date.now()}-${sequence}` : `item-${randomId}`;
}

export function AccordionEditor({ value, onChange }: AccordionEditorProps): ReactElement {
  const [selectedId, setSelectedId] = useState<string | null>(() => value.items[0]?.id ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const sequence = useRef(0);
  const client = useMemo(() => createMediaClient(), []);
  const selected = value.items.find((item) => item.id === selectedId);

  const updateValue = (next: AccordionValue): void => onChange(next);
  const updateItem = (patch: Partial<AccordionItem>): void => {
    if (selected === undefined) return;
    updateValue({
      ...value,
      items: value.items.map((item) => (item.id === selected.id ? { ...item, ...patch } : item)),
    });
  };

  const addItem = (): void => {
    sequence.current += 1;
    const item: AccordionItem = {
      id: itemId(sequence.current),
      title: `Eintrag ${value.items.length + 1}`,
      subtitle: "",
      media: null,
      content: emptyValue(),
    };
    updateValue({ ...value, items: [...value.items, item] });
    setSelectedId(item.id);
  };

  const removeItem = (): void => {
    if (selected === undefined) return;
    const remaining = value.items.filter((item) => item.id !== selected.id);
    updateValue({ ...value, items: remaining });
    setSelectedId(remaining[0]?.id ?? null);
  };

  const pickMedia = (media: PickedMedia): void => {
    if (selected === undefined) return;
    const picked = media.type === "video"
      ? { type: "video" as const, url: media.url, alt: media.alt ?? media.fileName }
      : { type: "image" as const, url: media.url, alt: media.alt ?? media.fileName };
    updateItem({ media: picked });
    setPickerOpen(false);
  };

  return (
    <div className="flex min-h-0 flex-col gap-5 p-5" data-testid="visual-accordion-editor">
      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={value.allowMultiple}
          aria-label="Mehrere Einträge gleichzeitig öffnen"
          onChange={(event) => updateValue({ ...value, allowMultiple: event.currentTarget.checked })}
        />
        Mehrere Einträge gleichzeitig öffnen
      </label>

      <div className="grid min-h-0 gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside aria-label="Accordion-Einträge" className="flex min-h-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Einträge</h2>
            <Button type="button" size="sm" onClick={addItem}>
              Eintrag hinzufügen
            </Button>
          </div>
          <div className="flex min-h-0 flex-col gap-1 overflow-y-auto" role="list">
            {value.items.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === selectedId}
                className="rounded-md border px-3 py-2 text-left text-sm hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                onClick={() => setSelectedId(item.id)}
              >
                {item.title || `Eintrag ${index + 1}`}
              </button>
            ))}
          </div>
        </aside>

        {selected === undefined ? (
          <div className="grid min-h-48 place-items-center rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Noch keine Einträge. Fügen Sie einen Eintrag hinzu.
          </div>
        ) : (
          <section aria-label={`Eintrag bearbeiten: ${selected.title}`} className="flex min-h-0 flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold">Eintrag bearbeiten</h2>
              <Button type="button" variant="outline" size="sm" onClick={removeItem}>
                Eintrag löschen
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Titel" required>
                <Input
                  aria-label="Titel"
                  value={selected.title}
                  onChange={(event) => updateItem({ title: event.target.value })}
                />
              </Field>
              <Field label="Untertitel">
                <Input
                  aria-label="Untertitel"
                  value={selected.subtitle}
                  onChange={(event) => updateItem({ subtitle: event.target.value })}
                />
              </Field>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant="outline" onClick={() => setPickerOpen(true)}>
                Video oder Bild auswählen
              </Button>
              {selected.media !== null && (
                <>
                  <span className="text-sm text-muted-foreground">
                    {selected.media.type === "video" ? "Video" : "Bild"}: {selected.media.alt ?? selected.media.url}
                  </span>
                  <Button type="button" variant="ghost" onClick={() => updateItem({ media: null })}>
                    Medium entfernen
                  </Button>
                </>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-hidden rounded-md border">
              <PlateEditor value={selected.content} onChange={(content) => updateItem({ content })} />
            </div>
          </section>
        )}
      </div>

      {pickerOpen && (
        <MediaPicker
          client={client}
          accept={["image", "video"]}
          onSelect={pickMedia}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
