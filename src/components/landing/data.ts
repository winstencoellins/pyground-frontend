// Non-text landing data. All copy lives in messages/{id,en}.json.

export const stageVisuals = [
  { status: "free", shape: "sphere" },
  { status: "paid", shape: "ring" },
  { status: "paid", shape: "blocks" },
  { status: "free", shape: "frame" },
  { status: "paid", shape: "chips" },
  { status: "paid", shape: "pyramid" },
  { status: "paid", shape: "bars" },
  // Announced, not built yet: no lessons in the catalog.
  { status: "soon", shape: "table" },
  { status: "soon", shape: "pipeline" },
  { status: "soon", shape: "api" },
  { status: "soon", shape: "tree" },
  { status: "soon", shape: "branch" },
  { status: "soon", shape: "container" },
] as const;

export type StageStatus = (typeof stageVisuals)[number]["status"];
export type StageShape = (typeof stageVisuals)[number]["shape"];
