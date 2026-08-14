import type { PyodideAPI } from "pyodide";

// if (import.meta.env.VITE_WEB) {
//   var { runScript } = await import("./pyodide");
// }
import { runScript } from "./pyodide";

export async function execBD(script: string) {
  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    return await runScript(script);
  } else {
    throw "Unsupported env";
  }
}
