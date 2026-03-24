"""Backend layer: OpenShellBackend + CompositeBackend factory.

Routes filesystem operations:
  /memory/  -> local disk (persistent across sandbox restarts)
  /skills/  -> local disk (persistent across sandbox restarts)
  (default) -> OpenShell sandbox (isolated code execution)
"""

from __future__ import annotations

import base64
import logging
import os
from pathlib import Path

from deepagents.backends import CompositeBackend, FilesystemBackend
from deepagents.backends.sandbox import (
    BaseSandbox,
    ExecuteResponse,
    FileDownloadResponse,
    FileUploadResponse,
)

logger = logging.getLogger(__name__)

SANDBOX_NAME_ENV = "OPENSHELL_SANDBOX_NAME"
DEFAULT_TIMEOUT = 60 * 30  # 30 minutes
SANDBOX_WORKDIR = "/sandbox"


class OpenShellBackend(BaseSandbox):
    """Sandbox backend that executes commands inside an OpenShell container via gRPC."""

    def __init__(self, session, *, timeout: int = DEFAULT_TIMEOUT):
        self._session = session
        self._timeout = timeout

    @property
    def id(self) -> str:
        return f"openshell-{getattr(self._session, 'name', 'sandbox')}"

    def execute(self, command: str, *, timeout: int | None = None) -> ExecuteResponse:
        effective_timeout = timeout or self._timeout

        # OpenShell gRPC rejects newlines in command arguments.
        # Pipe the script through stdin to bash instead.
        result = self._session.exec(
            ["bash"],
            stdin=command.encode("utf-8"),
            timeout_seconds=effective_timeout,
        )

        output_parts = []
        if result.stdout:
            output_parts.append(result.stdout)
        if result.stderr:
            output_parts.append(result.stderr)
        output = "\n".join(output_parts)

        return ExecuteResponse(
            output=output,
            exit_code=result.exit_code,
        )

    def upload_files(self, files: list[tuple[str, bytes]]) -> list[FileUploadResponse]:
        results = []
        for path, content in files:
            try:
                dir_path = str(Path(path).parent)
                self._session.exec(["mkdir", "-p", dir_path])
                self._session.exec(
                    ["bash", "-c", f"cat > {path}"],
                    stdin=content,
                )
                results.append(FileUploadResponse(path=path))
            except Exception as exc:
                results.append(FileUploadResponse(path=path, error=str(exc)))
        return results

    def download_files(self, paths: list[str]) -> list[FileDownloadResponse]:
        results = []
        for path in paths:
            try:
                result = self._session.exec(
                    ["base64", path],
                    timeout_seconds=60,
                )
                if result.exit_code == 0 and result.stdout:
                    content = base64.b64decode(result.stdout.strip())
                    results.append(FileDownloadResponse(path=path, content=content))
                else:
                    results.append(
                        FileDownloadResponse(
                            path=path,
                            content=None,
                            error="file_not_found",
                        )
                    )
            except Exception:
                results.append(
                    FileDownloadResponse(path=path, content=None, error="file_not_found")
                )
        return results


def create_backend(runtime):
    """Factory function called by create_deep_agent to build the composite backend.

    Connects to an existing named sandbox (OPENSHELL_SANDBOX_NAME env var)
    or creates an ephemeral one if no name is set.
    """
    from openshell import SandboxClient

    sandbox_name = os.getenv(SANDBOX_NAME_ENV)
    client = SandboxClient.from_active_cluster()

    if sandbox_name:
        logger.info("Attaching to existing sandbox: %s", sandbox_name)
        session = client.get_session(sandbox_name)
    else:
        logger.info("Creating ephemeral sandbox")
        ref = client.create()
        client.wait_ready(ref.name)
        session = client.get_session(ref.name)

    sandbox_backend = OpenShellBackend(session)

    backend_root = Path(__file__).resolve().parent.parent

    return CompositeBackend(
        default=sandbox_backend,
        routes={
            "/memory/": FilesystemBackend(
                root_dir=str(backend_root / "memory"),
                virtual_mode=True,
            ),
            "/skills/": FilesystemBackend(
                root_dir=str(backend_root / "skills"),
                virtual_mode=True,
            ),
        },
    )
