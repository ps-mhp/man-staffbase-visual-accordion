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

export const STYLE_MARKS = ["color", "backgroundColor"] as const;
export type StyleMark = (typeof STYLE_MARKS)[number];

export type RichText = { text: string } & Partial<Record<Mark, boolean>> & Partial<Record<StyleMark, string>>;

export const BLOCK_TYPES = [
  "p",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "ul",
  "ol",
  "li",
  "lic",
  "hr",
  "code_block",
  "code_line",
  "img",
] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

/** Absatzstufen der MAN Typo-Skala; ohne Stufe ist ein Absatz Body M. */
export const PARAGRAPH_TYPOS = ["body-l", "body-s", "body-xs"] as const;
export type ParagraphTypo = (typeof PARAGRAPH_TYPOS)[number];

/** Überschriften außerhalb der Skala (H2–H4) aus älteren Inhalten. */
const LEGACY_HEADINGS: Readonly<Record<string, BlockType>> = { h1: "h2", h5: "h4", h6: "h4" };
export type TextAlign = "left" | "center" | "right" | "justify";

export interface RichElement {
  type: BlockType | "a";
  children: RichNode[];
  url?: string;
  alt?: string;
  typo?: ParagraphTypo;
  align?: TextAlign;
  indent?: number;
}

export type RichNode = RichText | RichElement;
export type EditorValue = RichElement[];

const blockTypes = new Set<string>(BLOCK_TYPES);
const paragraphTypos = new Set<string>(PARAGRAPH_TYPOS);
const alignments = new Set<string>(["left", "center", "right", "justify"]);
const colorPattern = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[\d.\s,%/]+\))$/;
const imageUrlPattern = /^(https?:\/\/|\/(?!\/))/i;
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
      const valid = typeof value === "string" && colorPattern.test(value.trim());
      if (valid) text[mark] = value.trim();
    }
    return text;
  }

  if (typeof node.type !== "string") return null;
  if (node.type === "a") {
    if (typeof node.url !== "string" || !isSafeUrl(node.url)) return null;
    return { type: "a", url: node.url, children: sanitizeChildren(node.children) };
  }
  if (node.type === "img") {
    const url = typeof node.url === "string" ? node.url.trim() : "";
    if (!imageUrlPattern.test(url)) return null;
    const image: RichElement = { type: "img", url, children: [{ text: "" }] };
    if (typeof node.alt === "string" && node.alt.trim() !== "") image.alt = node.alt.trim();
    return image;
  }
  const type = LEGACY_HEADINGS[node.type] ?? node.type;
  if (!blockTypes.has(type)) return null;

  const element: RichElement = { type: type as BlockType, children: sanitizeChildren(node.children) };
  if (type === "p" && typeof node.typo === "string" && paragraphTypos.has(node.typo)) element.typo = node.typo as ParagraphTypo;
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
  return value.every((block) => block.type !== "hr" && block.type !== "img") && value.map(text).join("").trim() === "";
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
