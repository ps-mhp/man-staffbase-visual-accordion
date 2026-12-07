/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import { decodePayload, encodePayload, isPayload } from "@shared/payload";
import { decodeHtmlEntities, EditorValue, normalizeEditorValue } from "./editor-value";

export interface AccordionMedia {
  type: "image" | "video";
  url: string;
  poster?: string;
  alt?: string;
}

export interface AccordionItem {
  id: string;
  title: string;
  subtitle: string;
  media: AccordionMedia | null;
  content: EditorValue;
}

export interface AccordionValue {
  allowMultiple: boolean;
  items: AccordionItem[];
}

const emptyValue = (): AccordionValue => ({ allowMultiple: false, items: [] });
const SAFE_ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/;
const SAFE_MEDIA_URL = /^(https?:\/\/|\/(?!\/))/i;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function safeMediaUrl(value: unknown): string | undefined {
  return typeof value === "string" && SAFE_MEDIA_URL.test(value.trim()) ? value.trim() : undefined;
}

function parseMedia(value: unknown): AccordionMedia | null {
  if (!isRecord(value) || (value.type !== "image" && value.type !== "video")) return null;
  const url = safeMediaUrl(value.url);
  if (url === undefined) return null;
  const media: AccordionMedia = {
    type: value.type,
    url,
  };
  if (typeof value.alt === "string") media.alt = value.alt;
  const poster = safeMediaUrl(value.poster);
  if (value.type === "video" && poster !== undefined) media.poster = poster;
  return media;
}

function uniqueId(raw: unknown, index: number, used: Set<string>): string {
  const proposed = typeof raw === "string" && SAFE_ID.test(raw) ? raw : `item-${index + 1}`;
  let id = proposed;
  let suffix = 2;
  while (used.has(id)) id = `${proposed}-${suffix++}`;
  used.add(id);
  return id;
}

function normalizeValue(value: unknown): AccordionValue {
  if (!isRecord(value)) return emptyValue();
  const used = new Set<string>();
  const items = Array.isArray(value.items)
    ? value.items.filter(isRecord).map((item, index): AccordionItem => ({
        id: uniqueId(item.id, index, used),
        title: typeof item.title === "string" ? item.title : "",
        subtitle: typeof item.subtitle === "string" ? item.subtitle : "",
        media: parseMedia(item.media),
        content: normalizeEditorValue(Array.isArray(item.content) ? item.content : []),
      }))
    : [];
  return { allowMultiple: value.allowMultiple === true, items };
}

export function parseAccordionValue(raw: string | null | undefined): AccordionValue {
  if (raw === null || raw === undefined || raw.trim() === "") return emptyValue();
  const text = decodeHtml(raw.trim());
  const decoded = isPayload(text) ? decodePayload(text.replace(/\s+/g, "")) : text;
  if (decoded === null) return emptyValue();
  try {
    return normalizeValue(JSON.parse(decoded) as unknown);
  } catch {
    return emptyValue();
  }
}

function decodeHtml(raw: string): string {
  let current = raw;
  for (let pass = 0; pass < 3 && current.includes("&"); pass += 1) {
    const next = decodeHtmlEntities(current);
    if (next === current) break;
    current = next;
  }
  return current;
}

export function serializeAccordionValue(value: unknown): string {
  return encodePayload(JSON.stringify(normalizeValue(value)));
}
