import {
  loadPyodide,
  version as pyodideVersion,
  type PyodideAPI,
} from "pyodide";

import bootstrap from "./bootstrap.py?raw";

let pyodide: PyodideAPI;

async function initPyodide() {
  console.log("loading pyodide...");
  pyodide = await loadPyodide({
    indexURL: `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`,
  });

  console.log("bootstrapping ocp.wasm...");
  await pyodide.loadPackage("micropip");

  await pyodide.runPythonAsync(bootstrap);
  console.log("done!");
}

await initPyodide();
self.postMessage({
  status: "ready",
});

self.addEventListener("message", async (event) => {
  let { script } = event.data;

  await pyodide.runPythonAsync(script);
  console.log("ran script");
});
