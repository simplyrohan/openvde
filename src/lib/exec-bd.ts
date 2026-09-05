// if (import.meta.env.VITE_WEB) {
//   var { runScript } = await import("./pyodide");
// }
import * as py from './pyodide';

export async function runScript(script: string) {
  if (import.meta.env.VITE_WEB) {
    return await py.runScript(script);
  } else {
    throw new Error('Unsupported env');
  }
}

export async function exportModel(model: string) {
  if (import.meta.env.VITE_WEB) {
    return await py.exportModel(model);
  } else {
    throw new Error('Unsupported env');
  }
}

export async function destroyProxy(proxy: string) {
  if (import.meta.env.VITE_WEB) {
    return await py.destroyProxy(proxy);
  } else {
    throw new Error('Unsupported env');
  }
}
