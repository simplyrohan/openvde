import type { PyProxyKey } from './codegen/python.types';
import type { ShallowBinding } from './primitives.svelte';
import * as py from './pyodide';
import type { PlaneData, PrimitiveData } from './mesh.types';

const server = 'http://localhost:8765';
export let sessionPath: string | undefined;
let setup: Promise<void> | undefined;

type SessionResponse = { sessionId: string };
type SnippetResponse = {
  type: 'snippetRun';
  binds: Record<string, PyProxyKey<any>>;
};
type ErrorResponse = { detail?: unknown };

class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request(path: string, options?: RequestInit) {
  const response = await fetch(server + path, options);
  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ErrorResponse | null;
    const message =
      typeof body?.detail === 'string'
        ? body.detail
        : `request failed ${response.status})`;
    throw new RequestError(response.status, message);
  }
  return response;
}

async function init() {
  try {
    const response = await request('/sessions', {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
    });
    const { sessionId } = (await response.json()) as SessionResponse;
    if (typeof sessionId !== 'string' || !sessionId) {
      throw new Error('server returned an invalid session ID');
    }
    sessionPath = `/sessions/${encodeURIComponent(sessionId)}`;
  } catch (error) {
    console.warn('couldnt connect to server, falling back to pyodide', error);
    await py.initPyodide();
    return;
  }

  const path = sessionPath;
  async function heartbeat() {
    try {
      await request(`${path}/heartbeat`, {
        method: 'POST',
        signal: AbortSignal.timeout(10000),
      });
    } catch (error) {
      console.warn('heartbeat failed', error);
      if (error instanceof RequestError && error.status === 404) return;
    }
    scheduleHeartbeat();
  }

  function scheduleHeartbeat() {
    setTimeout(() => {
      void heartbeat();
    }, 30000);
  }

  scheduleHeartbeat();
}

/** helper to wait until setup is done and trigger it if not started */
export function setupEnv(): Promise<void> {
  if (!setup) {
    setup = init().catch((error) => {
      setup = undefined;
      throw error;
    });
  }

  return setup;
}

export async function runSnippet(
  snippet: string,
  deps: ShallowBinding<any>[],
  bindings: ShallowBinding<any>[],
): Promise<Record<string, PyProxyKey<any>>> {
  await setupEnv();
  if (!sessionPath) return py.runSnippet(snippet, deps, bindings);

  const response = await request(`${sessionPath}/runSnippet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ snippet, deps, bindings }),
  });
  const { binds } = (await response.json()) as SnippetResponse;
  return binds;
}

export async function exportModel(model: string): Promise<PrimitiveData> {
  await setupEnv();
  if (!sessionPath) return py.exportModel(model);

  const response = await request(
    `${sessionPath}/models/${encodeURIComponent(model)}`,
  );
  if (response.headers.get('Content-Type')?.includes('application/json')) {
    return (await response.json()) as PlaneData;
  }
  return response.arrayBuffer();
}

export async function destroyProxy(proxy: string) {
  await setupEnv();
  if (!sessionPath) return py.destroyProxy(proxy);

  await request(`${sessionPath}/proxies/${encodeURIComponent(proxy)}`, {
    method: 'DELETE',
  });
}
