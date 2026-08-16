import type { MeshData } from "./mesh.types";

let worker: Worker;

export function initPyodide() {
  return new Promise<void>((resolve) => {
    console.log("starting worker...");
    worker = new Worker(new URL("$lib/worker/worker.ts", import.meta.url), {
      type: "module",
    });
    worker.addEventListener("message", (event) => {
      if (event.data.status == "ready") {
        window.addEventListener("beforeunload", () => {
          console.log("terminating worker");
          worker.terminate();
        });
        resolve();
      }
    });
  });
}

export function runScript(script: string) {
  worker.postMessage({
    script,
  });

  return new Promise<any>((resolve) => {
    worker.addEventListener(
      "message",
      (event) => {
        resolve(event.data.response as MeshData);
      },
      { once: true },
    );
  });
}
