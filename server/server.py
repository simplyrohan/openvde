import asyncio
import json
import pathlib
import uuid

import build123d
from export import export_model
from websockets.asyncio.server import ServerConnection, serve

proxyRegistry = {}


async def connection(websocket: ServerConnection):
    proxyRegistry[websocket.id] = {}
    try:
        async for message in websocket:
            data = json.loads(message)

            if data["type"] == "runSnippet":
                print("Running snippet", data["snippet"])

                globs = {
                    "extrude": build123d.extrude,
                    "Box": build123d.Box,
                    "fillet": build123d.fillet,
                }

                for dep in data["deps"]:
                    globs[f"_objects__{dep['id']}"] = proxyRegistry[websocket.id][
                        dep["proxyKey"]
                    ]
                try:
                    exec(data["snippet"], globs) # todo: this is a huge security vuln, use sandboxing
                except Exception as e:
                    print("error", e)
                    await websocket.send(json.dumps({"type": "error", "error": str(e)}))
                    continue

                binds = {}
                for binding in data["bindings"]:
                    value = globs[f"_objects__{binding['id']}"]

                    key = uuid.uuid4().hex
                    proxyRegistry[websocket.id][key] = value
                    binds[binding["id"]] = key

                await websocket.send(json.dumps({"type": "snippetRun", "binds": binds}))

            elif data["type"] == "exportModel":
                print("got", data)
                print(f"Exporting model: {data['model']}")
                model = proxyRegistry[websocket.id][data["model"]]
                path = pathlib.Path(f"/tmp/part_{data['model']}.glb")
                export_model(model, str(path))
                file = path.read_bytes()
                await websocket.send(file)
                # await websocket.send(json.dumps({"model": file, "type": "exportModel"}))
            elif data["type"] == "destroyProxy":
                print(f"Destroying proxy: {data['proxy']}")
                del proxyRegistry[websocket.id][data["proxy"]]
                await websocket.send(json.dumps({"type": "proxyDestroyed"}))
            else:
                raise ValueError(f"Unknown message type: {data['type']}")
    finally:
        del proxyRegistry[websocket.id]


async def main():
    async with serve(connection, "localhost", 8765):
        print("WebSocket server running on ws://localhost:8765")
        await asyncio.get_running_loop().create_future()


if __name__ == "__main__":
    asyncio.run(main())
