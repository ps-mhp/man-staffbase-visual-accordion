/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import PlateEditor from "./plate-editor";
import { emptyValue } from "./editor-value";

it("offers the existing full formatting toolbar and accessible writing surface", () => {
  render(<PlateEditor value={emptyValue()} onChange={jest.fn()} />);

  expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Absatzformat" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Fett" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Aufzählung" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Link einfügen" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Text" })).toBeInTheDocument();
});
