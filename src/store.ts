import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { XenoData } from "./types";

export const dataPath = join(process.cwd(), "xeno-data.json");

export async function loadData(): Promise<XenoData> {
  if (!existsSync(dataPath)) {
    return { organisms: [], resources: [], events: [] };
  }

  const data = JSON.parse(await readFile(dataPath, "utf8")) as Partial<XenoData>;

  return {
    world: data.world,
    organisms: data.organisms ?? [],
    resources: data.resources ?? [],
    events: data.events ?? [],
  };
}

export async function saveData(data: XenoData) {
  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
}
