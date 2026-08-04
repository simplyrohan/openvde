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
  console.log("loaded");

  console.log("checking indexeddb");
  const sitePackages = pyodide.runPython(`
import site
site.getsitepackages()[0]
  `);

  pyodide.FS.mount(pyodide.FS.filesystems.IDBFS, {}, sitePackages);

  await new Promise<void>((resolve, reject) => {
    pyodide.FS.syncfs(true, (err: any) => (err ? reject(err) : resolve()));
  });

  const marker = `${sitePackages}/.install_complete`;
  let alreadyInstalled = false;
  try {
    pyodide.FS.stat(marker);
    alreadyInstalled = true;
  } catch (e) {}

  if (!alreadyInstalled) {
    console.log("bootstrapping ocp.wasm...");
    await pyodide.loadPackage("micropip");

    await pyodide.runPythonAsync(bootstrap);

    pyodide.FS.writeFile(marker, "ok");

    // Push changes back out to IndexedDB
    await new Promise<void>((resolve, reject) => {
      pyodide.FS.syncfs(false, (err: any) => (err ? reject(err) : resolve()));
    });
  } else {
    console.log("using site_packages from indexeddb");
  }

  console.log("done!");
}

await initPyodide();
self.postMessage({
  status: "ready",
});

self.addEventListener("message", async (event) => {
  let { script } = event.data;

  let res = await pyodide.runPythonAsync(script);
  console.log("ran script");
  console.log(typeof res)
  postMessage({
    status: "done",
    response: JSON.parse(JSON.stringify(res)),
  });
});
