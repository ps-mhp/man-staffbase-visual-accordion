/*!
 * Copyright 2026, Staffbase SE and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import { setPublicPathFromBundle } from "@shared/public-path";

setPublicPathFromBundle("visual-accordion.js");
import React from "react";
import ReactDOM from "react-dom/client";
import { BaseBlock, BlockFactory, BlockDefinition, ExternalBlockDefinition } from "widget-sdk";
import { ALL_ATTRIBUTES, CONFIG_ATTRIBUTE, configurationSchema, uiSchema } from "./configuration-schema";
import { parseAccordionValue } from "./accordion-value";
import { startAccordionEditorInjector } from "./accordion-editor-injector";
import { VisualAccordion } from "./visual-accordion";
import icon from "../resources/visual-accordion.svg";
import pkg from "../package.json";

const widgetAttributes = ALL_ATTRIBUTES;

const factory: BlockFactory = (BaseBlockClass) => {
  return class VisualAccordionBlock extends BaseBlockClass implements BaseBlock {
    private root: ReactDOM.Root | null = null;

    private render(): void {
      this.root?.render(
        <VisualAccordion config={parseAccordionValue(this.getAttribute(CONFIG_ATTRIBUTE) ?? undefined)} />,
      );
    }

    public renderBlock(container: HTMLElement): void {
      this.root ??= ReactDOM.createRoot(container);
      this.render();
    }

    public static get observedAttributes(): string[] {
      return widgetAttributes;
    }

    public attributeChangedCallback(...args: [string, string | undefined, string | undefined]): void {
      super.attributeChangedCallback.apply(this, args);
      if (args[0] === CONFIG_ATTRIBUTE) this.render();
    }
  };
};

const blockDefinition: BlockDefinition = {
  name: "visual-accordion",
  factory,
  attributes: widgetAttributes,
  blockLevel: "block",
  configurationSchema,
  uiSchema,
  label: "Visual Accordion",
  iconUrl: icon,
};

const externalBlockDefinition: ExternalBlockDefinition = {
  blockDefinition,
  author: pkg.author,
  version: pkg.version,
};

startAccordionEditorInjector();
window.defineBlock(externalBlockDefinition);
