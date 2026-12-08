/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement, useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useHotStyle } from "@shared/hot-style";
import { AccordionValue } from "./accordion-value";
import { RichContent } from "./rich-content";
import richContentCss from "./styles/rich-content.scss";
import accordionCss from "./styles/visual-accordion.scss";

export interface VisualAccordionProps {
  config: AccordionValue;
}

export function VisualAccordion({ config }: VisualAccordionProps): ReactElement {
  const id = `visual-accordion-${useId().replace(/:/g, "")}`;
  const [openItems, setOpenItems] = useState<Set<string>>(() => new Set());
  const contentCss = useHotStyle(richContentCss, "visual-accordion", "styles/rich-content.scss");
  const bannerCss = useHotStyle(accordionCss, "visual-accordion", "styles/visual-accordion.scss");

  useEffect(() => {
    setOpenItems((previous) => {
      const itemIds = new Set(config.items.map((item) => item.id));
      const next = new Set([...previous].filter((itemId) => itemIds.has(itemId)));
      if (!config.allowMultiple && next.size > 1) {
        const lastOpen = [...next][next.size - 1];
        return new Set([lastOpen]);
      }
      return next;
    });
  }, [config.allowMultiple, config.items]);

  const toggle = (itemId: string): void => {
    setOpenItems((previous) => {
      const next = new Set(config.allowMultiple ? previous : []);
      if (previous.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  return (
    <>
      <style>{`${bannerCss}\n${contentCss}`}</style>
      <div className="visual-accordion">
      {config.items.map((item) => {
        const triggerId = `${id}-trigger-${item.id}`;
        const panelId = `${id}-panel-${item.id}`;
        const isOpen = openItems.has(item.id);
        const media = item.media;

        const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          toggle(item.id);
        };

        const playOnHover = (event: React.PointerEvent<HTMLDivElement>): void => {
          if (event.pointerType !== "mouse") return;
          if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const video = event.currentTarget.querySelector("video");
          if (video === null) return;
          void video.play().catch((error: unknown) => {
            console.warn("Video konnte beim Hover nicht abgespielt werden.", error);
          });
        };
        const stopOnLeave = (event: React.PointerEvent<HTMLDivElement>): void => {
          const video = event.currentTarget.querySelector("video");
          if (video === null) return;
          video.pause();
          if (video.readyState > 0) video.currentTime = 0;
        };

        return (
          <section className="visual-accordion__item" key={item.id}>
            {/* Kein h2/button: das MAN-Theme setzt auf beide globale Regeln mit !important. */}
            <div className="visual-accordion__heading" role="heading" aria-level={2}>
              <div
                id={triggerId}
                role="button"
                tabIndex={0}
                className="visual-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                onKeyDown={onKeyDown}
                onPointerEnter={playOnHover}
                onPointerLeave={stopOnLeave}
                onPointerCancel={stopOnLeave}
              >
                {media?.type === "image" && (
                  <img className="visual-accordion__media" src={media.url} alt="" loading="lazy" decoding="async" />
                )}
                {media?.type === "video" && (
                  <video
                    className="visual-accordion__media"
                    data-testid="visual-accordion-video"
                    src={media.url}
                    muted
                    playsInline
                    loop
                    preload="auto"
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                )}
                <span className="visual-accordion__scrim" aria-hidden="true" />
                <span className="visual-accordion__copy">
                  <span className="visual-accordion__title">{item.title}</span>
                  {item.subtitle && <span className="visual-accordion__subtitle">{item.subtitle}</span>}
                </span>
                <span className="visual-accordion__toggle" aria-hidden="true">
                  <ChevronDown />
                </span>
              </div>
            </div>
            <div
              id={panelId}
              className="visual-accordion__panel"
              role="region"
              aria-labelledby={triggerId}
              inert={!isOpen}
              data-state={isOpen ? "open" : "closed"}
              data-testid={`visual-accordion-panel-${item.id}`}
            >
              <div className="visual-accordion__panel-clip">
                <div className="visual-accordion__panel-body">
                  <RichContent value={item.content} className="visual-accordion__content" />
                </div>
              </div>
            </div>
          </section>
        );
      })}
      </div>
    </>
  );
}
