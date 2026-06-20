#!/usr/bin/env bun

import { Command } from "commander";
import packageJson from "../package.json" with { type: "json" };
import { registerEventsCommand } from "./commands/events";
import { registerOrganismCommands } from "./commands/organism";
import { registerResourceCommands } from "./commands/resource";
import { registerTickCommand } from "./commands/tick";
import { registerWorldCommands } from "./commands/world";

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

registerOrganismCommands(program);
registerWorldCommands(program);
registerResourceCommands(program);
registerTickCommand(program);
registerEventsCommand(program);

program.parse(process.argv);
