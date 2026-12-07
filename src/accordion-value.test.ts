/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { encodePayload } from "@shared/payload";
import { parseAccordionValue, serializeAccordionValue } from "./accordion-value";

describe("parseAccordionValue", () => {
  it("defaults to a closed, single-open accordion for missing or corrupt values", () => {
    expect(parseAccordionValue(undefined)).toEqual({ allowMultiple: false, items: [] });
    expect(parseAccordionValue("b64:not base64!")).toEqual({ allowMultiple: false, items: [] });
  });

  it("keeps safe text and media but removes unsafe URLs and unknown editor nodes", () => {
    const raw = encodePayload(
      JSON.stringify({
        allowMultiple: true,
        items: [
          {
            id: "feature-1",
            title: "<img src=x onerror=alert(1)>",
            subtitle: "Modell 2027",
            media: {
              type: "video",
              url: "javascript:alert(1)",
              poster: "data:text/html,<script>alert(1)</script>",
            },
            content: [
              { type: "p", children: [{ text: "Sicherer Text", onclick: "alert(1)" }] },
              { type: "script", children: [{ text: "alert(1)" }] },
            ],
          },
        ],
      }),
    );

    expect(parseAccordionValue(raw)).toEqual({
      allowMultiple: true,
      items: [
        {
          id: "feature-1",
          title: "<img src=x onerror=alert(1)>",
          subtitle: "Modell 2027",
          media: null,
          content: [{ type: "p", children: [{ text: "Sicherer Text" }] }],
        },
      ],
    });
  });

  it("round-trips an encoded accordion configuration", () => {
    const value = {
      allowMultiple: true,
      items: [
        {
          id: "range",
          title: "Große Reichweite",
          subtitle: "Elektrisch",
          media: {
            type: "video" as const,
            url: "https://cdn.example.test/video.mp4",
            poster: "https://cdn.example.test/poster.jpg",
          },
          content: [{ type: "p" as const, children: [{ text: "Lädt schnell." }] }],
        },
      ],
    };

    const encoded = serializeAccordionValue(value);

    expect(encoded).toMatch(/^b64:/);
    expect(parseAccordionValue(encoded)).toEqual(value);
  });

  it("reads attribute entities decoded more than once by host HTML processing", () => {
    const value = {
      allowMultiple: true,
      items: [{ id: "one", title: "Über", subtitle: "", media: null, content: [{ type: "p", children: [{ text: "Text" }] }] }],
    };
    const encoded = serializeAccordionValue(value).replace(/=/g, "&amp;#x3D;");

    expect(parseAccordionValue(encoded)).toEqual(value);
  });
});
