/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import PlateEditor from "./plate-editor";
import { EditorValue, emptyValue } from "./editor-value";

it("offers the formatting toolbar and an accessible writing surface", () => {
  render(<PlateEditor value={emptyValue()} onChange={jest.fn()} />);

  expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Fett" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Aufzählung" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Link einfügen" })).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Text" })).toBeInTheDocument();
});

it("offers the MAN typo scale instead of free font sizes", () => {
  render(<PlateEditor value={emptyValue()} onChange={jest.fn()} />);

  const select = screen.getByRole("combobox", { name: "Schriftstil" });
  const scale = within(select).getByRole("group", { name: "MAN Typo-Skala" });
  expect(within(scale).getAllByRole("option").map((option) => option.textContent)).toEqual([
    "H2 28/1,3",
    "H3 24/1,3",
    "H4 20/1,3",
    "Body L 18/1,5",
    "Body M 16/1,5",
    "Body S 14/1,5",
    "Body XS 12/1,5",
  ]);
  expect(select).toHaveValue("body-m");
  expect(screen.queryByRole("combobox", { name: "Schriftgröße" })).not.toBeInTheDocument();
});

it("inserts a picked image into the text", async () => {
  const onChange = jest.fn<void, [EditorValue]>();
  let insert: ((image: { url: string; alt?: string }) => void) | undefined;
  render(
    <PlateEditor
      value={emptyValue()}
      onChange={onChange}
      onPickImage={(done) => {
        insert = done;
      }}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }));
  expect(insert).toBeDefined();
  await act(async () => insert?.({ url: "https://cdn.example.test/a.jpg", alt: "Lkw" }));

  const latest = onChange.mock.calls[onChange.mock.calls.length - 1]?.[0] ?? [];
  expect(latest).toContainEqual(expect.objectContaining({ type: "img", url: "https://cdn.example.test/a.jpg", alt: "Lkw" }));
  expect(screen.getByRole("img", { name: "Lkw" })).toBeInTheDocument();
});

it("lets the writing surface fill the editor without a framed sheet", () => {
  render(<PlateEditor value={emptyValue()} onChange={jest.fn()} />);

  const surface = screen.getByTestId("visual-accordion-editor-surface");
  expect(surface.className).not.toMatch(/bg-secondary|max-w-|mx-auto/);
  expect(surface.querySelector("[class*='max-w-']")).toBeNull();
});

it("applies typo scale steps to the current block", async () => {
  const onChange = jest.fn<void, [EditorValue]>();
  render(<PlateEditor value={[{ type: "p", children: [{ text: "Absatz" }] }]} onChange={onChange} />);
  const latest = (): EditorValue => onChange.mock.calls[onChange.mock.calls.length - 1]![0];
  fireEvent.mouseDown(screen.getByTestId("visual-accordion-editor-surface"));

  await act(async () => {
    fireEvent.change(screen.getByRole("combobox", { name: "Schriftstil" }), { target: { value: "body-s" } });
  });
  expect(latest()[0]).toEqual(expect.objectContaining({ type: "p", typo: "body-s" }));

  await act(async () => {
    fireEvent.change(screen.getByRole("combobox", { name: "Schriftstil" }), { target: { value: "h3" } });
  });
  expect(latest()[0]).toEqual(expect.objectContaining({ type: "h3" }));
  expect(latest()[0]).not.toHaveProperty("typo");
});

it("registers the MAN fonts on the document, since a shadow root ignores @font-face", () => {
  const faces = (): string =>
    Array.from(document.head.querySelectorAll("style"))
      .map((style) => style.textContent ?? "")
      .join("\n");

  render(<PlateEditor value={emptyValue()} onChange={() => undefined} />);
  render(<PlateEditor value={emptyValue()} onChange={() => undefined} />);

  expect(faces()).toMatch(/@font-face\s*\{[^}]*"Man Europe Condensed"/);
  expect(faces().match(/font-family:\s*"Man Europe";/g)).toHaveLength(2);
});
