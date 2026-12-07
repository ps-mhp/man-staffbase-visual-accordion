/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 */

import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ConfigShellProvider, type ConfigShellState } from "@man/config-ui";
import { AccordionValue } from "./accordion-value";
import { emptyValue } from "./editor-value";
import { AccordionEditor } from "./accordion-editor";

jest.mock("@shared/media/media-picker", () => {
  const React = jest.requireActual("react") as typeof import("react");
  return {
    MediaPicker: ({ onSelect }: { onSelect: (media: unknown) => void }) =>
      React.createElement("button", {
        type: "button",
        "aria-label": "Mock Video auswählen",
        onClick: () =>
          onSelect({
            id: "film",
            fileName: "film.mov",
            kind: "file",
            type: "video",
            url: "https://cdn.example.test/film.mp4",
          }),
      }),
  };
});

const shellState: ConfigShellState = {
  view: "editor",
  setView: () => undefined,
  preview: true,
  issuesVisible: false,
};

const twoItems = (): AccordionValue => ({
  allowMultiple: false,
  items: [
    { id: "one", title: "Eins", subtitle: "Erster", media: null, content: emptyValue() },
    { id: "two", title: "Zwei", subtitle: "", media: { type: "image", url: "https://cdn.example.test/b.jpg" }, content: emptyValue() },
  ],
});

function setup(initial: AccordionValue): { latest: () => AccordionValue } {
  const onChange = jest.fn<void, [AccordionValue]>();
  function Live(): React.ReactElement {
    const [value, setValue] = React.useState(initial);
    return (
      <ConfigShellProvider value={shellState}>
        <AccordionEditor
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      </ConfigShellProvider>
    );
  }
  render(<Live />);
  return { latest: () => onChange.mock.calls[onChange.mock.calls.length - 1]![0] };
}

it("lists the entries in the shared sidebar and edits the selected one", () => {
  const { latest } = setup(twoItems());

  const list = screen.getByRole("grid", { name: "Einträge" });
  expect(within(list).getAllByRole("row").map((row) => row.textContent)).toEqual([
    expect.stringContaining("Eins"),
    expect.stringContaining("Zwei"),
  ]);
  expect(screen.getByRole("heading", { name: "Eintrag 1 von 2" })).toBeInTheDocument();

  fireEvent.click(within(list).getByText("Zwei"));
  expect(screen.getByRole("heading", { name: "Eintrag 2 von 2" })).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Titel"), { target: { value: "Neu" } });
  expect(latest().items[1]).toEqual(expect.objectContaining({ id: "two", title: "Neu" }));
  expect(screen.getByRole("toolbar", { name: "Format" })).toBeInTheDocument();
});

it("adds entries from the sidebar", () => {
  const { latest } = setup({ allowMultiple: false, items: [] });

  fireEvent.click(screen.getByRole("button", { name: "Neuer Eintrag" }));

  expect(latest().items).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Eintrag 1 von 1" })).toBeInTheDocument();
});

it("switches multi-open in the inspector", () => {
  const { latest } = setup(twoItems());

  fireEvent.click(screen.getByRole("switch", { name: /Mehrere Einträge gleichzeitig öffnen/ }));

  expect(latest().allowMultiple).toBe(true);
});

it("picks a video as visual from the media library", () => {
  const { latest } = setup(twoItems());

  fireEvent.click(screen.getByRole("button", { name: "Visual: Bild oder Video wählen" }));
  fireEvent.click(screen.getByRole("button", { name: "Mock Video auswählen" }));

  expect(latest().items[0]!.media).toEqual({ type: "video", url: "https://cdn.example.test/film.mp4" });
});
