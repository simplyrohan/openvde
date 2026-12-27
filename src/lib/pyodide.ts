import * as Comlink from 'comlink';
import type { WorkerAPI } from './worker/worker';

export let exportModel: Comlink.Remote<WorkerAPI>['exportModel'];
export let destroyProxy: Comlink.Remote<WorkerAPI>['destroyProxy'];
export let runSnippet: Comlink.Remote<WorkerAPI>['runSnippet'];

export async function initPyodide() {
  const worker = new Worker(new URL('$lib/worker/worker.ts', import.meta.url), {
    type: 'module',
  });
  const api = Comlink.wrap<WorkerAPI>(worker);
  try {
    await api.initPyodide();
  } catch (error) {
    worker.terminate();
    throw error;
  }
  ({ exportModel, destroyProxy, runSnippet } = api);
  window.addEventListener('beforeunload', () => worker.terminate());
}
