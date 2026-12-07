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
import { ConfigWorkspace } from "@man/config-ui/layout/config-workspace";
import { useHotStyle } from "@shared/hot-style";
import { EditorToolbar } from "./editor-toolbar";
import { EditorValue } from "./editor-value";
import { useLinkPanel } from "./link-panel";
import { applyLink, linkAtSelection, selectedText } from "./editor-commands";
import { COMPONENTS, PLUGINS } from "./plate-setup";
import editorCss from "./styles/editor.scss";
import richContentCss from "./styles/rich-content.scss";

export interface PlateEditorProps {
  value: EditorValue;
  onChange: (value: EditorValue) => void;
}

function Sheet({ editor }: { editor: PlateEditorType }): ReactElement {
  const focusEnd = (event: React.MouseEvent<HTMLElement>): void => {
    const target = event.target as HTMLElement;
    if (target.closest("[contenteditable]") !== null) return;
    const area = event.currentTarget.getBoundingClientRect();
    const onScrollbar =
      event.clientX - area.left > event.currentTarget.clientWidth ||
      event.clientY - area.top > event.currentTarget.clientHeight;
    if (target === event.currentTarget && onScrollbar) return;
    event.preventDefault();
    editor.tf.focus({ edge: "end" });
  };

  return (
    <div className="min-h-0 flex-1 overflow-auto bg-secondary px-6 py-8 max-sm:px-3 max-sm:py-4" onMouseDown={focusEnd}>
      <div className="mx-auto box-border w-full max-w-[760px] border bg-background px-12 py-10 max-sm:px-5 max-sm:py-6 focus-within:ring-[3px] focus-within:ring-ring/20">
        <PlateContent className="visual-accordion-editor__editable visual-accordion__content" placeholder="Text eingeben …" aria-label="Text" />
      </div>
    </div>
  );
}

interface SurfaceProps {
  initialValue: EditorValue;
  onChange: (value: EditorValue) => void;
}

function Surface({ initialValue, onChange }: SurfaceProps): ReactElement {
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

  return (
    <Plate
      editor={editor}
      onChange={({ value }: { value: unknown }) => {
        onChange(value as EditorValue);
        refresh();
      }}
      onSelectionChange={refresh}
    >
      <div className="flex h-full min-h-0 flex-col">
        <EditorToolbar editor={editor} run={run} onLink={openLink} />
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

export default function PlateEditor({ value, onChange }: PlateEditorProps): ReactElement {
  const hotEditorCss = useHotStyle(editorCss, "visual-accordion", "styles/editor.scss");
  const hotContentCss = useHotStyle(richContentCss, "visual-accordion", "styles/rich-content.scss");
  const { seed, emit } = useExternalValue(value, onChange);

  return (
    <div className="flex h-full min-h-0 flex-col" data-testid="visual-accordion-rich-editor">
      <style>{`${hotEditorCss}\n${hotContentCss}`}</style>
      <ConfigWorkspace className="min-h-0 flex-1">
        <Surface key={seed.key} initialValue={seed.value} onChange={emit} />
      </ConfigWorkspace>
    </div>
  );
}
