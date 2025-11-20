import type {
  ContributionResponse,
  ContributionState,
  ContributionType,
  ProjectionSummary,
} from "../types";

export const limitsFallback: Record<ContributionType, { min: number; max: number }> = {
  percentage: { min: 1, max: 75 },
  dollar: { min: 10, max: 5000 },
};

export function normalizeValue(
  type: ContributionType,
  value: number,
  limits: ContributionResponse["limits"] | typeof limitsFallback
): number {
  const range = limits[type] ?? limitsFallback[type];
  return Math.min(Math.max(value, range.min), range.max);
}

export function calculateAnnualContribution(
  state: ContributionState,
  override?: { contributionType: ContributionType; value: number }
): number {
  const contributionType = override?.contributionType ?? state.contributionType;
  const value = override?.value ?? state.value;

  if (contributionType === "percentage") {
    return (state.annualSalary * value) / 100;
  }

  return value * state.payPeriodsPerYear;
}

export function projectRetirementBalance(
  annualContribution: number,
  state: ContributionState
): number {
  const years = Math.max(state.retirementAge - state.age, 0);
  const rate = state.assumedReturnRate;

  if (rate === 0) {
    return annualContribution * years;
  }

  const factor = (Math.pow(1 + rate, years) - 1) / rate;
  return annualContribution * factor;
}

export function buildProjectionSummary(
  state: ContributionState,
  override?: { contributionType: ContributionType; value: number }
): ProjectionSummary {
  const annualContribution = calculateAnnualContribution(state, override);
  return {
    annualContribution,
    projectedBalanceAtRetirement: projectRetirementBalance(annualContribution, state),
  };
}
