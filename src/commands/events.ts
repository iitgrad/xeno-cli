import type { Command } from "commander";
import { addStructuredOutputOptions, printJson, printJsonl } from "../output";
import { loadData } from "../store";
import type { StructuredOutputOptions } from "../types";

export function registerEventsCommand(program: Command) {
  addStructuredOutputOptions(
    program
      .command("events")
      .description("List saved event strings from xeno-data.json")
      .addHelpText(
        "after",
        `

Example:
  xeno events
`,
      ),
  ).action(async (options: StructuredOutputOptions) => {
    const data = await loadData();

    if (options.json) {
      printJson(data.events);
      return;
    }

    if (options.jsonl) {
      printJsonl(data.events);
      return;
    }

    if (data.events.length === 0) {
      console.log("No events found.");
      return;
    }

    for (const event of data.events) {
      console.log(event);
    }
  });
}
