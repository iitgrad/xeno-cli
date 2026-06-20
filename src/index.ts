#!/usr/bin/env bun

import { Command } from "commander";
import packageJson from "../package.json" with { type: "json" };

const program = new Command();

program
  .name("xeno")
  .description("A tiny command-line app for future xeno labs.")
  .version(packageJson.version)
  .allowExcessArguments(true);

program.parse(process.argv);

const [unknownCommand] = program.args;

if (unknownCommand) {
  console.error(`Unknown command: ${unknownCommand}`);
  console.error("Run xeno --help to see available commands.");
  process.exitCode = 1;
}
