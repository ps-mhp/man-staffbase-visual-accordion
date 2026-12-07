/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 */

import React, { ReactElement } from "react";
import { InspectorPanel } from "@man/config-ui/inspector/inspector-panel";
import { SwitchRow } from "@man/config-ui/form/switch-row";
import { AccordionValue } from "../accordion-value";

export interface AccordionInspectorProps {
  value: AccordionValue;
  onChange: (value: AccordionValue) => void;
}

export function AccordionInspector({ value, onChange }: AccordionInspectorProps): ReactElement {
  return (
    <InspectorPanel title="Accordion">
      <div className="flex flex-col gap-5">
        <SwitchRow
          label="Mehrere Einträge gleichzeitig öffnen"
          hint="Aus: Öffnen eines Eintrags schließt den bisher offenen."
          checked={value.allowMultiple}
          onCheckedChange={(allowMultiple) => onChange({ ...value, allowMultiple })}
          data-testid="visual-accordion-allow-multiple"
        />
        <p className="text-[13px] text-muted-foreground">Die Einträge bearbeiten Sie links, Banner und Inhalt in der Mitte.</p>
      </div>
    </InspectorPanel>
  );
}
