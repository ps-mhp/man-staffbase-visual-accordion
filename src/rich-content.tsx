/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement, ReactNode } from "react";
import { BlockType, EditorValue, RichElement, RichNode, RichText, STYLE_MARKS } from "./editor-value";

const BLOCK_TAGS: Record<BlockType, keyof React.JSX.IntrinsicElements> = {
  p: "p",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  blockquote: "blockquote",
  ul: "ul",
  ol: "ol",
  li: "li",
  lic: "div",
  hr: "hr",
  code_block: "pre",
  code_line: "div",
  img: "figure",
};

function styleFromMarks(node: RichText): React.CSSProperties | undefined {
  const style: React.CSSProperties = {};
  for (const mark of STYLE_MARKS) {
    const value = node[mark];
    if (value !== undefined) style[mark] = value;
  }
  return Object.keys(style).length === 0 ? undefined : style;
}

function renderText(node: RichText, key: number): ReactNode {
  let content: ReactNode = node.text === "" ? "\u200B" : node.text;
  if (node.bold) content = <strong>{content}</strong>;
  if (node.italic) content = <em>{content}</em>;
  if (node.underline) content = <u>{content}</u>;
  if (node.strikethrough) content = <s>{content}</s>;
  if (node.code) content = <code>{content}</code>;
  if (node.highlight) content = <mark>{content}</mark>;
  if (node.kbd) content = <kbd>{content}</kbd>;
  if (node.superscript) content = <sup>{content}</sup>;
  if (node.subscript) content = <sub>{content}</sub>;
  const style = styleFromMarks(node);
  if (style !== undefined) content = <span style={style}>{content}</span>;
  return <React.Fragment key={key}>{content}</React.Fragment>;
}

function renderNode(node: RichNode, key: number): ReactNode {
  if ("text" in node) return renderText(node, key);
  const children = node.children.map(renderNode);
  if (node.type === "a") {
    return (
      <a key={key} href={node.url} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  const element = node as RichElement;
  const blockType = element.type as BlockType;
  const Tag = BLOCK_TAGS[blockType];
  if (Tag === "hr") return <hr key={key} />;
  if (element.type === "img") {
    return (
      <figure key={key} className="visual-accordion__image" style={element.align === undefined ? undefined : { textAlign: element.align }}>
        <img src={element.url} alt={element.alt ?? ""} loading="lazy" />
      </figure>
    );
  }

  const style: React.CSSProperties = {};
  if (element.align !== undefined) style.textAlign = element.align;
  if (element.indent !== undefined) style.marginInlineStart = `${element.indent * 1.5}em`;
  return (
    <Tag key={key} data-typo={element.typo} style={Object.keys(style).length === 0 ? undefined : style}>
      {children}
    </Tag>
  );
}

export interface RichContentProps {
  value: EditorValue;
  className?: string;
}

export function RichContent({ value, className }: RichContentProps): ReactElement {
  return <div className={className}>{value.map(renderNode)}</div>;
}
