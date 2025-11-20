import fs from "fs/promises";
import path from "path";
import { ContributionState } from "./types";

const DATA_PATH = path.join(__dirname, "..", "data", "state.json");

let cache: ContributionState | null = null;

async function ensureLoaded(): Promise<ContributionState> {
  if (cache) {
    return cache;
  }
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  cache = JSON.parse(raw) as ContributionState;
  return cache;
}

export async function readState(): Promise<ContributionState> {
  return ensureLoaded();
}

export async function writeState(partial: Partial<ContributionState>): Promise<ContributionState> {
  const current = await ensureLoaded();
  const updated: ContributionState = {
    ...current,
    ...partial,
    lastUpdated: new Date().toISOString(),
  };
  cache = updated;
  await fs.writeFile(DATA_PATH, JSON.stringify(updated, null, 2), "utf-8");
  return updated;
}
