import type { PyodideAPI } from "pyodide";

if (import.meta.env.VITE_WEB) {
  var { runScript } = await import("./pyodide");
}

export async function execBD(script: string) {
  let part = script.split("\n").at(-1);
  console.log(`extracting ${part}`);

  let profiledScript = `
import time

__startTimeExecBD__ = time.time()
`;
  profiledScript += script;

  profiledScript += `

print(f"Generated model in {time.time() - __startTimeExecBD__}sec")

__startTimeExecBD__ = time.time()

from build123d import export_gltf
export_gltf(${part}.part, "part.glb", binary=True, linear_deflection=1e-1, angular_deflection=0.5)

print(f"Exported model in {time.time() - __startTimeExecBD__}sec")
`;

  console.log("running script...");

  if (import.meta.env.VITE_WEB) {
    return await runScript(profiledScript);
  } else {
    throw "Unsupported env";
  }
}
