/// <reference types="emscripten" />

import * as Comlink from 'comlink';
import {
  loadPyodide,
  version as pyodideVersion,
  type PyodideAPI,
} from 'pyodide';

import bootstrap from './bootstrap.py?raw';
import exportScript from './export.py?raw';
import type { PyProxy } from 'pyodide/ffi';
import type { PyFeatureResult, MeshData } from '$lib/mesh.types';
import type { PyProxyKey } from '$lib/codegen/python.types';
import type { Binding } from '$lib/codegen/codegen.svelte';

let pyodide: EmscriptenModule & PyodideAPI;

// PyProxy registry
// There is no good way to share PyProxy objects across threads (Comlink needs a proxy which makes everything weird)
const proxyRegistry = new Map<string, PyProxy>();

async function initPyodide() {
  console.log('loading pyodide...');
  console.time('loaded pyodide in');
  pyodide = (await loadPyodide({
    indexURL: `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`,
  })) as PyodideAPI & EmscriptenModule;
  console.log('loaded');

  console.log('checking indexeddb');
  const sitePackages = pyodide.runPython(`
import site
site.getsitepackages()[0]
  `) as string;

  pyodide.FS.mount(pyodide.FS.filesystems.IDBFS, {}, sitePackages);

  await new Promise<void>((resolve, reject) => {
    pyodide.FS.syncfs(true, (err: Error) => (err ? reject(err) : resolve()));
  });

  const marker = `${sitePackages}/.install_complete`;
  let alreadyInstalled = false;
  try {
    pyodide.FS.stat(marker);
    alreadyInstalled = true;
  } catch (_e) {
    console.log('already installed');
  }

  if (!alreadyInstalled) {
    console.log('bootstrapping ocp.wasm...');
    await pyodide.loadPackage('micropip');

    await pyodide.runPythonAsync(bootstrap);

    pyodide.FS.writeFile(marker, 'ok');

    // Push changes back out to IndexedDB
    await new Promise<void>((resolve, reject) => {
      pyodide.FS.syncfs(false, (err: any) => (err ? reject(err) : resolve()));
    });
  } else {
    console.log('using site_packages from indexeddb');
  }

  console.timeEnd('loaded pyodide in');
  console.log('done!');
}

async function runScript(script: string): Promise<PyProxyKey<any>> {
  const partName = script
    .split('\n')
    .filter((value) => value)
    .at(-1);
  console.log(`extracting ${partName}`);

  console.time('ran script in');
  // TODO: destroy this
  const part = (await pyodide.runPythonAsync(script)) as PyFeatureResult;
  console.timeEnd('ran script in');

  const key = crypto.randomUUID(); // shouldn't need to by python safe i think...
  proxyRegistry.set(key, part);

  return key;
}

/**
 * Runs a snippet of code with injected globals - used for dynamic feature execution
 * @param snippet Code snippet to execute
 * @param deps Bindings to inject into global namespace
 * @param bindings Exports from namespace to save to registry
 */
async function runSnippet(
  snippet: string,
  deps: Binding<any>[],
  bindings: Binding<any>[],
) {
  const build123d = pyodide.pyimport('build123d') as Record<string, PyProxy>; // maybe don't import everytime
  const globs: Record<string, PyProxy> = {
    extrude: build123d.extrude,
    fillet: build123d.fillet,
    Box: build123d.Box,
  };

  for (const dep of deps) {
    // console.log(dep);
    console.log('injecting dep', dep.name);

    const pyprox = proxyRegistry.get(dep.proxyKey!);

    if (!pyprox) {
      console.warn('could not find proxy in registry, skipping');
      continue;
    }

    globs[`_objects__${dep.id}`] = pyprox;
  }

  const globsPy = pyodide.toPy(globs) as PyProxy & {
    get: (key: string) => PyProxy;
  };

  console.time('ran snippet in');
  await pyodide.runPythonAsync(snippet, { globals: globsPy });
  console.timeEnd('ran snippet in');

  const binds: Record<string, PyProxyKey<any>> = {}; // basically the exports of the feature
  for (const binding of bindings) {
    console.log('getting', binding.name);
    const value = globsPy.get(`_objects__${binding.id}`);
    console.log(value);

    const key = crypto.randomUUID();
    proxyRegistry.set(key, value);

    binds[binding.id] = key;
  }

  console.log('freeing globals');
  globsPy.destroy();

  return binds;
}

async function exportModel(modelKey: string) {
  console.time('exported model in');

  const model = proxyRegistry.get(modelKey);

  if (!model) throw new Error('Invalid model key');

  // console.log('worker', model);

  const trimesh = pyodide.pyimport('trimesh');

  // I could not tell you why I need this but pyodide passes JSProxies to Trimesh if I don't
  const [
    trimeshWrapCallbackFaces,
    trimeshWrapCallbackVerts,
    trimeshWrapGeom,
    trimeshWrapExport,
  ] = await pyodide.runPythonAsync(exportScript);

  const scene = trimesh.Scene();
  const faces = model.faces();
  const edges = model.edges();

  for (const [ind, face] of faces.entries()) {
    const [verts, tris] = face.tessellate(0.1, 0.1);

    if (!tris) continue;

    const vertsJs = verts.map((v: { X: any; Y: any; Z: any }) => [
      v.X,
      v.Y,
      v.Z,
    ]);
    const vertsPy = pyodide.toPy(vertsJs);

    console.log(typeof vertsPy);

    const mesh = trimeshWrapCallbackFaces.callKwargs({
      vertices: vertsPy,
      faces: tris,
    });

    const name = `face_${ind}`;
    // scene.add_geometry(mesh, { node_name: name, geom_name: name });
    trimeshWrapGeom(scene, mesh, name, name);
    vertsPy.destroy();
    mesh.destroy();
    verts.destroy();
    tris.destroy();
    face.destroy();
  }

  for (const [ind, edge] of edges.entries()) {
    const path = trimeshWrapCallbackVerts(edge);
    const name = `edge_${ind}`;

    trimeshWrapGeom(scene, path, name, name);
  }

  trimeshWrapExport(scene, 'part.glb');

  faces.destroy();
  scene.destroy();

  console.timeEnd('exported model in');

  const file = pyodide.FS.readFile('part.glb').buffer as MeshData;

  return file;
}

function destroyProxy(key: string) {
  const proxy = proxyRegistry.get(key);

  if (!proxy) throw new Error('Invalid proxy key');

  proxyRegistry.delete(key);

  proxy.destroy();
}

initPyodide()
  .then(() => {
    self.postMessage({
      status: 'ready',
    });
  })
  .catch(() => {});

const api = { runScript, exportModel, destroyProxy, runSnippet };

export type WorkerAPI = typeof api;

Comlink.expose(api);
