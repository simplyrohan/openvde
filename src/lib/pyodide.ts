import {
  loadPyodide,
  version as pyodideVersion,
  type PyodideAPI,
} from "pyodide";

let pyodide: PyodideAPI;

let loading = false;
let loaded = false;
export async function initPyodide() {
  if (loaded) return;
  if (loading) return;

  loading = true;
  console.log("loading pyodide...");
  pyodide = await loadPyodide({
    indexURL: `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`,
  });

  console.log("bootstrapping ocp.wasm...");
  await pyodide.loadPackage("micropip");

  let bootstrap_res = await fetch(
    "https://cdn.jsdelivr.net/gh/yeicor/OCP.wasm/build123d/bootstrap.py",
  ); // https://github.com/yeicor/OCP.wasm/blob/master/build123d/bootstrap.py
  let bootstrap_script = await bootstrap_res.text();

  pyodide.FS.writeFile("bootstrap.py", bootstrap_script);
  await pyodide.runPythonAsync(
    `import bootstrap
await bootstrap.bootstrap(build123d_ref="stable", debug=False, constraints=None, mocked_hook=None)`,
  );
  console.log("done!");
  loading = false;
  loaded = true;
}

export async function getPyodide() {
  if (!import.meta.env.VITE_WEB)
    throw "Cannot import pyodide when not in web env";

  return pyodide;
}
