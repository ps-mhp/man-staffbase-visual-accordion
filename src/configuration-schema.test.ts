/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import { ALL_ATTRIBUTES, configurationSchema, uiSchema } from "./configuration-schema";

it("registers the configuration field that the local block and modal injector use", () => {
  expect(ALL_ATTRIBUTES).toEqual(["visual-accordion-config"]);
  expect(configurationSchema.properties).toHaveProperty("visual-accordion-config");
  expect(uiSchema["visual-accordion-config"]).toMatchObject({ "ui:widget": "textarea" });
});
