import { Box, PencilRuler, type LucideProps } from "@lucide/svelte";
import {
  checkboxField,
  defineTool,
  facesField,
  groupField,
  numberField,
  selectField,
  textField,
  type ToolGroup,
} from "./tools.types";

import { type Face } from "./primitives.types";

const Sketch = defineTool({
  toolName: "Sketch",
  icon: PencilRuler,

  fields: [
    textField({ key: "name", label: "Name", default: "" }),
    checkboxField({
      key: "notify",
      label: "Enable notifications",
      default: false,
    }),
    groupField({
      key: "notifyOptions",
      label: "Notification options",
      showIf: (v) => v.notify === true,
      fields: [
        textField({ key: "email", label: "Email", default: "" }),
        selectField({
          key: "frequency",
          label: "Frequency",
          options: [
            { label: "Daily", value: "daily" },
            { label: "Weekly", value: "weekly" },
          ],
          default: "daily",
        }),
      ],
    }),
  ],

  generatesVariable: true,

  genCode: (values) => {},

  runDirect: (values) => {
    return new Face();
  },
});

// class Extrude implements Tool<typeof Extrude.fields> {
const Extrude = defineTool({
  toolName: "Extrude",
  icon: Box,

  fields: [
    facesField({ key: "faces", label: "Faces" }),
    numberField({ key: "length", label: "Length", default: 10 }),
  ],

  generatesVariable: true,

  genCode: (values) => {},

  runDirect: (values) => {
    return new Face();
  },
});

export let toolGroups: ToolGroup[] = [
  {
    name: "Sketch",
    tools: [Sketch],
  },
  {
    name: "Features",
    tools: [Extrude],
  },
];
