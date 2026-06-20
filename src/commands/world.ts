import type { Command } from "commander";
import { numberOption } from "../options";
import { addStructuredOutputOptions, printJson, printJsonl, printWorld } from "../output";
import { loadData, saveData } from "../store";
import type { StructuredOutputOptions, World } from "../types";

export function registerWorldCommands(program: Command) {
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

  addStructuredOutputOptions(
    world
      .command("status")
      .description("Show world name, size, and tick count"),
  ).action(async (options: StructuredOutputOptions) => {
    const data = await loadData();

    if (!data.world) {
      console.log("No world found.");
      return;
    }

    if (options.json) {
      printJson(data.world);
      return;
    }

    if (options.jsonl) {
      printJsonl([data.world]);
      return;
    }

    printWorld(data.world);
  });
}
