import importlib.metadata

import micropip

OCP_WHEEL = "cadquery-ocp-novtk-OCP.wasm"
OCP_MOCK_NAMES = ["cadquery-ocp", "cadquery-ocp-novtk"]
LIB3MF_MOCK_NAMES = ["lib3mf", "py-lib3mf"]
LIB3MF_MOCK_VERSION = "999.0"  # satisfies any '>=' constraint build123d declares
 


async def bootstrap(version: str | None = None) -> None:
    print("Installing OCB wheel")
    await micropip.install(OCP_WHEEL)

    import OCP

    print("Installing build123d")
    ocp_version = importlib.metadata.version(OCP_WHEEL)
    for mock_name in OCP_MOCK_NAMES:
        micropip.add_mock_package(mock_name, ocp_version)
        
    for mock_name in LIB3MF_MOCK_NAMES:
        micropip.add_mock_package(mock_name, LIB3MF_MOCK_VERSION)
 

    spec = f"build123d=={version}" if version else "build123d"
    await micropip.install(spec)


await bootstrap()
