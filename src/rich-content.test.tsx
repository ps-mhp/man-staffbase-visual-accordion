/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import { encodePayload } from "@shared/payload";
import { parseAccordionValue } from "./accordion-value";
import { RichContent } from "./rich-content";

it("renders only sanitized editor nodes and treats author text as text", () => {
  const raw = encodePayload(
    JSON.stringify({
      allowMultiple: false,
      items: [
        {
          id: "xss",
          title: "<img src=x onerror=alert(1)>",
          content: [
            { type: "p", children: [{ text: "Sichtbarer Text" }] },
            { type: "script", children: [{ text: "alert(1)" }] },
            { type: "p", children: [{ type: "a", url: "javascript:alert(1)", children: [{ text: "unsicher" }] }] },
          ],
        },
      ],
    }),
  );
  const value = parseAccordionValue(raw);
  const { container } = render(<RichContent value={value.items[0].content} />);

  expect(screen.getByText("Sichtbarer Text")).toBeInTheDocument();
  expect(container.querySelector("script")).toBeNull();
  expect(container.querySelector("img")).toBeNull();
  expect(container.querySelector("a")).toBeNull();
  expect(container.textContent).not.toContain("alert(1)");
});

it("renders typo scale steps and images", () => {
  const { container } = render(
    <RichContent
      value={[
        { type: "h2", children: [{ text: "Titel" }] },
        { type: "p", typo: "body-s", children: [{ text: "Klein" }] },
        { type: "img", url: "https://cdn.example.test/a.jpg", alt: "Lkw", children: [{ text: "" }] },
      ]}
    />,
  );

  expect(screen.getByRole("heading", { level: 2, name: "Titel" })).toBeInTheDocument();
  expect(screen.getByText("Klein")).toHaveAttribute("data-typo", "body-s");
  expect(screen.getByRole("img", { name: "Lkw" })).toHaveAttribute("src", "https://cdn.example.test/a.jpg");
  expect(container.querySelector("img")?.closest("figure")).not.toBeNull();
});
