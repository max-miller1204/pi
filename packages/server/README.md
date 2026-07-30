# @earendil-works/pi-server

Experimental.
This package is under active development and may change or be removed without notice.
Its CLI, APIs, and behavior are not yet stable.

Server package for pi.

## CLI

```bash
server --help
```

## Worker launch policy

The `server-compat` branch exposes capability negotiation for worker launch policy version 1.
This is fork-only functionality consumed by pi-build-conductor and is not part of upstream Pi releases.
It is deliberately not recorded in this package's `CHANGELOG.md`, which tracks upstream Pi release history; this section is its documentation of record.
Clients negotiate it over the IPC socket, not through the `server` CLI: `server.sock` inside `PI_SERVER_DIR`, defaulting to `<PI_CONFIG_DIR or ~/.pi>/server`.
A spawn request can select the implementation, review, or repair role with its exact fixed built-in tool allowlist.
For `resourceDiscovery: "disabled"`, policy-controlled workers start with project and user extension discovery, skills, prompt templates, and context files (`AGENTS.md` / `CLAUDE.md`) disabled.
This setting does not suppress system prompt files: the coding agent still discovers and injects `SYSTEM.md` and `APPEND_SYSTEM.md` from its global agent directory (`~/.pi/agent` by default, or `~/.pi` when configured there) and from the project's `.pi` directory when the project is trusted.
The spawn response includes the applied policy so clients can fail closed on any mismatch.

The launch policy restricts model-callable Pi tools and resource discovery.
It is not an operating-system sandbox.
The worker process still inherits the server environment and retains host filesystem and network access through its enabled tools.
Use a dedicated low-privilege or disposable environment for untrusted work.
