import type { Command } from "commander";
import type { Organism, Resource, StructuredOutputOptions, World } from "./types";

export function printOrganism(organism: Organism) {
  console.log(`name: ${organism.name}`);
  console.log(`species: ${organism.species}`);
  console.log(`energy: ${organism.energy}`);
  console.log(`position: ${organism.x}, ${organism.y}`);
}

export function printWorld(world: World) {
  console.log(`name: ${world.name}`);
  console.log(`size: ${world.width} x ${world.height}`);
  console.log(`ticks: ${world.ticks}`);
}

export function printResource(resource: Resource) {
  console.log(`name: ${resource.name}`);
  console.log(`type: ${resource.type}`);
  console.log(`position: ${resource.x}, ${resource.y}`);
  console.log(`amount: ${resource.amount}`);
}

export function printJson(value: unknown) {
  console.log(JSON.stringify(value, null, 2));
}

export function printJsonl(items: unknown[]) {
  for (const item of items) {
    console.log(JSON.stringify(item));
  }
}

export function addStructuredOutputOptions(command: Command) {
  return command
    .option("--json", "print output as JSON")
    .option("--jsonl", "print output as newline-delimited JSON")
    .hook("preAction", (_thisCommand, actionCommand) => {
      const options = actionCommand.opts<StructuredOutputOptions>();

      if (options.json && options.jsonl) {
        actionCommand.error("Choose either --json or --jsonl, not both.");
      }
    });
}
