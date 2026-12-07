/*!
 * Copyright 2026, Staffbase SE and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import { UiSchema } from "@rjsf/utils";
import { JSONSchema7 } from "json-schema";

export const CONFIG_ATTRIBUTE = "visual-accordion-config";
export const ALL_ATTRIBUTES = [CONFIG_ATTRIBUTE];

export const configurationSchema: JSONSchema7 = {
  properties: {
    [CONFIG_ATTRIBUTE]: {
      type: "string",
      title: "Visual Accordion",
    },
  },
};

export const uiSchema: UiSchema = {
  [CONFIG_ATTRIBUTE]: {
    "ui:widget": "textarea",
    "ui:help": "Einträge, Medien und WYSIWYG-Inhalte im Editor bearbeiten.",
  },
};
