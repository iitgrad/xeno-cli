import type { XenoData } from "./types";

export function tickWorld(data: XenoData): string[] {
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
