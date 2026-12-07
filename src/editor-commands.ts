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
import { MARKS, PARAGRAPH_TYPOS, ParagraphTypo, STYLE_MARKS, TextAlign, isSafeUrl } from "./editor-value";

export interface StyleOption {
  value: string;
  label: string;
}

/** Die Textstufen der MAN Typo-Skala wie in „Content Designer Extensions“. */
export const TYPO_SCALE: readonly StyleOption[] = [
  { value: "h2", label: "H2 28/1,3" },
  { value: "h3", label: "H3 24/1,3" },
  { value: "h4", label: "H4 20/1,3" },
  { value: "body-l", label: "Body L 18/1,5" },
  { value: "body-m", label: "Body M 16/1,5" },
  { value: "body-s", label: "Body S 14/1,5" },
  { value: "body-xs", label: "Body XS 12/1,5" },
];

export const OTHER_STYLES: readonly StyleOption[] = [
  { value: "blockquote", label: "Zitat" },
  { value: "code_block", label: "Codeblock" },
];

const HEADINGS = new Set(["h2", "h3", "h4"]);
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
  return HEADINGS.has(type) || type === "blockquote" || type === "code_block" ? type : "p";
}

/** Die Stufe am Cursor: Überschrift, Absatzstufe (Body M ohne Angabe), Zitat oder Code. */
export function currentStyle(editor: PlateEditor): string {
  const block = blockOptionOf(currentBlockType(editor));
  if (block !== "p") return block;
  const node = editor.api.block()?.[0] as { typo?: ParagraphTypo } | undefined;
  return node?.typo ?? "body-m";
}

export function currentAlign(editor: PlateEditor): TextAlign {
  const node = editor.api.block()?.[0] as { align?: TextAlign } | undefined;
  return node?.align ?? "left";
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

const isTextBlock = (editor: PlateEditor) => (node: unknown): boolean =>
  editor.api.isBlock(node as never) && ["p", ...HEADINGS].includes((node as { type?: string }).type ?? "");

/** Setzt eine Stufe aus `TYPO_SCALE` oder `OTHER_STYLES`. */
export function setStyle(editor: PlateEditor, style: string): void {
  if (currentStyle(editor) === style) return;
  const typo = PARAGRAPH_TYPOS.find((step) => step === style);
  setBlockType(editor, typo !== undefined || style === "body-m" ? "p" : style);
  if (typo !== undefined) editor.tf.setNodes({ typo } as never, { match: isTextBlock(editor) });
  else editor.tf.unsetNodes("typo", { match: isTextBlock(editor) });
}

export interface InsertedImage {
  url: string;
  alt?: string;
}

/** Ein Bild als eigener Block am Cursor, sonst am Ende; danach geht es mit Text weiter. */
export function insertImage(editor: PlateEditor, image: InsertedImage): boolean {
  const url = image.url.trim();
  if (!/^(https?:\/\/|\/(?!\/))/i.test(url)) return false;
  const node = { type: "img", url, ...(image.alt?.trim() ? { alt: image.alt.trim() } : {}), children: [{ text: "" }] };
  const paragraph = { type: "p", children: [{ text: "" }] };
  if (editor.selection === null) {
    editor.tf.insertNodes([node, paragraph] as never, { at: [editor.children.length] });
  } else {
    editor.tf.insertNodes([node, paragraph] as never);
  }
  return true;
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
