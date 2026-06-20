import type { Command } from "commander";
import { numberOption } from "../options";
import { addStructuredOutputOptions, printJson, printJsonl, printOrganism } from "../output";
import { loadData, saveData } from "../store";
import type { Organism, StructuredOutputOptions } from "../types";

export function registerOrganismCommands(program: Command) {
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

  addStructuredOutputOptions(
    organism
      .command("list")
      .description("List all organisms with species, energy, and position"),
  ).action(async (options: StructuredOutputOptions) => {
    const data = await loadData();

    if (options.json) {
      printJson(data.organisms);
      return;
    }

    if (options.jsonl) {
      printJsonl(data.organisms);
      return;
    }

    if (data.organisms.length === 0) {
      console.log("No organisms found.");
      return;
    }

    for (const item of data.organisms) {
      console.log(`${item.name} (${item.species}) energy=${item.energy} position=${item.x},${item.y}`);
    }
  });

  addStructuredOutputOptions(
    organism
      .command("show")
      .argument("<name>", "organism name")
      .description("Show one organism with all stored fields"),
  ).action(async (name: string, options: StructuredOutputOptions) => {
    const data = await loadData();
    const found = data.organisms.find((item) => item.name === name);

    if (!found) {
      console.error(`Organism not found: ${name}`);
      process.exitCode = 1;
      return;
    }

    if (options.json) {
      printJson(found);
      return;
    }

    if (options.jsonl) {
      printJsonl([found]);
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
}
