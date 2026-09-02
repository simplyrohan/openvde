import * as Comlink from 'comlink';
import type { MeshData } from './mesh.types';
import type { WorkerAPI } from './worker/worker';
import type { PyProxy } from 'pyodide/ffi';

let worker: Worker;
export let exportModel: Comlink.Remote<WorkerAPI>['exportModel'];
export let destroyProxy: Comlink.Remote<WorkerAPI>['destroyProxy'];
export let runSnippet: Comlink.Remote<WorkerAPI>['runSnippet'];

export function initPyodide() {
  return new Promise<void>((resolve) => {
    console.log('starting worker...');
    worker = new Worker(new URL('$lib/worker/worker.ts', import.meta.url), {
      type: 'module',
    });

    window.addEventListener('beforeunload', () => {
      console.log('terminating worker');
      worker.terminate();
    });

    ({ exportModel, destroyProxy, runSnippet } =
      Comlink.wrap<WorkerAPI>(worker));

    worker.addEventListener('message', (event) => {
      if (event.data.status == 'ready') {
        resolve();
      }
    });
  });
}
