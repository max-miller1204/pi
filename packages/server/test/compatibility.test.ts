import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { handleIpcRequest } from "../src/handler.ts";
import type { WorkerLaunchPolicy } from "../src/ipc/protocol.ts";
import { getRpcSpawnCommand } from "../src/rpc-process.ts";

const reviewPolicy: WorkerLaunchPolicy = {
	version: 1,
	role: "review",
	tools: ["read", "grep", "find", "ls"],
	resourceDiscovery: "disabled",
};

describe("server compatibility policy", () => {
	it("advertises worker launch policy version 1", async () => {
		await expect(handleIpcRequest({ type: "capabilities" })).resolves.toEqual({
			type: "capabilities_result",
			ok: true,
			capabilities: { workerLaunchPolicyVersions: [1] },
		});
	});

	it("rejects a role policy that expands its fixed tool allowlist", async () => {
		await expect(
			handleIpcRequest({
				type: "spawn",
				cwd: process.cwd(),
				launchPolicy: { ...reviewPolicy, tools: [...reviewPolicy.tools, "bash"] },
			}),
		).rejects.toThrow("Invalid worker launch policy");
	});

	it("resolves the RPC entry with ESM import conditions and applies policy flags", () => {
		const command = getRpcSpawnCommand(reviewPolicy);
		const expectedRpcEntry = fileURLToPath(import.meta.resolve("@earendil-works/pi-coding-agent/rpc-entry"));

		expect(command.command).toBe(process.execPath);
		expect(command.args).toEqual([
			expectedRpcEntry,
			"--tools",
			"read,grep,find,ls",
			"--no-extensions",
			"--no-skills",
			"--no-prompt-templates",
			"--no-context-files",
		]);
	});
});
