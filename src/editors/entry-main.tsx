/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import { Field } from "@man/config-ui/form/field";
import { FormSection } from "@man/config-ui/form/form-section";
import { Input } from "@man/config-ui/primitives/input";
import { ItemActions } from "@man/config-ui/sidebar/item-actions";
import { AccordionItem } from "../accordion-value";
import PlateEditor, { PickImage } from "../plate-editor";
import { VisualField } from "./visual-field";

export interface EntryMainProps {
  item: AccordionItem | undefined;
  position: number;
  total: number;
  issuesVisible: boolean;
  onChange: (item: AccordionItem) => void;
  onMove: (by: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onPickVisual: () => void;
  onPickImage: PickImage;
}

export function EntryMain({
  item,
  position,
  total,
  issuesVisible,
  onChange,
  onMove,
  onDuplicate,
  onRemove,
  onPickVisual,
  onPickImage,
}: EntryMainProps): ReactElement {
  if (item === undefined) {
    return (
      <p className="px-10 py-6 text-sm text-muted-foreground max-lg:px-6">
        Hier stehen die Felder des gewählten Eintrags. Ohne Einträge erscheint das Accordion auf der Seite nicht.
      </p>
    );
  }

  return (
    <div className="px-10 pt-6 pb-12 max-lg:px-6" data-testid={`visual-accordion-item-${position}`}>
      <div className="flex flex-col gap-8">
        <div className="flex max-w-[720px] flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-xl font-semibold text-foreground">{`Eintrag ${position + 1} von ${total}`}</h2>
          <ItemActions
            className="ml-auto"
            noun="Eintrag"
            onMoveBack={() => onMove(-1)}
            onMoveForward={() => onMove(1)}
            canMoveBack={position > 0}
            canMoveForward={position < total - 1}
            onDuplicate={onDuplicate}
            onDelete={onRemove}
          />
        </div>

        <FormSection title="Banner" className="max-w-[720px]">
          <Field label="Titel" error={issuesVisible && item.title.trim() === "" ? "Ohne Titel weiß niemand, was sich hinter dem Banner verbirgt." : undefined}>
            <Input value={item.title} placeholder="z. B. Effizienz" onChange={(event) => onChange({ ...item, title: event.target.value })} />
          </Field>
          <Field label="Untertitel" hint="Optional, steht unter dem Titel.">
            <Input value={item.subtitle} placeholder="z. B. Weniger Verbrauch, mehr Strecke" onChange={(event) => onChange({ ...item, subtitle: event.target.value })} />
          </Field>
          <VisualField
            media={item.media}
            onPick={onPickVisual}
            onClear={() => onChange({ ...item, media: null })}
          />
        </FormSection>

        <FormSection title="Inhalt" description="Erscheint, wenn das Banner aufgeklappt ist.">
          <PlateEditor
            // Je Eintrag ein eigener Editor: Verlauf und Cursor gehören nicht zum nächsten.
            key={item.id}
            value={item.content}
            onChange={(content) => onChange({ ...item, content })}
            onPickImage={onPickImage}
          />
        </FormSection>
      </div>
    </div>
  );
}
