export type ContributionType = "percentage" | "dollar";

export interface ContributionState {
  contributionType: ContributionType;
  value: number;
  annualSalary: number;
  payPeriodsPerYear: number;
  age: number;
  retirementAge: number;
  assumedReturnRate: number;
  ytdContribution: number;
  lastUpdated: string;
}

export interface ProjectionSummary {
  annualContribution: number;
  projectedBalanceAtRetirement: number;
}

export interface ContributionLimits {
  min: number;
  max: number;
}

export interface ContributionResponse {
  state: ContributionState;
  projections: ProjectionSummary;
  limits: Record<ContributionType, ContributionLimits>;
}
