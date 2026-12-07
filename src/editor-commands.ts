/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import type { PlateEditor } from "platejs/react";
import { toggleCodeBlock } from "@platejs/code-block";
import { upsertLink } from "@platejs/link";
import { MARKS, STYLE_MARKS, TextAlign, isSafeUrl } from "./editor-value";

export const BLOCK_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: "p", label: "Fließtext" },
  { value: "h1", label: "Überschrift 1" },
  { value: "h2", label: "Überschrift 2" },
  { value: "h3", label: "Überschrift 3" },
  { value: "h4", label: "Überschrift 4" },
  { value: "h5", label: "Überschrift 5" },
  { value: "h6", label: "Überschrift 6" },
  { value: "blockquote", label: "Zitat" },
  { value: "code_block", label: "Codeblock" },
];

export const FONT_SIZES: readonly number[] = [12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72];
export const DEFAULT_FONT_SIZE = 16;
const LINK_TYPE = "a";

type ToggleTransforms = Record<string, { toggle?: () => void } | undefined>;

const innerBlockType = (editor: PlateEditor): string => {
  const node = editor.api.block()?.[0] as { type?: string } | undefined;
  return node?.type ?? "p";
};

const inQuote = (editor: PlateEditor): boolean =>
  editor.selection !== null &&
  editor.api.above({ match: (node: unknown) => (node as { type?: string }).type === "blockquote" }) !== undefined;

export function currentBlockType(editor: PlateEditor): string {
  const inner = innerBlockType(editor);
  return inner !== "blockquote" && inner !== "code_block" && inner !== "code_line" && inQuote(editor) ? "blockquote" : inner;
}

export function blockOptionOf(type: string): string {
  if (type === "code_line") return "code_block";
  return BLOCK_OPTIONS.some((option) => option.value === type) ? type : "p";
}

export function currentAlign(editor: PlateEditor): TextAlign {
  const node = editor.api.block()?.[0] as { align?: TextAlign } | undefined;
  return node?.align ?? "left";
}

export function readFontSize(raw: unknown): number {
  if (typeof raw !== "string") return DEFAULT_FONT_SIZE;
  const size = Number.parseFloat(raw);
  return Number.isFinite(size) ? Math.round(size) : DEFAULT_FONT_SIZE;
}

export function fontSizeOptions(current: number): number[] {
  return FONT_SIZES.includes(current) ? [...FONT_SIZES] : [...FONT_SIZES, current].sort((a, b) => a - b);
}

export function toggleMark(editor: PlateEditor, key: string): void {
  const transforms = editor.tf as unknown as ToggleTransforms;
  const toggle = transforms[key]?.toggle;
  if (typeof toggle === "function") {
    toggle.call(transforms[key]);
  } else if (editor.api.marks()?.[key] === true) {
    editor.tf.removeMarks(key);
  } else {
    editor.tf.addMarks({ [key]: true });
  }
}

export function setStyleMark(editor: PlateEditor, key: string, next: string | undefined): void {
  if (next === undefined || next === "") editor.tf.removeMarks(key);
  else editor.tf.addMarks({ [key]: next });
}

export function setFontSize(editor: PlateEditor, next: number): void {
  const clamped = Math.min(Math.max(Math.round(next), 8), 144);
  setStyleMark(editor, "fontSize", clamped === DEFAULT_FONT_SIZE ? undefined : `${clamped}px`);
}

function leaveContainers(editor: PlateEditor): void {
  const transforms = editor.tf as unknown as ToggleTransforms;
  if (innerBlockType(editor) === "code_block" || innerBlockType(editor) === "code_line") toggleCodeBlock(editor);
  if (inQuote(editor)) transforms.blockquote?.toggle?.();
}

export function setBlockType(editor: PlateEditor, type: string): void {
  if (blockOptionOf(currentBlockType(editor)) === type) return;
  leaveContainers(editor);
  if (type === "code_block") {
    toggleCodeBlock(editor);
    return;
  }
  const current = innerBlockType(editor);
  const transforms = editor.tf as unknown as ToggleTransforms;
  if (type === "p") {
    if (current !== "p") transforms[current]?.toggle?.();
  } else if (current !== type) {
    transforms[type]?.toggle?.();
  }
}

export function setAlign(editor: PlateEditor, align: TextAlign): void {
  editor.tf.setNodes({ align } as never, {
    match: (node: unknown) => editor.api.isBlock(node as never),
  });
}

export function clearFormatting(editor: PlateEditor): void {
  editor.tf.removeMarks([...MARKS, ...STYLE_MARKS] as unknown as string);
}

export function insertRule(editor: PlateEditor): void {
  editor.tf.insertNodes({ type: "hr", children: [{ text: "" }] } as never);
}

export function linkAtSelection(editor: PlateEditor): { url: string; text: string } | undefined {
  if (editor.selection === null) return undefined;
  const entry = editor.api.above({ match: (node: unknown) => (node as { type?: string }).type === LINK_TYPE });
  if (entry === undefined) return undefined;
  const [node, path] = entry as unknown as [{ url?: string }, number[]];
  return { url: node.url ?? "", text: editor.api.string(path as never) ?? "" };
}

export function selectedText(editor: PlateEditor): string {
  return editor.selection === null ? "" : (editor.api.string(editor.selection) ?? "");
}

export type LinkProblem = "empty" | "unsafe";

export function linkProblem(url: string): LinkProblem | undefined {
  if (url.trim() === "") return "empty";
  return isSafeUrl(url) ? undefined : "unsafe";
}

export function applyLink(editor: PlateEditor, url: string, text: string): boolean {
  if (linkProblem(url) !== undefined) return false;
  const address = url.trim();
  upsertLink(editor, { url: address, text: text.trim() || address });
  return true;
}
