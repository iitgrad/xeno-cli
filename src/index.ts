#!/usr/bin/env bun

import { Command } from "commander";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import packageJson from "../package.json" with { type: "json" };

type Organism = {
  name: string;
  species: string;
  energy: number;
  x: number;
  y: number;
};

type World = {
  name: string;
  width: number;
  height: number;
  ticks: number;
};

type Resource = {
  name: string;
  type: string;
  x: number;
  y: number;
  amount: number;
};

type XenoData = {
  world?: World;
  organisms: Organism[];
  resources: Resource[];
  events: string[];
};

const dataPath = join(process.cwd(), "xeno-data.json");

async function loadData(): Promise<XenoData> {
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

async function saveData(data: XenoData) {
  await writeFile(dataPath, `${JSON.stringify(data, null, 2)}\n`);
}

function numberOption(value: string) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    throw new Error(`${value} is not a number`);
  }

  return numberValue;
}

function printOrganism(organism: Organism) {
  console.log(`name: ${organism.name}`);
  console.log(`species: ${organism.species}`);
  console.log(`energy: ${organism.energy}`);
  console.log(`position: ${organism.x}, ${organism.y}`);
}

function printWorld(world: World) {
  console.log(`name: ${world.name}`);
  console.log(`size: ${world.width} x ${world.height}`);
  console.log(`ticks: ${world.ticks}`);
}

function printResource(resource: Resource) {
  console.log(`name: ${resource.name}`);
  console.log(`type: ${resource.type}`);
  console.log(`position: ${resource.x}, ${resource.y}`);
  console.log(`amount: ${resource.amount}`);
}

function tickWorld(data: XenoData): string[] {
  if (!data.world) {
    throw new Error("No world found.");
  }

  data.world.ticks += 1;
  const tick = data.world.ticks;
  const tickEvents: string[] = [];

  for (const organism of data.organisms) {
    if (organism.energy <= 0) {
      continue;
    }

    organism.energy -= 1;
    tickEvents.push(`tick ${tick}: ${organism.name} lost 1 energy`);

    const resource = data.resources.find((item) => item.x === organism.x && item.y === organism.y && item.amount > 0);

    if (resource) {
      organism.energy += 1;
      resource.amount -= 1;
      tickEvents.push(`tick ${tick}: ${organism.name} gained 1 energy from ${resource.name}`);
    }
  }

  tickEvents.push(`tick ${tick} complete`);
  data.events.push(...tickEvents);
  return tickEvents;
}

const program = new Command();

program
  .name("xeno")
  .description("Manage a deterministic grid-world simulation stored in ./xeno-data.json.")
  .version(packageJson.version)
  .showHelpAfterError("Run xeno --help to see available commands.")
  .addHelpText(
    "after",
    `

Data model:
  ./xeno-data.json stores one world, organisms, resources, and saved events.
  Create a world, add organisms and resources, then run xeno tick.

Discovery examples:
  xeno world create Alpha --width 5 --height 5
  xeno organism create Nova --species glimmer --energy 8 --x 2 --y 3
  xeno resource create water-1 --type water --x 2 --y 3 --amount 2
  xeno tick
  xeno events

Inspect command help:
  xeno world create --help
  xeno organism create --help
  xeno resource create --help
`,
  );

const organism = program
  .command("organism")
  .alias("organisms")
  .description("Create, inspect, update, and delete organisms in xeno-data.json")
  .addHelpText(
    "after",
    `

Examples:
  xeno organism create Nova --species glimmer --energy 8 --x 2 --y 3
  xeno organism list
  xeno organism show Nova
  xeno organism update Nova --energy 11 --x 4
  xeno organism delete Nova
`,
  );

organism
  .command("create")
  .description("Create one organism")
  .argument("<name>", "unique organism name")
  .requiredOption("--species <species>", "required species label")
  .requiredOption("--energy <energy>", "required starting energy", numberOption)
  .requiredOption("--x <x>", "required x position", numberOption)
  .requiredOption("--y <y>", "required y position", numberOption)
  .addHelpText(
    "after",
    `

Example:
  xeno organism create Nova --species glimmer --energy 8 --x 2 --y 3
`,
  )
  .action(async (name: string, options: Omit<Organism, "name">) => {
    const data = await loadData();
    data.organisms.push({ name, ...options });
    await saveData(data);
    console.log(`Created organism: ${name}`);
  });

organism
  .command("list")
  .description("List all organisms with species, energy, and position")
  .action(async () => {
    const data = await loadData();

    if (data.organisms.length === 0) {
      console.log("No organisms found.");
      return;
    }

    for (const item of data.organisms) {
      console.log(`${item.name} (${item.species}) energy=${item.energy} position=${item.x},${item.y}`);
    }
  });

organism
  .command("show")
  .argument("<name>", "organism name")
  .description("Show one organism with all stored fields")
  .action(async (name: string) => {
    const data = await loadData();
    const found = data.organisms.find((item) => item.name === name);

    if (!found) {
      console.error(`Organism not found: ${name}`);
      process.exitCode = 1;
      return;
    }

    printOrganism(found);
  });

