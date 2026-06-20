import type { Command } from "commander";
import { numberOption } from "../options";
import { addStructuredOutputOptions, printJson, printJsonl, printResource } from "../output";
import { loadData, saveData } from "../store";
import type { Resource, StructuredOutputOptions } from "../types";

export function registerResourceCommands(program: Command) {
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

  addStructuredOutputOptions(
    resource
      .command("list")
      .description("List all resources with type, amount, and position"),
  ).action(async (options: StructuredOutputOptions) => {
    const data = await loadData();

    if (options.json) {
      printJson(data.resources);
      return;
    }

    if (options.jsonl) {
      printJsonl(data.resources);
      return;
    }

    if (data.resources.length === 0) {
      console.log("No resources found.");
      return;
    }

    for (const item of data.resources) {
      console.log(`${item.name} (${item.type}) amount=${item.amount} position=${item.x},${item.y}`);
    }
  });

  addStructuredOutputOptions(
    resource
      .command("show")
      .argument("<name>", "resource name")
      .description("Show one resource with all stored fields"),
  ).action(async (name: string, options: StructuredOutputOptions) => {
    const data = await loadData();
    const found = data.resources.find((item) => item.name === name);

    if (!found) {
      console.error(`Resource not found: ${name}`);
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

    printResource(found);
  });
}
