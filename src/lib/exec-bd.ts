import type { PyProxyKey } from './codegen/python.types';
import type { ShallowBinding } from './primitives.svelte';
import * as py from './pyodide';

let MODE: 'web' | 'cloud' = 'cloud';

let ws: WebSocket;

export async function setupEnv() {
  if (MODE === 'web') {
    await py.initPyodide();
  } else if (MODE === 'cloud') {
    return await new Promise<void>((resolve) => {
      ws = new WebSocket('ws://localhost:8765');
      ws.addEventListener('open', () => {
        console.log('WebSocket connected!');
        resolve();
      });
      ws.addEventListener('error', (e) => {
        console.error('WebSocket error:', e);
        console.log('falling back to web mode');
        MODE = 'web';
        ws.close();
        setupEnv().then(resolve);
      });
    });
  }
}

export async function runSnippet(
  snippet: string,
  deps: ShallowBinding<any>[],
  bindings: ShallowBinding<any>[],
) {
  if (MODE === 'web') {
    return await py.runSnippet(snippet, deps, bindings);
  } else {
    return await new Promise<Record<string, PyProxyKey<any>>>(
      (resolve, error) => {
        ws.send(
          JSON.stringify({ type: 'runSnippet', snippet, deps, bindings }),
        );
        const onMessage: (event: MessageEvent) => void = (event) => {
          ws.removeEventListener('message', onMessage);

          // todo: trpc for message types

          console.log(event.data);
          const data = JSON.parse(event.data);
          if (data.type === 'snippetRun') {
            console.log('snippetRun', data.binds);
            resolve(data.binds);
          } else if (data.type === 'error') {
            error(data.error);
          } else {
            console.error('Unexpected message type', data.type);
          }
        };
        ws.addEventListener('message', onMessage);
      },
    );
  }
}

export async function exportModel(model: string) {
  if (MODE === 'web') {
    return await py.exportModel(model);
  } else {
    return await new Promise<ArrayBuffer>((resolve) => {
      ws.send(JSON.stringify({ type: 'exportModel', model: model }));
      const onMessage: (event: MessageEvent) => void = (event) => {
        ws.removeEventListener('message', onMessage);
        const data = event.data.arrayBuffer();
        resolve(data);
      };
      ws.addEventListener('message', onMessage);
    });
  }
}

export async function destroyProxy(proxy: string) {
  if (MODE === 'web') {
    return await py.destroyProxy(proxy);
  } else {
    return new Promise<void>((resolve) => {
      ws.send(JSON.stringify({ type: 'destroyProxy', proxy }));
      const onMessage: (event: MessageEvent) => void = (event) => {
        const data = JSON.parse(event.data);
        ws.removeEventListener('message', onMessage);
        if (data.type === 'proxyDestroyed') {
          resolve();
        } else {
          console.error('Unexpected message type', data.type);
        }
      };
      ws.addEventListener('message', onMessage);
    });
  }
}
