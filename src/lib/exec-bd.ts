// if (import.meta.env.VITE_WEB) {
//   var { runScript } = await import("./pyodide");
// }
import type { PyFeatureResult, MeshData, PyModel } from "./mesh.types";
import * as py from "./pyodide";

export async function runScript(script: string) {
  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    return await py.runScript(script);
  } else {
    throw "Unsupported env";
  }
}

export async function exportModel(model: string) {
  console.log("exporting model...");

  if (import.meta.env.VITE_WEB) {
    return await py.exportModel(model);
  } else {
    throw "Unsupported env";
  }
}

export async function destroyProxy(proxy: string) {
  console.log("destroying proxy...");

  if (import.meta.env.VITE_WEB) {
    return await py.destroyProxy(proxy);
  } else {
    throw "Unsupported env";
  }
}
