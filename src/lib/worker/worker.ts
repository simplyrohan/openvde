import * as Comlink from "comlink";
import {
  loadPyodide,
  version as pyodideVersion,
  type PyodideAPI,
} from "pyodide";

import bootstrap from "./bootstrap.py?raw";
import type { PyProxy } from "pyodide/ffi";
import type { PyFeatureResult, MeshData, PyModel } from "$lib/mesh.types";
import type { build123dModule } from "./build123d";
import type { PyProxyKey } from "$lib/codegen/python.types";

let pyodide: PyodideAPI;

// PyProxy registry
// There is no good way to share PyProxy objects across threads (Comlink needs a proxy which makes everything weird)
let proxyRegistry = new Map<string, PyProxy>();

async function initPyodide() {
  console.log("loading pyodide...");
  console.time("loaded pyodide in");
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

  console.timeEnd("loaded pyodide in");
  console.log("done!");
}

initPyodide().then(() => {
  self.postMessage({
    status: "ready",
  });
});

async function runScript(script: string): Promise<PyProxyKey<any>> {
  let partName = script
    .split("\n")
    .filter((value) => value)
    .at(-1);
  console.log(`extracting ${partName}`);

  console.time("ran script in");
  // TODO: destroy this
  let part = (await pyodide.runPythonAsync(script)) as PyFeatureResult;
  console.timeEnd("ran script in");

  let key = crypto.randomUUID();
  proxyRegistry.set(key, part);

  return key;
}

async function exportModel(modelKey: string) {
  console.time("exported model in");

  let model = proxyRegistry.get(modelKey);

  if (!model) throw "Invalid model key";

  console.log("worker", model);

  //   await pyodide.runPythonAsync(`
  // import build123d
  // import trimesh

  // scene = trimesh.Scene()
  // faces = ${partName}.part.faces()

  // for i, face in enumerate(faces):
  //     verts, tris = face.tessellate(1e-1, 0.5)

  //     mesh = trimesh.Trimesh(
  //       vertices=[[(val.X), (val.Y), (val.Z)] for val in verts],
  //       faces=tris,
  //       process=False,
  //     );

  //     name = f"face_{i}";
  //     scene.add_geometry(mesh, node_name=name, geom_name=name);

  // scene.export("part.glb");
  // `);

  let build123d = pyodide.pyimport("build123d") as build123dModule;
  let trimesh = pyodide.pyimport("trimesh");
  // build123d.export_gltf.callKwargs(model.part, "part.glb", {
  //   binary: true,
  //   linear_deflection: 1e-1,
  //   angular_deflection: 0.5,
  // });

  // I could not tell you why I need this but pyodide passes JSProxies to Trimesh if I don't
  let [trimeshWrapCallback, trimeshWrapGeom, trimeshWrapExport] =
    await pyodide.runPythonAsync(`
import trimesh

def trimeshWrapCallback(vertices, faces):
    return trimesh.Trimesh(
    vertices=vertices,
    faces=faces,
    process=False,
  );

def trimeshWrapGeom(scene, mesh, node_name, geom_name):
    scene.add_geometry(mesh, node_name=node_name, geom_name=geom_name)

def trimeshWrapExport(scene, name):
    scene.export(name)

(trimeshWrapCallback,trimeshWrapGeom,trimeshWrapExport)
`);

  let scene = trimesh.Scene();
  let faces = model.part.faces();

  for (let [ind, face] of faces.entries()) {
    let [verts, tris] = face.tessellate(1e-1, 0.5);

    if (!tris) continue;

    let vertsJs = verts.map((v) => [v.X, v.Y, v.Z]);
    let vertsPy = pyodide.toPy(vertsJs);

    console.log(typeof vertsPy);

    let mesh = trimeshWrapCallback.callKwargs({
      vertices: vertsPy,
      faces: tris,
    });

    let name = `face_${ind}`;
    // scene.add_geometry(mesh, { node_name: name, geom_name: name });
    trimeshWrapGeom(scene, mesh, name, name);
    vertsPy.destroy();
    mesh.destroy();
    verts.destroy();
    tris.destroy();
    face.destroy();
  }

  trimeshWrapExport(scene, "part.glb");

  faces.destroy();
  scene.destroy();

  console.timeEnd("exported model in");

  let file = pyodide.FS.readFile("part.glb").buffer as MeshData;

  return file;
}

function destroyProxy(key: string) {
  let proxy = proxyRegistry.get(key);

  if (!proxy) throw "Invalid proxy key";

  proxyRegistry.delete(key);

  proxy.destroy();
}

let api = { runScript, exportModel, destroyProxy };

export type WorkerAPI = typeof api;

Comlink.expose(api);
