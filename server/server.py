import asyncio
import uuid
from pathlib import Path
from tempfile import TemporaryDirectory

import build123d
import uvicorn
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

if __package__:
    from .export import export_model, export_plane
else:
    from export import export_model, export_plane


IDLE_TIMEOUT = 120


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:1420", "http://127.0.0.1:1420"],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)
sessions: dict[str, tuple[dict, asyncio.TimerHandle]] = {}


def save_session(session_id: str, proxies: dict):
    close_session(session_id)
    timer = asyncio.get_running_loop().call_later(IDLE_TIMEOUT, close_session, session_id)
    sessions[session_id] = (proxies, timer)


def get_proxies(session_id: str) -> dict:
    entry = sessions.get(session_id)
    if entry is None or entry[1].when() <= asyncio.get_running_loop().time():
        close_session(session_id)
        raise HTTPException(404, "session not found or expired")
    proxies, _ = entry
    save_session(session_id, proxies)
    return proxies


@app.post("/sessions", status_code=201)
async def create_session():
    session_id = uuid.uuid4().hex
    save_session(session_id, {})
    return {"sessionId": session_id}


@app.post("/sessions/{session_id}/heartbeat", status_code=204)
async def heartbeat(session_id: str):
    get_proxies(session_id)


def close_session(session_id: str):
    entry = sessions.pop(session_id, None)
    if entry is not None:
        entry[1].cancel()


@app.delete("/sessions/{session_id}", status_code=204)
async def delete_session(session_id: str):
    close_session(session_id)


class Snippet(BaseModel):
    snippet: str
    deps: list[dict]
    bindings: list[dict]


@app.post("/sessions/{session_id}/runSnippet")
async def run_snippet(session_id: str, request: Snippet):
    proxies = get_proxies(session_id)
    try:
        namespace = {
            "extrude": build123d.extrude,
            "Box": build123d.Box,
            "fillet": build123d.fillet,
        }
        for dep in request.deps:
            namespace[f"_objects__{dep['id']}"] = proxies[dep["proxyKey"]]

        exec(request.snippet, namespace)  # huge security vuln

        objects = {
            binding["id"]: namespace[f"_objects__{binding['id']}"]
            for binding in request.bindings
        }
        binds = {binding_id: uuid.uuid4().hex for binding_id in objects}
        proxies.update({binds[binding_id]: value for binding_id, value in objects.items()})
        return {"type": "snippetRun", "binds": binds}
    except (Exception, SystemExit) as error:
        raise HTTPException(400, str(error) or type(error).__name__) from error
    finally:
        save_session(session_id, proxies)


@app.get("/sessions/{session_id}/models/{proxy_key}")
async def export(session_id: str, proxy_key: str):
    proxies = get_proxies(session_id)
    try:
        model = proxies[proxy_key]
    except KeyError as error:
        raise HTTPException(404, "Proxy not found") from error

    try:
        if isinstance(model, build123d.Plane):
            return export_plane(model)
        with TemporaryDirectory() as directory:
            path = Path(directory) / "model.glb"
            export_model(model, str(path))
            return Response(path.read_bytes(), media_type="model/gltf-binary")
    finally:
        save_session(session_id, proxies)


@app.delete("/sessions/{session_id}/proxies/{proxy_key}", status_code=204)
async def destroy_proxy(session_id: str, proxy_key: str):
    proxies = get_proxies(session_id)
    try:
        del proxies[proxy_key]
    except KeyError as error:
        raise HTTPException(404, "Proxy not found") from error


if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8765, timeout_keep_alive=120)
