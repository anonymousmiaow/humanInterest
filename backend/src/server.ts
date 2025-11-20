import cors from "cors";
import express from "express";
import { z } from "zod";
import { buildProjectionSummary, limits, normalizeValue } from "./calculations";
import { readState, writeState } from "./store";
import { ContributionType } from "./types";

const app = express();
app.use(cors());
app.use(express.json());

const contributionSchema = z.object({
  contributionType: z.enum(["percentage", "dollar"] satisfies ContributionType[]),
  value: z.number().min(0.01),
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/contribution", async (_req, res) => {
  try {
    const state = await readState();
    const projections = buildProjectionSummary(state);
    res.json({
      state,
      projections,
      limits,
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to load contribution state." });
  }
});

app.post("/api/contribution", async (req, res) => {
  try {
    const parsed = contributionSchema.parse(req.body);
    const normalizedValue = normalizeValue(parsed.contributionType, parsed.value);
    const updatedState = await writeState({
      contributionType: parsed.contributionType,
      value: normalizedValue,
    });
    const projections = buildProjectionSummary(updatedState);
    res.json({ state: updatedState, projections, limits });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid payload", issues: error.issues });
    }
    res.status(500).json({ message: "Unable to update contribution state." });
  }
});

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
