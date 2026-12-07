/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import { Button } from "@man/config-ui/primitives/button";
import { AccordionMedia } from "../accordion-value";

/** Das erste Bild eines Videos statt eines eigenen Vorschaubilds. */
export function firstFrameUrl(url: string): string {
  return url.includes("#") ? url : `${url}#t=0.001`;
}

export function fileNameOf(url: string): string {
  const last = (url.split(/[?#]/)[0] ?? "").split("/").filter(Boolean).pop() ?? url;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

export function VisualThumb({ media, className }: { media: AccordionMedia; className: string }): ReactElement {
  return media.type === "video" ? (
    <video className={className} src={firstFrameUrl(media.url)} muted playsInline preload="metadata" aria-hidden />
  ) : (
    <img className={className} src={media.url} alt="" />
  );
}

export interface VisualFieldProps {
  media: AccordionMedia | null;
  onPick: () => void;
  onClear: () => void;
}

const PICK_LABEL = "Bild oder Video wählen";

export function VisualField({ media, onPick, onClear }: VisualFieldProps): ReactElement {
  const video = media?.type === "video";
  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-semibold text-foreground">Visual</span>
      <div className="flex flex-wrap items-center gap-4">
        {media === null ? (
          <button
            type="button"
            className="flex h-[90px] w-40 shrink-0 cursor-pointer items-center justify-center rounded-md border border-dashed border-primary-soft-border bg-primary-soft px-2 text-center text-[13px] font-semibold text-primary outline-none hover:bg-primary-soft/70 focus-visible:ring-[3px] focus-visible:ring-ring/40"
            aria-label={`Visual: ${PICK_LABEL}`}
            onClick={onPick}
          >
            {PICK_LABEL}
          </button>
        ) : (
          <VisualThumb media={media} className="h-[90px] w-40 shrink-0 rounded-md border bg-stage object-cover" />
        )}
        {media !== null && (
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm text-foreground" title={media.url}>
                {fileNameOf(media.url)}
              </span>
              <span className="text-[13px] text-muted-foreground">{video ? "Video" : "Bild"}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" size="sm" aria-label="Visual ersetzen" onClick={onPick}>
                Ersetzen
              </Button>
              <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" aria-label="Visual entfernen" onClick={onClear}>
                Entfernen
              </Button>
            </div>
          </div>
        )}
      </div>
      <p className="text-[13px] text-muted-foreground">Füllt das Banner hinter Titel und Untertitel. Ein Video zeigt sein erstes Bild und spielt stumm, solange die Maus darüber steht.</p>
    </div>
  );
}
