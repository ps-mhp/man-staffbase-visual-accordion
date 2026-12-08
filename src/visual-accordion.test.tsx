/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccordionValue } from "./accordion-value";
import { VisualAccordion } from "./visual-accordion";

const makeConfig = (allowMultiple: boolean): AccordionValue => ({
  allowMultiple,
  items: [
    { id: "first", title: "Effizienz", subtitle: "Modell 2027", media: null, content: [{ type: "p", children: [{ text: "Sparsam unterwegs." }] }] },
    { id: "second", title: "Verfügbarkeit", subtitle: "Service", media: null, content: [{ type: "p", children: [{ text: "Schnell einsatzbereit." }] }] },
  ],
});

describe("VisualAccordion", () => {
  it("starts closed, exposes its panels to assistive technology, and supports keyboard toggling", async () => {
    const user = userEvent.setup();
    render(<VisualAccordion config={makeConfig(false)} />);

    const first = screen.getByRole("button", { name: /Effizienz/ });
    const second = screen.getByRole("button", { name: /Verfügbarkeit/ });
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "false");
    expect(first).toHaveAttribute("aria-controls");
    expect(document.getElementById(first.getAttribute("aria-controls")!)).toHaveAttribute("aria-labelledby", first.id);

    first.focus();
    await user.keyboard("{Enter}");
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Sparsam unterwegs.")).toBeVisible();
    await user.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
  });

  it("can keep multiple items open when configured", async () => {
    const user = userEvent.setup();
    render(<VisualAccordion config={makeConfig(true)} />);

    await user.click(screen.getByRole("button", { name: /Effizienz/ }));
    await user.click(screen.getByRole("button", { name: /Verfügbarkeit/ }));

    expect(screen.getByRole("button", { name: /Effizienz/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /Verfügbarkeit/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("keeps the most recently opened item when switching to single-open mode", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<VisualAccordion config={makeConfig(true)} />);
    await user.click(screen.getByRole("button", { name: /Effizienz/ }));
    await user.click(screen.getByRole("button", { name: /Verfügbarkeit/ }));

    rerender(<VisualAccordion config={makeConfig(false)} />);

    expect(screen.getByRole("button", { name: /Effizienz/ })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: /Verfügbarkeit/ })).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the video frame and keeps mouse-hover playback active over banner content", () => {
    const play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const pause = jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    const config = makeConfig(false);
    config.items[0].media = {
      type: "video",
      url: "https://cdn.example.test/video.mp4",
      poster: "https://cdn.example.test/poster.jpg",
    };
    render(<VisualAccordion config={config} />);

    const video = screen.getByTestId("visual-accordion-video") as HTMLVideoElement;
    const trigger = screen.getByRole("button", { name: /Effizienz/ });
    expect(video).not.toHaveAttribute("poster");
    expect(video).toHaveAttribute("preload", "auto");
    expect(video.muted).toBe(true);
    expect(video.autoplay).toBe(false);
    expect(play).not.toHaveBeenCalled();

    fireEvent.pointerEnter(trigger, { pointerType: "touch" });
    expect(play).not.toHaveBeenCalled();
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    expect(play).toHaveBeenCalledTimes(1);

    try {
      const title = within(trigger).getByText("Effizienz");
      const toggle = trigger.querySelector(".visual-accordion__toggle")!;
      fireEvent.pointerLeave(video, { pointerType: "mouse", relatedTarget: title });
      fireEvent.pointerLeave(title, { pointerType: "mouse", relatedTarget: toggle });
      expect(pause).not.toHaveBeenCalled();

      fireEvent.pointerLeave(trigger, { pointerType: "mouse", relatedTarget: document.body });
      expect(pause).toHaveBeenCalledTimes(1);
    } finally {
      play.mockRestore();
      pause.mockRestore();
    }
  });

  it("does not play a video when reduced motion is enabled", () => {
    const play = jest.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: jest.fn().mockReturnValue({ matches: true }),
    });
    const config = makeConfig(false);
    config.items[0].media = { type: "video", url: "https://cdn.example.test/video.mp4" };
    try {
      render(<VisualAccordion config={config} />);
      fireEvent.pointerEnter(screen.getByRole("button", { name: /Effizienz/ }), { pointerType: "mouse" });
      expect(play).not.toHaveBeenCalled();
    } finally {
      play.mockRestore();
      if (originalMatchMedia === undefined) Reflect.deleteProperty(window, "matchMedia");
      else Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
    }
  });
  it("brings its own banner styles instead of relying on the host page", () => {
    const { container } = render(<VisualAccordion config={makeConfig(false)} />);
    const css = Array.from(container.querySelectorAll("style"), (style) => style.textContent ?? "").join("\n");

    expect(css).toMatch(/\.visual-accordion__trigger\s*\{/);
    expect(css).toMatch(/\.visual-accordion__media\s*\{[^}]*object-fit:\s*cover/);
  });

  it("keeps the MAN theme's global button and heading rules off the banner", async () => {
    const user = userEvent.setup();
    render(<VisualAccordion config={makeConfig(false)} />);
    const trigger = screen.getByRole("button", { name: /Effizienz/ });

    expect(trigger.tagName).not.toBe("BUTTON");
    expect(screen.getByRole("heading", { level: 2, name: /Effizienz/ }).tagName).not.toBe("H2");
    expect(trigger).toHaveAttribute("tabindex", "0");

    trigger.focus();
    await user.keyboard(" ");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
  it("animates the panel open and closed instead of toggling it instantly", async () => {
    const user = userEvent.setup();
    const { container } = render(<VisualAccordion config={makeConfig(false)} />);
    const trigger = screen.getByRole("button", { name: /Effizienz/ });
    const panel = document.getElementById(trigger.getAttribute("aria-controls")!)!;
    const css = Array.from(container.querySelectorAll("style"), (style) => style.textContent ?? "").join("\n");

    expect(panel).not.toHaveAttribute("hidden");
    expect(panel).toHaveAttribute("inert");
    expect(panel).toHaveAttribute("data-state", "closed");
    expect(css).toMatch(/\.visual-accordion__panel\s*\{[^}]*transition:[^;]*grid-template-rows/);

    await user.click(trigger);
    expect(panel).not.toHaveAttribute("inert");
    expect(panel).toHaveAttribute("data-state", "open");
  });

  it("draws the toggle square, following the MAN CI", () => {
    const { container } = render(<VisualAccordion config={makeConfig(false)} />);
    const css = Array.from(container.querySelectorAll("style"), (style) => style.textContent ?? "").join("\n");
    const toggleRules = css.match(/\.visual-accordion__toggle\s*\{[^}]*\}/g) ?? [];

    expect(toggleRules.join("\n")).toMatch(/border-radius:\s*0/);
    expect(css).not.toMatch(/border-radius:\s*50%/);
  });
});
