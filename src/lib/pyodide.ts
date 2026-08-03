let worker: Worker;

export function initPyodide() {
  return new Promise<void>((resolve) => {
    console.log("starting worker...");
    worker = new Worker(new URL("$lib/worker/worker.ts", import.meta.url), {
      type: "module",
    });
    worker.addEventListener("message", (event) => {
      if (event.data.status == "ready") resolve();
    });
  });
}

export function runScript(script) {
  worker.postMessage({
    script,
  });
}
