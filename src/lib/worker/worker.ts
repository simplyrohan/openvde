/// <reference types="emscripten" />

import * as Comlink from 'comlink';
import { loadPyodide, version as pyodideVersion } from 'pyodide';

import bootstrap from './bootstrap.py?raw';
import exportScript from '../../../server/export.py?raw';
import exportPrimitive from './export.py?raw';
import type { PyProxy } from 'pyodide/ffi';
import type { PlaneData, PrimitiveData } from '$lib/mesh.types';
import type { PyProxyKey } from '$lib/codegen/python.types';
import type { ShallowBinding } from '$lib/primitives.svelte';
import type { Pyodide } from './pyodideModule';

let pyodide: Pyodide;

// PyProxy registry
// There is no good way to share PyProxy objects across threads (Comlink needs a proxy which makes everything weird)
const proxyRegistry = new Map<string, PyProxy>();

let exportModelPy:
  ((model: PyProxy, file: string) => string | undefined) | undefined =
  undefined;

async function initPyodide() {
  console.log('loading pyodide...');
  console.time('loaded pyodide in');
  pyodide = (await loadPyodide({
    indexURL: `https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/full/`,
  })) as Pyodide;
  // console.log('loaded');

  console.log('checking indexeddb');
  const sitePackages = pyodide.runPython(`
import site
site.getsitepackages()[0]
  `) as string;

  const fs = pyodide.FS;
  fs.mount(fs.filesystems.IDBFS, {}, sitePackages);

  await new Promise<void>((resolve, reject) => {
    pyodide.FS.syncfs(true, (err: Error) => (err ? reject(err) : resolve()));
  });

  const marker = `${sitePackages}/.install_complete`;
  const installed = fs.analyzePath(marker).exists;
  if (!installed || fs.readFile(marker, { encoding: 'utf8' }) !== bootstrap) {
    // Start with an empty mount so micropip can't reuse incompatible packages.
    fs.unmount(sitePackages);
    fs.mount(fs.filesystems.IDBFS, {}, sitePackages);
    console.log('bootstrapping ocp.wasm...');
    await pyodide.loadPackage('micropip');

    await pyodide.runPythonAsync(bootstrap);

    fs.writeFile(marker, bootstrap);

    // Push changes back out to IndexedDB
    await new Promise<void>((resolve, reject) => {
      pyodide.FS.syncfs(false, (err: string) =>
        err ? reject(new Error(err)) : resolve(),
      );
    });
  } else {
    console.log('using site_packages from indexeddb');
  }

  console.log('loading runtime helpers');
  exportModelPy = (await pyodide.runPythonAsync(
    exportScript + '\n' + exportPrimitive,
  )) as typeof exportModelPy;

  console.timeEnd('loaded pyodide in');
  console.log('done!');
}

/**
 * Runs a snippet of code with injected globals - used for dynamic feature execution
 * @param snippet Code snippet to execute
 * @param deps Bindings to inject into global namespace
 * @param bindings Exports from namespace to save to registry
 */
async function runSnippet(
  snippet: string,
  deps: ShallowBinding<any>[],
  bindings: ShallowBinding<any>[],
) {
  const build123d = pyodide.pyimport('build123d') as Record<string, PyProxy>; // maybe don't import everytime
  const globs: Record<string, PyProxy> = {
    extrude: build123d.extrude,
    fillet: build123d.fillet,
    Box: build123d.Box,
  };

  for (const dep of deps) {
    // console.log(dep);
    // console.log('injecting dep', dep.name);

    if (!dep.proxyKey) {
      console.warn('could not find proxy in registry (no proxykey), skipping');
      continue;
    }

    const pyprox = proxyRegistry.get(dep.proxyKey);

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
    // console.log('getting', binding.name);
    const value = globsPy.get(`_objects__${binding.id}`);
    // console.log(value);

    const key = crypto.randomUUID();
    proxyRegistry.set(key, value);

    binds[binding.id] = key;
  }

  console.log('freeing globals');
  globsPy.destroy();

  return binds;
}

function exportModel(modelKey: string): PrimitiveData {
  console.time('exported model in');

  const model = proxyRegistry.get(modelKey);

  if (!model) throw new Error('Invalid model key');

  if (!exportModelPy) throw new Error('exporting before loading');

  const plane = exportModelPy(model, 'part.glb');

  console.timeEnd('exported model in');

  if (plane) return JSON.parse(plane) as PlaneData;
  return pyodide.FS.readFile('part.glb').buffer as ArrayBuffer;
}

function destroyProxy(key: string) {
  const proxy = proxyRegistry.get(key);

  if (!proxy) throw new Error('Invalid proxy key');

  console.log('destroying pyproxy');
  proxyRegistry.delete(key);

  proxy.destroy();
}

const api = { initPyodide, exportModel, destroyProxy, runSnippet };

export type WorkerAPI = typeof api;

Comlink.expose(api);
