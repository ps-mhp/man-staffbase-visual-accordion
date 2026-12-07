/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import {
  Baseline,
  Bold,
  Check,
  Code,
  Ellipsis,
  Highlighter,
  ImagePlus,
  Italic,
  Keyboard,
  Link,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  Minus,
  PaintBucket,
  RemoveFormatting,
  Strikethrough,
  Subscript,
  Superscript,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
  Unlink,
} from "lucide-react";
import type { PlateEditor } from "platejs/react";
import { indent, outdent } from "@platejs/indent";
import { unwrapLink } from "@platejs/link";
import { useListToolbarButton, useListToolbarButtonState } from "@platejs/list-classic/react";
import type { IconComponent } from "@man/config-ui/form/segmented";
import { ToolButton, ToolSelect } from "@man/config-ui/toolbar/tool-button";
import { ToolMenu, ToolMenuItem } from "@man/config-ui/toolbar/tool-menu";
import { ToolSeparator, Toolbar } from "@man/config-ui/toolbar/toolbar";
import { ColorMenu } from "./color-menu";
import {
  OTHER_STYLES,
  TYPO_SCALE,
  clearFormatting,
  currentAlign,
  currentStyle,
  insertRule,
  linkAtSelection,
  setAlign,
  setStyle,
  setStyleMark,
  toggleMark,
} from "./editor-commands";
import { TextAlign } from "./editor-value";

interface MarkTool {
  key: string;
  label: string;
  icon: IconComponent;
  shortcut?: string;
}

const MARK_TOOLS: readonly MarkTool[] = [
  { key: "bold", label: "Fett", icon: Bold, shortcut: "⌘/Strg B" },
  { key: "italic", label: "Kursiv", icon: Italic, shortcut: "⌘/Strg I" },
  { key: "underline", label: "Unterstrichen", icon: Underline, shortcut: "⌘/Strg U" },
  { key: "strikethrough", label: "Durchgestrichen", icon: Strikethrough },
  { key: "code", label: "Code", icon: Code },
];

const MORE_MARK_TOOLS: readonly MarkTool[] = [
  { key: "highlight", label: "Hervorgehoben", icon: Highlighter },
  { key: "superscript", label: "Hochgestellt", icon: Superscript },
  { key: "subscript", label: "Tiefgestellt", icon: Subscript },
  { key: "kbd", label: "Taste", icon: Keyboard },
];

const ALIGN_TOOLS: ReadonlyArray<{ value: TextAlign; label: string; icon: IconComponent }> = [
  { value: "left", label: "Linksbündig", icon: TextAlignStart },
  { value: "center", label: "Zentriert", icon: TextAlignCenter },
  { value: "right", label: "Rechtsbündig", icon: TextAlignEnd },
  { value: "justify", label: "Blocksatz", icon: TextAlignJustify },
];

const keepSelection = (event: React.MouseEvent): void => event.preventDefault();

export interface EditorToolbarProps {
  editor: PlateEditor;
  run: (change: () => void) => void;
  onLink: () => void;
  /** Ohne bleibt der Knopf „Bild einfügen“ gesperrt. */
  onImage?: () => void;
}

function ListButton({ type, label, icon }: { type: string; label: string; icon: IconComponent }): ReactElement {
  const state = useListToolbarButtonState({ nodeType: type });
  const { props } = useListToolbarButton(state);
  return <ToolButton label={label} icon={icon} pressed={props.pressed} onClick={props.onClick} />;
}

