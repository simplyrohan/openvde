import { Box, PencilRuler, type LucideProps } from "@lucide/svelte";
import type { Field, Tool, ToolGroup } from "./tools.types";
import { type Face, type Primitive } from "./primitives.types";
import type { PyProxy } from "pyodide/ffi";
import type { Component } from "svelte";

class Sketch implements Tool<typeof Sketch.fields> {
  static readonly toolName = "Sketch";
  static readonly icon = PencilRuler;

  static readonly fields = [
    { key: "name", type: "text", label: "Name", default: "" },
    {
      key: "notify",
      type: "checkbox",
      label: "Enable notifications",
      default: false,
    },
    {
      key: "notifyOptions",
      type: "group",
      label: "Notification options",
      showIf: (v) => v.notify === true,
      fields: [
        { key: "email", type: "text", label: "Email", default: "" },
        {
          key: "frequency",
          type: "select",
          label: "Frequency",
          options: [
            { label: "Daily", value: "daily" },
            { label: "Weekly", value: "weekly" },
          ],
          default: "daily",
        },
      ],
    },
  ] as const satisfies readonly Field[];

  get toolName() {
    return Sketch.toolName;
  }
  get icon() {
    return Sketch.icon;
  }
  get fields() {
    return Sketch.fields;
  }
  generatesVariable = true;

  genCode(values: any): string | void {}

  runDirect(): Primitive | PyProxy {
    return new Face();
  }
}

class Extrude implements Tool<typeof Extrude.fields> {
  static readonly toolName = "Extrude";
  static readonly icon = Box;

  static readonly fields = [
    { key: "faces", type: "faces", label: "Faces" },
    { key: "length", label: "Length", type: "number", default: 10 },
  ] as const satisfies readonly Field[];

  get toolName() {
    return Sketch.toolName;
  }
  get icon() {
    return Sketch.icon;
  }
  get fields() {
    return Extrude.fields;
  }
  generatesVariable = true;

  genCode(values: any): string | void {}

  runDirect(): Primitive | PyProxy {
    return new Face();
  }
}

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
