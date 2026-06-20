import type { Command } from "commander";
import { tickWorld } from "../simulation";
import { loadData, saveData } from "../store";

export function registerTickCommand(program: Command) {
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
}
