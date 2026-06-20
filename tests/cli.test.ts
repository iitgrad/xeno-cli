import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const cliPath = fileURLToPath(new URL("../src/index.ts", import.meta.url));

let cwd: string;

beforeEach(async () => {
  cwd = await mkdtemp(join(tmpdir(), "xeno-cli-"));
});

afterEach(async () => {
  await rm(cwd, { force: true, recursive: true });
});

async function runXeno(args: string[]) {
  return Bun.spawnSync(["bun", cliPath, ...args], {
    cwd,
    stderr: "pipe",
    stdout: "pipe",
  });
}

async function readData() {
  return JSON.parse(await readFile(join(cwd, "xeno-data.json"), "utf8"));
}

test("creates an organism in xeno-data.json", async () => {
  const result = await runXeno([
    "organism",
    "create",
    "Nova",
    "--species",
    "glimmer",
    "--energy",
    "8",
    "--x",
    "2",
    "--y",
    "3",
  ]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("Created organism: Nova");
  expect(await readData()).toEqual({
    resources: [],
    organisms: [{ name: "Nova", species: "glimmer", energy: 8, x: 2, y: 3 }],
    events: [],
  });
});

test("lists organisms", async () => {
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);

  const result = await runXeno(["organism", "list"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("Nova");
  expect(result.stdout.toString()).toContain("glimmer");
});

test("shows one organism", async () => {
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);

  const result = await runXeno(["organism", "show", "Nova"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("name: Nova");
  expect(result.stdout.toString()).toContain("position: 2, 3");
});

test("updates an organism", async () => {
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);

  const result = await runXeno(["organism", "update", "Nova", "--energy", "11", "--x", "5"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("Updated organism: Nova");
  expect(await readData()).toEqual({
    resources: [],
    organisms: [{ name: "Nova", species: "glimmer", energy: 11, x: 5, y: 3 }],
    events: [],
  });
});

test("deletes an organism", async () => {
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);

  const result = await runXeno(["organism", "delete", "Nova"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("Deleted organism: Nova");
  expect(await readData()).toEqual({ organisms: [], resources: [], events: [] });
});

test("ticks the world and records deterministic events", async () => {
  await runXeno(["world", "create", "Alpha", "--width", "5", "--height", "5"]);
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);
  await runXeno(["resource", "create", "water-1", "--type", "water", "--x", "2", "--y", "3", "--amount", "2"]);

  const result = await runXeno(["tick"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("Tick 1 complete.");
  expect(await readData()).toEqual({
    world: { name: "Alpha", width: 5, height: 5, ticks: 1 },
    organisms: [{ name: "Nova", species: "glimmer", energy: 8, x: 2, y: 3 }],
    resources: [{ name: "water-1", type: "water", x: 2, y: 3, amount: 1 }],
    events: [
      "tick 1: Nova lost 1 energy",
      "tick 1: Nova gained 1 energy from water-1",
      "tick 1 complete",
    ],
  });
});

test("lists saved events", async () => {
  await runXeno(["world", "create", "Alpha", "--width", "5", "--height", "5"]);
  await runXeno(["organism", "create", "Nova", "--species", "glimmer", "--energy", "8", "--x", "2", "--y", "3"]);
  await runXeno(["tick"]);

  const result = await runXeno(["events"]);

  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toContain("tick 1: Nova lost 1 energy");
  expect(result.stdout.toString()).toContain("tick 1 complete");
});
