import { useEffect, useMemo, useState } from "react";
import "./App.css";
import type {
  ContributionResponse,
  ContributionState,
  ContributionType,
} from "./types";
import {
  buildProjectionSummary,
  limitsFallback,
  normalizeValue,
} from "./utils/projections";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

type Selection = {
  contributionType: ContributionType;
  value: number;
};

type RequestState = "idle" | "loading" | "saving" | "error" | "saved";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const preciseCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const formatPercent = (value: number) => `${value.toFixed(1)}%`;

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function App() {
  const [data, setData] = useState<ContributionResponse | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [requestState, setRequestState] = useState<RequestState>("loading");
  const [message, setMessage] = useState<string>("Loading contribution data...");

  const derivedSelection = useMemo<Selection | null>(() => {
    if (selection) return selection;
    if (!data) return null;
    return {
      contributionType: data.state.contributionType,
      value: data.state.value,
    };
  }, [data, selection]);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    async function load() {
      setRequestState("loading");
      setMessage("Loading contribution data...");
      try {
        const response = await fetch(`${API_BASE}/api/contribution`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Unable to fetch contributions");
        }
        const payload: ContributionResponse = await response.json();
        if (!isMounted) return;
        setData(payload);
        setSelection(null);
        setRequestState("idle");
        setMessage("");
      } catch (error) {
        if (!isMounted) return;
        if ((error as Error).name === "AbortError") return;
        setRequestState("error");
        setMessage("We couldn't load your contribution settings. Try again.");
      }
    }

    load();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, []);

  const limits = data?.limits ?? limitsFallback;
  const state = data?.state ?? null;
  const hasUnsavedChanges =
    !!derivedSelection &&
    !!state &&
    (derivedSelection.contributionType !== state.contributionType ||
      Number(derivedSelection.value.toFixed(2)) !== Number(state.value.toFixed(2)));

  const previewProjection = useMemo(() => {
    if (!state || !derivedSelection) return null;
    return buildProjectionSummary(state, derivedSelection);
  }, [state, derivedSelection]);

  const baseProjection = data?.projections ?? null;
  const projectedDelta = useMemo(() => {
    if (!previewProjection || !baseProjection) return 0;
    return (
      previewProjection.projectedBalanceAtRetirement -
      baseProjection.projectedBalanceAtRetirement
    );
  }, [baseProjection, previewProjection]);

  const handleTypeChange = (type: ContributionType) => {
    if (!state || !derivedSelection) return;
    if (derivedSelection.contributionType === type) return;

    const nextValue = convertValueBetweenTypes({
      targetType: type,
      currentSelection: derivedSelection,
      state,
    });

    const normalized = normalizeValue(type, nextValue, limits);
    setSelection({ contributionType: type, value: roundValue(type, normalized) });
  };

  const handleValueChange = (value: number) => {
    if (!derivedSelection) return;
    const type = derivedSelection.contributionType;
    const normalized = normalizeValue(type, value, limits);
    setSelection({ contributionType: type, value: roundValue(type, normalized) });
  };

  const saveSelection = async () => {
    if (!derivedSelection || !hasUnsavedChanges) return;
    setRequestState("saving");
    setMessage("Saving your contribution...");
    try {
      const response = await fetch(`${API_BASE}/api/contribution`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(derivedSelection),
      });
      if (!response.ok) {
        throw new Error("Unable to save");
      }
      const payload: ContributionResponse = await response.json();
      setData(payload);
      setSelection(null);
      setRequestState("saved");
      setMessage("Contribution updated");
      setTimeout(() => {
        setRequestState("idle");
        setMessage("");
      }, 2000);
    } catch (error) {
      setRequestState("error");
      setMessage("We couldn't save your contribution. Please try again.");
    }
  };

  const currentValue = derivedSelection?.value ?? 0;
  const currentType = derivedSelection?.contributionType ?? "percentage";
  const currentLimits = limits[currentType];
  const sliderStep = currentType === "percentage" ? 0.5 : 50;

  if (!state) {
    return (
      <div className="app-shell">
        <main className="card centered">
          <p>{message}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header>
        <p className="eyebrow">401(k) contribution</p>
        <h1>Fine-tune your savings rate</h1>
        <p className="lede">
          Choose how much of each paycheck you want to set aside. We'll show you how
          that decision impacts your year-to-date savings and long-term balance.
        </p>
      </header>

      <div className="layout">
        <section className="card contribution-card">
          <div className="section-heading">
            <div>
              <p className="label">Contribution type</p>
              <h2>How would you like to save?</h2>
            </div>
            {requestState !== "idle" && requestState !== "saved" && (
              <span className="status-chip">{message}</span>
            )}
            {requestState === "saved" && <span className="status-chip success">Saved</span>}
          </div>

          <div className="toggle-group" role="group" aria-label="Contribution type">
            <button
              className={currentType === "percentage" ? "selected" : ""}
              onClick={() => handleTypeChange("percentage")}
            >
              Percentage of pay
            </button>
            <button
              className={currentType === "dollar" ? "selected" : ""}
              onClick={() => handleTypeChange("dollar")}
            >
              Dollar amount
            </button>
          </div>

          <div className="contribution-value">
            <div className="value-header">
              <div>
                <p className="label">Per paycheck</p>
                <h3>{formatDisplayValue(currentType, currentValue)}</h3>
              </div>
              <div className="helper">
                {currentType === "percentage"
                  ? `${currency.format((state.annualSalary * currentValue) / 100 / state.payPeriodsPerYear)} est. per paycheck`
                  : `${formatPercent(
                      ((currentValue * state.payPeriodsPerYear) / state.annualSalary) * 100,
                    )} of pay`}
              </div>
            </div>

            <input
              type="range"
              min={currentLimits.min}
              max={currentLimits.max}
              step={sliderStep}
              value={currentValue}
              onChange={(event) => handleValueChange(Number(event.target.value))}
            />

            <div className="input-row">
              <label htmlFor="contribution-value" className="label">
                Set a precise amount
              </label>
              <input
                id="contribution-value"
                type="number"
                inputMode="decimal"
                value={currentValue}
                onChange={(event) => handleValueChange(Number(event.target.value))}
                min={currentLimits.min}
                max={currentLimits.max}
                step={currentType === "percentage" ? 0.1 : 25}
              />
            </div>
            <p className="helper">
              Limits{" "}
              {currentType === "percentage"
                ? `${currentLimits.min}% – ${currentLimits.max}%`
                : `${preciseCurrency.format(currentLimits.min)} – ${preciseCurrency.format(
                    currentLimits.max,
                  )}`}
            </p>
          </div>

          <div className="actions">
            <button
              className="primary"
              disabled={!hasUnsavedChanges || requestState === "saving"}
              onClick={saveSelection}
            >
              {requestState === "saving" ? "Saving..." : "Save contribution"}
            </button>
            <button
              className="tertiary"
              disabled={requestState === "saving" || !hasUnsavedChanges}
              onClick={() => setSelection(null)}
            >
              Reset
            </button>
          </div>
        </section>

        <section className="card data-card">
          <div className="section-heading">
            <p className="label">Your snapshot</p>
            <h2>This plan year</h2>
          </div>
          <dl>
            <div>
              <dt>Year-to-date contributions</dt>
              <dd>{currency.format(state.ytdContribution)}</dd>
            </div>
            <div>
              <dt>Annual salary (mock)</dt>
              <dd>{currency.format(state.annualSalary)}</dd>
            </div>
            <div>
              <dt>Pay periods per year</dt>
              <dd>{state.payPeriodsPerYear}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{dateFormatter.format(new Date(state.lastUpdated))}</dd>
            </div>
          </dl>
        </section>

        <section className="card projection-card">
          <div className="section-heading">
            <p className="label">Retirement outlook</p>
            <h2>See the impact</h2>
          </div>
          {previewProjection && baseProjection ? (
            <>
              <div className="projection-grid">
                <div>
                  <p className="label">Projected balance at {state.retirementAge}</p>
                  <h3>{currency.format(previewProjection.projectedBalanceAtRetirement)}</h3>
                  <p className={projectedDelta >= 0 ? "delta positive" : "delta negative"}>
                    {projectedDelta >= 0 ? "▲" : "▼"} {currency.format(Math.abs(projectedDelta))} vs current rate
                  </p>
                </div>
                <div>
                  <p className="label">Annual contribution</p>
                  <h3>{currency.format(previewProjection.annualContribution)}</h3>
                  <p>
                    {currency.format(previewProjection.annualContribution / state.payPeriodsPerYear)} per paycheck
                  </p>
                </div>
              </div>
              <p className="helper small">
                Assumes {(state.assumedReturnRate * 100).toFixed(1)}% annual growth, consistent contributions, and no employer match.
              </p>
            </>
          ) : (
            <p className="helper">Projection data will appear once loaded.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function convertValueBetweenTypes({
  targetType,
  currentSelection,
  state,
}: {
  targetType: ContributionType;
  currentSelection: Selection;
  state: ContributionState;
}): number {
  if (targetType === currentSelection.contributionType) {
    return currentSelection.value;
  }

  if (targetType === "percentage") {
    const annualFromDollar = currentSelection.value * state.payPeriodsPerYear;
    if (state.annualSalary === 0) return 0;
    return (annualFromDollar / state.annualSalary) * 100;
  }

  const annualFromPercent = (state.annualSalary * currentSelection.value) / 100;
  return annualFromPercent / state.payPeriodsPerYear;
}

function roundValue(type: ContributionType, value: number): number {
  const precision = type === "percentage" ? 1 : 0;
  const multiplier = Math.pow(10, precision);
  return Math.round(value * multiplier) / multiplier;
}

function formatDisplayValue(type: ContributionType, value: number): string {
  if (type === "percentage") {
    return formatPercent(value);
  }
  return preciseCurrency.format(value);
}

export default App;
