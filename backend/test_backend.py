"""Integration tests for the OpenShellBackend and CompositeBackend.

Validates that sandbox execution, filesystem tools, and composite routing
all work end-to-end against a live OpenShell sandbox.

Run with:  uv run python test_backend.py
"""

import os
import sys
import traceback

from dotenv import load_dotenv

load_dotenv()


def test_sandbox_connection():
    """Can we connect to the sandbox at all?"""
    from openshell import SandboxClient

    name = os.getenv("OPENSHELL_SANDBOX_NAME", "deepagent-sandbox")
    client = SandboxClient.from_active_cluster()
    session = client.get_session(name)
    result = session.exec(["echo", "ping"])
    assert result.exit_code == 0, f"Expected exit 0, got {result.exit_code}"
    assert "ping" in result.stdout, f"Expected 'ping' in stdout, got: {result.stdout}"
    print("  PASS: sandbox connection")


def test_execute_simple():
    """Can OpenShellBackend.execute run a simple command?"""
    from src.backend import OpenShellBackend
    from openshell import SandboxClient

    name = os.getenv("OPENSHELL_SANDBOX_NAME", "deepagent-sandbox")
    client = SandboxClient.from_active_cluster()
    session = client.get_session(name)
    backend = OpenShellBackend(session)

    resp = backend.execute("echo hello && echo world")
    assert resp.exit_code == 0, f"Expected exit 0, got {resp.exit_code}"
    assert "hello" in resp.output, f"Expected 'hello' in output: {resp.output}"
    assert "world" in resp.output, f"Expected 'world' in output: {resp.output}"
    print("  PASS: execute simple command")


def test_execute_multiline():
    """Can execute handle multi-line scripts (the newline bug)?"""
    from src.backend import OpenShellBackend
    from openshell import SandboxClient

    name = os.getenv("OPENSHELL_SANDBOX_NAME", "deepagent-sandbox")
    client = SandboxClient.from_active_cluster()
    session = client.get_session(name)
    backend = OpenShellBackend(session)

    script = 'python3 -c "\nimport json\nprint(json.dumps({\'ok\': True}))\n"'
    resp = backend.execute(script)
    assert resp.exit_code == 0, f"Expected exit 0, got {resp.exit_code}. Output: {resp.output}"
    assert '"ok": true' in resp.output.lower(), f"Expected JSON in output: {resp.output}"
    print("  PASS: execute multi-line script")


def test_ls_info():
    """Can BaseSandbox.ls_info work (uses multi-line Python internally)?"""
    from src.backend import OpenShellBackend
    from openshell import SandboxClient

    name = os.getenv("OPENSHELL_SANDBOX_NAME", "deepagent-sandbox")
    client = SandboxClient.from_active_cluster()
    session = client.get_session(name)
    backend = OpenShellBackend(session)

    infos = backend.ls_info("/")
    paths = [f["path"] for f in infos]
    assert any("tmp" in p for p in paths), f"Expected /tmp in ls /: {paths}"
    print(f"  PASS: ls_info (found {len(infos)} entries in /)")


def test_write_and_read():
    """Can we write a file and read it back through the sandbox?"""
    from src.backend import OpenShellBackend
    from openshell import SandboxClient

    name = os.getenv("OPENSHELL_SANDBOX_NAME", "deepagent-sandbox")
    client = SandboxClient.from_active_cluster()
    session = client.get_session(name)
    backend = OpenShellBackend(session)

    test_path = "/sandbox/test_roundtrip.txt"
    test_content = "line 1\nline 2\nline 3"

    write_result = backend.write(test_path, test_content)
    assert write_result.error is None, f"Write failed: {write_result.error}"

    read_result = backend.read(test_path)
    assert "line 1" in read_result, f"Read didn't return content: {read_result}"
    assert "line 3" in read_result, f"Read missing line 3: {read_result}"
    print("  PASS: write + read roundtrip")


def test_composite_routing():
    """Does the CompositeBackend route /memory/ to local disk?"""
    from src.backend import create_backend

    class FakeRuntime:
        store = None
        state = {}

    backend = create_backend(FakeRuntime())

    memory_infos = backend.ls_info("/memory/")
    memory_paths = [f["path"] for f in memory_infos]
    assert any("AGENTS.md" in p for p in memory_paths), (
        f"Expected AGENTS.md in /memory/: {memory_paths}"
    )
    print("  PASS: composite routes /memory/ to local disk")


def main():
    tests = [
        test_sandbox_connection,
        test_execute_simple,
        test_execute_multiline,
        test_ls_info,
        test_write_and_read,
        test_composite_routing,
    ]

    passed = 0
    failed = 0
    for test in tests:
        name = test.__name__
        try:
            test()
            passed += 1
        except Exception as e:
            failed += 1
            print(f"  FAIL: {name}")
            traceback.print_exc()
            print()

    print(f"\n{'=' * 40}")
    print(f"{passed} passed, {failed} failed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