function MoreMarksMenu({ editor, run, marks }: Pick<EditorToolbarProps, "editor" | "run"> & { marks: Record<string, unknown> }): ReactElement {
  return (
    <ToolMenu label="Weitere Auszeichnungen" icon={Ellipsis} testId="visual-accordion-more-marks">
      {(close) => (
        <>
          {MORE_MARK_TOOLS.map(({ key, label, icon }) => {
            const active = marks[key] === true;
            return (
              <ToolMenuItem
                key={key}
                icon={icon}
                aria-pressed={active}
                onMouseDown={keepSelection}
                onClick={() => {
                  run(() => toggleMark(editor, key));
                  close();
                }}
              >
                <span className="flex-1">{label}</span>
                {active && <Check aria-hidden className="size-4 shrink-0 text-primary" />}
              </ToolMenuItem>
            );
          })}
          <div aria-hidden className="my-1 h-px bg-border" />
          <ToolMenuItem
            icon={RemoveFormatting}
            onMouseDown={keepSelection}
            onClick={() => {
              run(() => clearFormatting(editor));
              close();
            }}
          >
            Formatierung entfernen
          </ToolMenuItem>
        </>
      )}
    </ToolMenu>
  );
}

export function EditorToolbar({ editor, run, onLink, onImage }: EditorToolbarProps): ReactElement {
  const align = currentAlign(editor);
  const marks = (editor.api.marks() ?? {}) as Record<string, unknown>;
  const inLink = linkAtSelection(editor) !== undefined;
  const colorOf = (key: string): string | undefined => (typeof marks[key] === "string" ? (marks[key] as string) : undefined);

  return (
    <Toolbar aria-label="Format" className="sticky top-0 z-10 rounded-t-md" data-testid="visual-accordion-editor-toolbar">
      <ToolSelect
        label="Schriftstil"
        className="min-w-[150px]"
        value={currentStyle(editor)}
        onChange={(event) => run(() => setStyle(editor, event.target.value))}
      >
        <optgroup label="MAN Typo-Skala">
          {TYPO_SCALE.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Weitere">
          {OTHER_STYLES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </optgroup>
      </ToolSelect>
      <ToolSeparator />
      {MARK_TOOLS.map(({ key, label, icon, shortcut }) => (
        <ToolButton
          key={key}
          label={label}
          icon={icon}
          title={shortcut === undefined ? label : `${label} (${shortcut})`}
          pressed={marks[key] === true}
          onClick={() => run(() => toggleMark(editor, key))}
        />
      ))}
      <MoreMarksMenu editor={editor} run={run} marks={marks} />
      <ToolSeparator />
      <ListButton type="ul" label="Aufzählung" icon={List} />
      <ListButton type="ol" label="Nummerierte Liste" icon={ListOrdered} />
      <ToolButton label="Ausrücken" icon={ListIndentDecrease} onClick={() => run(() => outdent(editor))} />
      <ToolButton label="Einrücken" icon={ListIndentIncrease} onClick={() => run(() => indent(editor))} />
      <ToolSeparator />
      {ALIGN_TOOLS.map(({ value, label, icon }) => (
        <ToolButton key={value} label={label} icon={icon} pressed={align === value} onClick={() => run(() => setAlign(editor, value))} />
      ))}
      <ToolSeparator />
      <ToolButton label="Bild einfügen" icon={ImagePlus} disabled={onImage === undefined} onClick={onImage} />
      <ToolButton label="Trennlinie einfügen" icon={Minus} onClick={() => run(() => insertRule(editor))} />
      <ToolButton label={inLink ? "Link bearbeiten" : "Link einfügen"} icon={Link} onClick={onLink}>
        Link
      </ToolButton>
      <ToolButton label="Link entfernen" icon={Unlink} disabled={!inLink} onClick={() => run(() => unwrapLink(editor))} />
      <ToolSeparator />
      <ColorMenu
        label="Textfarbe"
        icon={Baseline}
        value={colorOf("color")}
        standardBar="var(--foreground)"
        onPick={(color) => run(() => setStyleMark(editor, "color", color))}
        testId="visual-accordion-color"
      />
      <ColorMenu
        label="Texthintergrund"
        icon={PaintBucket}
        value={colorOf("backgroundColor")}
        standardBar="transparent"
        onPick={(color) => run(() => setStyleMark(editor, "backgroundColor", color))}
        testId="visual-accordion-background"
      />
    </Toolbar>
  );
}
