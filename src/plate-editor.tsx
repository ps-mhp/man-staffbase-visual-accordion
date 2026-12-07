/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement, useCallback, useLayoutEffect, useRef, useState } from "react";
import { Plate, PlateContent, usePlateEditor } from "platejs/react";
import type { PlateEditor as PlateEditorType } from "platejs/react";
import type { Value } from "platejs";
import { useHotStyle } from "@shared/hot-style";
import { EditorToolbar } from "./editor-toolbar";
import { EditorValue } from "./editor-value";
import { useLinkPanel } from "./link-panel";
import { InsertedImage, applyLink, insertImage, linkAtSelection, selectedText } from "./editor-commands";
import { COMPONENTS, PLUGINS } from "./plate-setup";
import editorCss from "./styles/editor.scss";
import fontsCss from "./styles/fonts.scss";
import richContentCss from "./styles/rich-content.scss";

const FONTS_MARKER = "data-visual-accordion-fonts";

/** Ein Shadow Root ignoriert `@font-face`; die Schriften gehören ins Dokument. */
function useDocumentFonts(): void {
  useLayoutEffect(() => {
    if (document.head.querySelector(`style[${FONTS_MARKER}]`) !== null) return;
    const style = document.createElement("style");
    style.setAttribute(FONTS_MARKER, "");
    style.textContent = fontsCss;
    document.head.appendChild(style);
  }, []);
}

export interface PlateEditorProps {
  value: EditorValue;
  onChange: (value: EditorValue) => void;
  onPickImage?: PickImage;
}

function Sheet({ editor }: { editor: PlateEditorType }): ReactElement {
  const focusEnd = (event: React.MouseEvent<HTMLElement>): void => {
    if ((event.target as HTMLElement).closest("[contenteditable]") !== null) return;
    event.preventDefault();
    editor.tf.focus({ edge: "end" });
  };

  return (
    <div className="visual-accordion-editor__surface cursor-text px-5 py-4" data-testid="visual-accordion-editor-surface" onMouseDown={focusEnd}>
      <PlateContent className="visual-accordion-editor__editable visual-accordion__content" placeholder="Text eingeben …" aria-label="Text" />
    </div>
  );
}

/** Fragt nach einem Bild; `insert` setzt es an den Cursor. */
export type PickImage = (insert: (image: InsertedImage) => void) => void;

interface SurfaceProps {
  initialValue: EditorValue;
  onChange: (value: EditorValue) => void;
  onPickImage?: PickImage;
}

function Surface({ initialValue, onChange, onPickImage }: SurfaceProps): ReactElement {
  const editor = usePlateEditor({
    plugins: PLUGINS,
    components: COMPONENTS,
    value: initialValue as unknown as Value,
  });
  const [, bump] = useState(0);
  const refresh = useCallback(() => bump((count) => count + 1), []);
  const run = useCallback(
    (change: () => void): void => {
      change();
      editor.tf.focus();
      refresh();
    },
    [editor, refresh],
  );
  const link = useLinkPanel((url, text) => {
    const done = applyLink(editor, url, text);
    if (done) run(() => undefined);
    return done;
  });

  const openLink = (): void => {
    const current = linkAtSelection(editor);
    link.open(
      current === undefined
        ? { url: "", text: selectedText(editor), editing: false }
        : { url: current.url, text: current.text, editing: true },
    );
  };

  const pickImage =
    onPickImage === undefined
      ? undefined
      : (): void =>
          onPickImage((image) => {
            if (insertImage(editor, image)) run(() => undefined);
          });

  return (
    <Plate
      editor={editor}
      onChange={({ value }: { value: unknown }) => {
        onChange(value as EditorValue);
        refresh();
      }}
      onSelectionChange={refresh}
    >
      <div className="flex flex-col">
        <EditorToolbar editor={editor} run={run} onLink={openLink} onImage={pickImage} />
        {link.inline}
        <Sheet editor={editor} />
      </div>
    </Plate>
  );
}

function useExternalValue(
  value: EditorValue,
  onChange: (value: EditorValue) => void,
): { seed: { value: EditorValue; key: number }; emit: (value: EditorValue) => void } {
  const [seed, setSeed] = useState({ value, key: 0 });
  const emitted = useRef(value);
  useLayoutEffect(() => {
    if (value === emitted.current) return;
    emitted.current = value;
    setSeed((previous) => ({ value, key: previous.key + 1 }));
  }, [value]);
  const emit = useCallback(
    (next: EditorValue): void => {
      emitted.current = next;
      onChange(next);
    },
    [onChange],
  );
  return { seed, emit };
}

export default function PlateEditor({ value, onChange, onPickImage }: PlateEditorProps): ReactElement {
  const hotEditorCss = useHotStyle(editorCss, "visual-accordion", "styles/editor.scss");
  const hotContentCss = useHotStyle(richContentCss, "visual-accordion", "styles/rich-content.scss");
  const { seed, emit } = useExternalValue(value, onChange);
  useDocumentFonts();

  return (
    <div className="rounded-md border bg-background focus-within:ring-[3px] focus-within:ring-ring/20" data-testid="visual-accordion-rich-editor">
      <style>{`${hotEditorCss}\n${hotContentCss}`}</style>
      <Surface key={seed.key} initialValue={seed.value} onChange={emit} onPickImage={onPickImage} />
    </div>
  );
}
