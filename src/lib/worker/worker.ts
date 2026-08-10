import {
  loadPyodide,
  version as pyodideVersion,
  type PyodideAPI,
} from "pyodide";

import bootstrap from "./bootstrap.py?raw";
import type { build123dModule } from "./build123d";
import { vala } from "svelte-highlight/languages";

let pyodide: PyodideAPI;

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

self.addEventListener("message", async (event) => {
  let { script }: {script: string} = event.data;


  let partName = script.split("\n").filter((value) => value).at(-1);
  console.log(`extracting ${partName}`);

  console.time("ran script in");
  let part = await pyodide.runPythonAsync(script);
  console.timeEnd("ran script in");

  console.time("exported model in");

  await pyodide.runPythonAsync(`
import build123d
import trimesh

scene = trimesh.Scene()
faces = ${partName}.part.faces()

for i, face in enumerate(faces):
    verts, tris = face.tessellate(1e-1, 0.5)


    mesh = trimesh.Trimesh(
      vertices=[[(val.X), (val.Y), (val.Z)] for val in verts],
      faces=tris,
      process=False,
    );

    name = f"face_{i}";
    scene.add_geometry(mesh, node_name=name, geom_name=name);

scene.export("part.glb");
`)

  // let build123d = pyodide.pyimport("build123d") as build123dModule;
  // let trimesh = pyodide.pyimport("trimesh");
  // // build123d.export_gltf.callKwargs(part.part, "part.glb", {
  // //   binary: true,
  // //   linear_deflection: 1e-1,
  // //   angular_deflection: 0.5,
  // // });


  // let scene = trimesh.Scene();
  // let faces = part.part.faces();

  // for (let [ind, face] of faces.entries()) {
  //   let [vertices, triangles]: [
  //     vertices: { X: number; Y: number; Z: number }[],
  //     triangles: any[],
  //   ] = face.tessellate(1e-1, 0.5);

  //   if (!triangles) continue;

  //   let val = vertices[0];
  //   console.log(val.X, val.Y, val.Z);

  //   let mesh = trimesh.Trimesh({
  //     vertices: pyodide.toPy(
  //       vertices.map((val) => [Number(val.X), Number(val.Y), Number(val.Z)]),
  //     ),
  //     faces: pyodide.toPy(triangles),
  //     process: false,
  //   });

  //   let name = `face_${ind}`;
  //   scene.add_geometry(mesh, { node_name: name, geom_name: name });
  // }

  // scene.export("part.glb");

  console.timeEnd("exported model in");

  let file = pyodide.FS.readFile("part.glb");

  postMessage({
    status: "done",
    response: file,
  });
});
