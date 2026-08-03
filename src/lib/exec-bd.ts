import type { PyodideAPI } from "pyodide";

if (import.meta.env.VITE_WEB) {
  var { getPyodide, runScript } = (await import("./pyodide"));
}

export async function execBD(script: string) {
  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    return await runScript(script);
  } else {
    throw "Unsupported env";
  }
}
