/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

export const MARKS = [
  "bold",
  "italic",
  "underline",
  "strikethrough",
  "code",
  "highlight",
  "kbd",
  "superscript",
  "subscript",
] as const;
export type Mark = (typeof MARKS)[number];

export const STYLE_MARKS = ["color", "backgroundColor", "fontSize"] as const;
export type StyleMark = (typeof STYLE_MARKS)[number];

export type RichText = { text: string } & Partial<Record<Mark, boolean>> & Partial<Record<StyleMark, string>>;

export const BLOCK_TYPES = [
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "blockquote",
  "ul",
  "ol",
  "li",
  "lic",
  "hr",
  "code_block",
  "code_line",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];
export type TextAlign = "left" | "center" | "right" | "justify";

export interface RichElement {
  type: BlockType | "a";
  children: RichNode[];
  url?: string;
  align?: TextAlign;
  indent?: number;
}

export type RichNode = RichText | RichElement;
export type EditorValue = RichElement[];

const blockTypes = new Set<string>(BLOCK_TYPES);
const alignments = new Set<string>(["left", "center", "right", "justify"]);
const colorPattern = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[\d.\s,%/]+\))$/;
const fontSizePattern = /^\d{1,3}(\.\d+)?(px|em|rem|pt)$/;
const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSafeUrl(url: string): boolean {
  const scheme = /^\s*([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(url);
  return scheme === null || ["http", "https", "mailto", "tel"].includes(scheme[1].toLowerCase());
}

function sanitizeNode(node: unknown): RichNode | null {
  if (!isRecord(node)) return null;
  if (typeof node.text === "string") {
    const text: RichText = { text: node.text };
    for (const mark of MARKS) if (node[mark] === true) text[mark] = true;
    for (const mark of STYLE_MARKS) {
      const value = node[mark];
      const valid = typeof value === "string" && (mark === "fontSize" ? fontSizePattern : colorPattern).test(value.trim());
      if (valid) text[mark] = value.trim();
    }
    return text;
  }

  if (typeof node.type !== "string") return null;
  if (node.type === "a") {
    if (typeof node.url !== "string" || !isSafeUrl(node.url)) return null;
    return { type: "a", url: node.url, children: sanitizeChildren(node.children) };
  }
  if (!blockTypes.has(node.type)) return null;

  const element: RichElement = { type: node.type as BlockType, children: sanitizeChildren(node.children) };
  if (typeof node.align === "string" && alignments.has(node.align)) element.align = node.align as TextAlign;
  if (typeof node.indent === "number" && Number.isFinite(node.indent) && node.indent > 0) {
    element.indent = Math.min(Math.floor(node.indent), 10);
  }
  return element;
}

function sanitizeChildren(value: unknown): RichNode[] {
  if (!Array.isArray(value)) return [{ text: "" }];
  const children = value.map(sanitizeNode).filter((node): node is RichNode => node !== null);
  return children.length > 0 ? children : [{ text: "" }];
}

export function normalizeEditorValue(value: readonly unknown[]): EditorValue {
  const blocks = value
    .map(sanitizeNode)
    .filter((node): node is RichElement => node !== null && "type" in node);
  return blocks.length > 0 ? blocks : [{ type: "p", children: [{ text: "" }] }];
}

export function emptyValue(): EditorValue {
  return [{ type: "p", children: [{ text: "" }] }];
}

export function isEmptyValue(value: EditorValue): boolean {
  const text = (node: RichNode): string => ("text" in node ? node.text : node.children.map(text).join(""));
  return value.every((block) => block.type !== "hr") && value.map(text).join("").trim() === "";
}

export function parseEditorValue(raw: unknown): EditorValue {
  if (!Array.isArray(raw)) return emptyValue();
  return normalizeEditorValue(raw);
}

export function escapeText(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#[Xx]?[0-9A-Fa-f]+|[A-Za-z]+);/g, (whole, entity: string) => {
    if (entity.startsWith("#")) {
      const hex = entity[1] === "x" || entity[1] === "X";
      const code = Number.parseInt(hex ? entity.slice(2) : entity.slice(1), hex ? 16 : 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return entities[entity.toLowerCase() as keyof typeof entities] ?? whole;
  });
}
