import importlib.metadata

import micropip

OCP_WHEEL = "cadquery-ocp-novtk-OCP.wasm"
OCP_MOCK_NAMES = ["cadquery-ocp", "cadquery-ocp-novtk"]

LIB3MF_WHEEL = "lib3mf-OCP.wasm"
LIB3MF_MOCK_NAMES = ["lib3mf", "py-lib3mf"]


async def bootstrap(version: str | None = None) -> None:
    print("Installing OCB wheel")
    await micropip.install(OCP_WHEEL)

    import OCP

    ocp_version = importlib.metadata.version(OCP_WHEEL)
    for mock_name in OCP_MOCK_NAMES:
        micropip.add_mock_package(mock_name, ocp_version)

    print("Installing lib3mf")
    await micropip.install(LIB3MF_WHEEL)
    import lib3mf

    lib3mf_version = importlib.metadata.version(LIB3MF_WHEEL)
    for mock_name in LIB3MF_MOCK_NAMES:
        modules = (
            {"py_lib3mf": "from lib3mf import *"} if mock_name == "py-lib3mf" else None
        )
        micropip.add_mock_package(mock_name, lib3mf_version, modules=modules)

    print("Installing build123d")
    spec = f"build123d=={version}" if version else "build123d"
    await micropip.install(spec)

    print("Installing trimesh")
    await micropip.install("trimesh")


await bootstrap()
