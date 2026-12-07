/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AccordionValue } from "./accordion-value";
import { emptyValue } from "./editor-value";
import { AccordionEditor } from "./accordion-editor";

jest.mock("@shared/media/media-picker", () => {
  const React = jest.requireActual("react") as typeof import("react");
  return {
    MediaPicker: ({ onSelect }: { onSelect: (media: unknown) => void }) =>
      React.createElement(
        "div",
        null,
        React.createElement("button", {
          type: "button",
          "aria-label": "Mock video auswählen",
          onClick: () =>
            onSelect({
              id: "film",
              fileName: "film.mov",
              kind: "file",
              type: "video",
              url: "https://cdn.example.test/film.mp4",
              previewUrl: "https://cdn.example.test/film-poster.jpg",
            }),
        }),
        React.createElement("button", {
          type: "button",
          "aria-label": "Video ohne Poster auswählen",
          onClick: () =>
            onSelect({
              id: "pending",
              fileName: "pending.mov",
              kind: "file",
              type: "video",
              url: "https://cdn.example.test/pending.mp4",
            }),
        }),
      ),
  };
});

it("edits item fields, global multi-open behavior, and video media from the shared picker", () => {
  const value: AccordionValue = {
    allowMultiple: false,
    items: [{ id: "one", title: "Alt", subtitle: "Untertitel", media: null, content: emptyValue() }],
  };
  const onChange = jest.fn();
  render(<AccordionEditor value={value} onChange={onChange} />);

  fireEvent.change(screen.getByLabelText("Titel"), { target: { value: "Neu" } });
  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ items: [expect.objectContaining({ id: "one", title: "Neu" })] }),
  );

  fireEvent.click(screen.getByLabelText("Mehrere Einträge gleichzeitig öffnen"));
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ allowMultiple: true }));

  fireEvent.click(screen.getByRole("button", { name: "Video oder Bild auswählen" }));
  fireEvent.click(screen.getByRole("button", { name: "Mock video auswählen" }));
  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({
      items: [
        expect.objectContaining({
          media: {
            type: "video",
            url: "https://cdn.example.test/film.mp4",
            alt: "film.mov",
          },
        }),
      ],
    }),
  );

  expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
});

it("accepts videos without relying on a generated poster", () => {
  const value: AccordionValue = {
    allowMultiple: false,
    items: [{ id: "one", title: "Alt", subtitle: "", media: null, content: emptyValue() }],
  };
  const onChange = jest.fn();
  render(<AccordionEditor value={value} onChange={onChange} />);

  fireEvent.click(screen.getByRole("button", { name: "Video oder Bild auswählen" }));
  fireEvent.click(screen.getByRole("button", { name: "Video ohne Poster auswählen" }));

  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({
      items: [
        expect.objectContaining({
          media: { type: "video", url: "https://cdn.example.test/pending.mp4", alt: "pending.mov" },
        }),
      ],
    }),
  );
});
