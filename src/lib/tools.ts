import { Box, PencilRuler } from "@lucide/svelte";
import type { Field, Tool, ToolGroup } from "./tools.types";
import { Face, type Primitive } from "./primitives.types";
import type { PyProxy } from "pyodide/ffi";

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
  get fields(): typeof Sketch.fields {
    return Sketch.fields;
  }

  generatesVariable = true;

  genCode(values: Value): string | void {}

  runDirect(): Primitive | PyProxy {
    return new Face();
  }

}

// const extrudeParams = z.object({
//   faces: z.instanceof(FaceSelector),
// });
// class Extrude extends Tool<typeof extrudeParams> {
//   static toolName = "Extrude";
//   static icon = Box;

//   static parameterSchema = extrudeParams;

//   callback() {
//     console.log("extruding");
//   }
// }

export let toolGroups: ToolGroup[] = [
  {
    name: "Sketch",
    tools: [Sketch],
  },
  // {
  //   name: "Features",
  //   tools: [Extrude],
  // },
];
