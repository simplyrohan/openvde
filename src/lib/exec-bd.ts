import type { PyodideAPI } from "pyodide";

if (import.meta.env.VITE_WEB) {
  var getPyodide = (await import("./pyodide")).getPyodide;
}

export async function execBD(script: string) {
  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    let pyodide = await getPyodide();
    console.log("done!");
    return await pyodide.runPythonAsync(script);
  } else {
    throw "Unsupported env";
  }
}
