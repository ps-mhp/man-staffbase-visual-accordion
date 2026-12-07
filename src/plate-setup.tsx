/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import { PlateElement, PlateLeaf, createPlatePlugin } from "platejs/react";
import type { PlateElementProps, PlateLeafProps } from "platejs/react";
import {
  BlockquotePlugin,
  BoldPlugin,
  CodePlugin,
  H2Plugin,
  H3Plugin,
  H4Plugin,
  HighlightPlugin,
  HorizontalRulePlugin,
  ItalicPlugin,
  KbdPlugin,
  StrikethroughPlugin,
  SubscriptPlugin,
  SuperscriptPlugin,
  UnderlinePlugin,
} from "@platejs/basic-nodes/react";
import { FontBackgroundColorPlugin, FontColorPlugin } from "@platejs/basic-styles/react";
import { IndentPlugin } from "@platejs/indent/react";
import { CodeBlockPlugin, CodeLinePlugin } from "@platejs/code-block/react";
import {
  BulletedListPlugin,
  ListItemContentPlugin,
  ListItemPlugin,
  ListPlugin,
  NumberedListPlugin,
} from "@platejs/list-classic/react";
import { LinkPlugin } from "@platejs/link/react";
import { TextAlign } from "./editor-value";

const block =
  (tag: keyof React.JSX.IntrinsicElements) =>
  (props: PlateElementProps): ReactElement => {
    const element = props.element as { align?: TextAlign; indent?: number; typo?: string };
    const style: React.CSSProperties = {};
    if (element.align !== undefined) style.textAlign = element.align;
    if (element.indent !== undefined && element.indent > 0) style.marginInlineStart = `${element.indent * 1.5}em`;
    return (
      <PlateElement
        {...props}
        as={tag as "div"}
        attributes={{ ...props.attributes, "data-typo": element.typo } as typeof props.attributes}
        style={Object.keys(style).length > 0 ? style : undefined}
      />
    );
  };

const mark =
  (tag: "strong" | "em" | "u" | "s" | "code" | "mark" | "kbd" | "sup" | "sub") =>
  (props: PlateLeafProps): ReactElement =>
    <PlateLeaf {...props} as={tag} />;

function LinkElement(props: PlateElementProps): ReactElement {
  const url = (props.element as { url?: string }).url ?? "";
  return <PlateElement {...props} as="a" attributes={{ ...props.attributes, href: url }} />;
}

function HorizontalRuleElement(props: PlateElementProps): ReactElement {
  return (
    <PlateElement {...props} as="div">
      <div contentEditable={false}>
        <hr />
      </div>
      {props.children}
    </PlateElement>
  );
}

function ImageElement(props: PlateElementProps): ReactElement {
  const element = props.element as { url?: string; alt?: string; align?: TextAlign };
  return (
    <PlateElement {...props} as="figure" className="visual-accordion__image" style={element.align === undefined ? undefined : { textAlign: element.align }}>
      <div contentEditable={false}>
        <img src={element.url} alt={element.alt ?? ""} />
      </div>
      {props.children}
    </PlateElement>
  );
}

/** Ein Bild als eigener, nicht beschreibbarer Block. */
export const ImagePlugin = createPlatePlugin({ key: "img", node: { isElement: true, isVoid: true } });

export const COMPONENTS = {
  p: block("p"),
  h2: block("h2"),
  h3: block("h3"),
  h4: block("h4"),
  blockquote: block("blockquote"),
  ul: block("ul"),
  ol: block("ol"),
  li: block("li"),
  lic: block("div"),
  code_block: block("pre"),
  code_line: block("div"),
  hr: HorizontalRuleElement,
  img: ImageElement,
  a: LinkElement,
  bold: mark("strong"),
  italic: mark("em"),
  underline: mark("u"),
  strikethrough: mark("s"),
  code: mark("code"),
  highlight: mark("mark"),
  kbd: mark("kbd"),
  superscript: mark("sup"),
  subscript: mark("sub"),
};

const INDENTABLE = ["p", "h2", "h3", "h4", "blockquote"];

export const PLUGINS = [
  H2Plugin,
  H3Plugin,
  H4Plugin,
  BlockquotePlugin,
  HorizontalRulePlugin,
  ImagePlugin,
  CodeBlockPlugin,
  CodeLinePlugin,
  BoldPlugin,
  ItalicPlugin,
  UnderlinePlugin,
  StrikethroughPlugin,
  CodePlugin,
  HighlightPlugin,
  KbdPlugin,
  SuperscriptPlugin,
  SubscriptPlugin,
  FontColorPlugin,
  FontBackgroundColorPlugin,
  IndentPlugin.configure({ inject: { targetPlugins: INDENTABLE } }),
  ListPlugin,
  BulletedListPlugin,
  NumberedListPlugin,
  ListItemPlugin,
  ListItemContentPlugin,
  LinkPlugin,
];