organism
  .command("update")
  .argument("<name>", "current organism name")
  .description("Update one organism; provide one or more fields to change")
  .option("--name <name>", "new organism name")
  .option("--species <species>", "new species label")
  .option("--energy <energy>", "new energy value", numberOption)
  .option("--x <x>", "x position", numberOption)
  .option("--y <y>", "y position", numberOption)
  .addHelpText(
    "after",
    `

Examples:
  xeno organism update Nova --energy 11
  xeno organism update Nova --species scout --x 4 --y 1
`,
  )
  .action(async (name: string, options: Partial<Organism>) => {
    const data = await loadData();
    const found = data.organisms.find((item) => item.name === name);

    if (!found) {
      console.error(`Organism not found: ${name}`);
      process.exitCode = 1;
      return;
    }

    Object.assign(found, options);
    await saveData(data);
    console.log(`Updated organism: ${found.name}`);
  });

organism
  .command("delete")
  .argument("<name>", "organism name")
  .description("Delete one organism by name")
  .action(async (name: string) => {
    const data = await loadData();
    const nextOrganisms = data.organisms.filter((item) => item.name !== name);

    if (nextOrganisms.length === data.organisms.length) {
      console.error(`Organism not found: ${name}`);
      process.exitCode = 1;
      return;
    }

    data.organisms = nextOrganisms;
    await saveData(data);
    console.log(`Deleted organism: ${name}`);
  });

const world = program
  .command("world")
  .description("Create and inspect the single xeno grid world")
  .addHelpText(
    "after",
    `

World model:
  xeno-data.json stores one world object, not a list of worlds.
  world create replaces the current world and resets its tick count to 0.

Examples:
  xeno world create Alpha --width 5 --height 5
  xeno world status
`,
  );

world
  .command("create")
  .description("Create or replace the single grid world")
  .argument("<name>", "world name")
  .requiredOption("--width <width>", "required world width", numberOption)
  .requiredOption("--height <height>", "required world height", numberOption)
  .addHelpText(
    "after",
    `

Example:
  xeno world create Alpha --width 5 --height 5
`,
  )
  .action(async (name: string, options: Pick<World, "width" | "height">) => {
    const data = await loadData();

    data.world = {
      name,
      width: options.width,
      height: options.height,
      ticks: 0,
    };

    await saveData(data);
    console.log(`Created world: ${name}`);
  });

world
  .command("status")
  .description("Show world name, size, and tick count")
  .action(async () => {
    const data = await loadData();

    if (!data.world) {
      console.log("No world found.");
      return;
    }

    printWorld(data.world);
  });

const resource = program
  .command("resource")
  .alias("resources")
  .description("Create and inspect resources in xeno-data.json")
  .addHelpText(
    "after",
    `

Examples:
  xeno resource create water-1 --type water --x 2 --y 3 --amount 2
  xeno resource list
  xeno resource show water-1
`,
  );

resource
  .command("create")
  .description("Create one resource tile")
  .argument("<name>", "unique resource name")
  .requiredOption("--type <type>", "required resource type")
  .requiredOption("--x <x>", "required x position", numberOption)
  .requiredOption("--y <y>", "required y position", numberOption)
  .requiredOption("--amount <amount>", "required resource amount", numberOption)
  .addHelpText(
    "after",
    `

Example:
  xeno resource create water-1 --type water --x 2 --y 3 --amount 2
`,
  )
  .action(async (name: string, options: Omit<Resource, "name">) => {
    const data = await loadData();
    data.resources.push({ name, ...options });
    await saveData(data);
    console.log(`Created resource: ${name}`);
  });

resource
  .command("list")
  .description("List all resources with type, amount, and position")
  .action(async () => {
    const data = await loadData();

    if (data.resources.length === 0) {
      console.log("No resources found.");
      return;
    }

    for (const item of data.resources) {
      console.log(`${item.name} (${item.type}) amount=${item.amount} position=${item.x},${item.y}`);
    }
  });

resource
  .command("show")
  .argument("<name>", "resource name")
  .description("Show one resource with all stored fields")
  .action(async (name: string) => {
    const data = await loadData();
    const found = data.resources.find((item) => item.name === name);

    if (!found) {
      console.error(`Resource not found: ${name}`);
      process.exitCode = 1;
      return;
    }

    printResource(found);
  });

program
  .command("tick")
  .description("Advance the world by one deterministic tick and save events")
  .addHelpText(
    "after",
    `

Tick rules:
  Each living organism loses 1 energy.
  If it stands on a resource tile with amount > 0, it gains 1 energy and that resource loses 1 amount.
  Organisms and resources are processed in xeno-data.json order.
  Short event strings are appended to xeno-data.json.

Example:
  xeno tick
`,
  )
  .action(async () => {
    const data = await loadData();

    try {
      tickWorld(data);
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
      return;
    }

    await saveData(data);
    console.log(`Tick ${data.world?.ticks} complete.`);
  });

program
  .command("events")
  .description("List saved event strings from xeno-data.json")
  .addHelpText(
    "after",
    `

Example:
  xeno events
`,
  )
  .action(async () => {
    const data = await loadData();

    if (data.events.length === 0) {
      console.log("No events found.");
      return;
    }

    for (const event of data.events) {
      console.log(event);
    }
  });

program.parse(process.argv);
