/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import { normalizeEditorValue } from "./editor-value";

describe("normalizeEditorValue", () => {
  it("keeps the MAN typo scale on paragraphs and drops unknown steps", () => {
    const value = normalizeEditorValue([
      { type: "p", typo: "body-l", children: [{ text: "L" }] },
      { type: "p", typo: "body-xs", children: [{ text: "XS" }] },
      { type: "p", typo: "display-xl", children: [{ text: "?" }] },
    ]);

    expect(value).toEqual([
      { type: "p", typo: "body-l", children: [{ text: "L" }] },
      { type: "p", typo: "body-xs", children: [{ text: "XS" }] },
      { type: "p", children: [{ text: "?" }] },
    ]);
  });

  it("maps headings outside the scale onto H2 to H4 and drops free font sizes", () => {
    const value = normalizeEditorValue([
      { type: "h1", children: [{ text: "Eins", fontSize: "40px" }] },
      { type: "h5", children: [{ text: "Fünf" }] },
      { type: "h6", children: [{ text: "Sechs" }] },
    ]);

    expect(value).toEqual([
      { type: "h2", children: [{ text: "Eins" }] },
      { type: "h4", children: [{ text: "Fünf" }] },
      { type: "h4", children: [{ text: "Sechs" }] },
    ]);
  });

  it("keeps images with safe addresses only", () => {
    const value = normalizeEditorValue([
      { type: "img", url: "https://cdn.example.test/a.jpg", alt: "Lkw", children: [{ text: "" }] },
      { type: "img", url: "javascript:alert(1)", children: [{ text: "" }] },
      { type: "img", url: "data:image/png;base64,AAAA", children: [{ text: "" }] },
    ]);

    expect(value).toEqual([{ type: "img", url: "https://cdn.example.test/a.jpg", alt: "Lkw", children: [{ text: "" }] }]);
  });
});
