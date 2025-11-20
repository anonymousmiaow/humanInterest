import { ContributionState, ContributionType, ProjectionSummary } from "./types";

const MIN_PERCENT = 1;
const MAX_PERCENT = 75;
const MIN_DOLLAR = 10;
const MAX_DOLLAR = 5000;

export function normalizeValue(type: ContributionType, rawValue: number): number {
  if (type === "percentage") {
    return Math.min(Math.max(rawValue, MIN_PERCENT), MAX_PERCENT);
  }
  return Math.min(Math.max(rawValue, MIN_DOLLAR), MAX_DOLLAR);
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
  const r = state.assumedReturnRate;

  if (r === 0) {
    return annualContribution * years;
  }

  const growthFactor = (Math.pow(1 + r, years) - 1) / r;
  return annualContribution * growthFactor;
}

export function buildProjectionSummary(
  state: ContributionState,
  override?: { contributionType: ContributionType; value: number }
): ProjectionSummary {
  const annualContribution = calculateAnnualContribution(state, override);
  const projectedBalanceAtRetirement = projectRetirementBalance(annualContribution, state);

  return {
    annualContribution,
    projectedBalanceAtRetirement,
  };
}

export const limits = {
  percentage: { min: MIN_PERCENT, max: MAX_PERCENT },
  dollar: { min: MIN_DOLLAR, max: MAX_DOLLAR },
};
