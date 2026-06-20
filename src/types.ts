export type Organism = {
  name: string;
  species: string;
  energy: number;
  x: number;
  y: number;
};

export type World = {
  name: string;
  width: number;
  height: number;
  ticks: number;
};

export type Resource = {
  name: string;
  type: string;
  x: number;
  y: number;
  amount: number;
};

export type XenoData = {
  world?: World;
  organisms: Organism[];
  resources: Resource[];
  events: string[];
};

export type StructuredOutputOptions = {
  json?: boolean;
  jsonl?: boolean;
};
