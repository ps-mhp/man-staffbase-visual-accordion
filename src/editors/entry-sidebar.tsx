/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import { ImageOff } from "lucide-react";
import { useConfigShell } from "@man/config-ui/shell/shell-context";
import { ItemList, type ListItem } from "@man/config-ui/sidebar/item-list";
import { SidebarPanel } from "@man/config-ui/sidebar/sidebar-panel";
import { AccordionItem } from "../accordion-value";
import { VisualThumb } from "./visual-field";

export interface EntrySidebarProps {
  items: readonly AccordionItem[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onReorder: (ids: string[]) => void;
}

const EMPTY_STATE = (
  <>
    Noch kein Eintrag. Lege über <strong>Neuer Eintrag</strong> den ersten an.
  </>
);

function listItems(items: readonly AccordionItem[], issuesVisible: boolean): ListItem[] {
  return items.map((item) => ({
    id: item.id,
    label: item.title.trim() === "" ? "Neuer Eintrag" : item.title,
    description: item.media === null ? "Ohne Visual" : item.media.type === "video" ? "Video" : "Bild",
    thumbnail: item.media === null ? <ImageOff className="size-4 text-muted-foreground" aria-hidden /> : <VisualThumb media={item.media} className="size-full object-cover" />,
    invalid: issuesVisible && item.title.trim() === "",
  }));
}

export function EntrySidebar({ items, selectedId, onSelect, onAdd, onReorder }: EntrySidebarProps): ReactElement {
  const { issuesVisible } = useConfigShell();
  return (
    <SidebarPanel title="Einträge" count={items.length} addLabel="Neuer Eintrag" onAdd={onAdd}>
      <ItemList
        aria-label="Einträge"
        items={listItems(items, issuesVisible)}
        selectedId={selectedId}
        onSelect={onSelect}
        onReorder={onReorder}
        emptyState={EMPTY_STATE}
      />
    </SidebarPanel>
  );
}
