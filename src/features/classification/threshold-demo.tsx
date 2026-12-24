"use client";

import { useState } from "react";
import { DemoFrame } from "@/components/ui/demo-frame";
import {
  classify,
  createScoredCases,
  sensitivityOf,
  specificityOf,
} from "@/lib/classification/threshold";

const percent = new Intl.NumberFormat("en-GB", {
  style: "percent",
  maximumFractionDigits: 0,
});

const WIDTH = 640;
const LANES = [
  { isPositive: true, label: "Has the condition", y: 60 },
  { isPositive: false, label: "Does not have it", y: 150 },
];

export function ThresholdDemo() {
  const [cases] = useState(createScoredCases);
  const [threshold, setThreshold] = useState(0.5);
  const matrix = classify(cases, threshold);

  return (
    <DemoFrame
      title="Move the decision threshold"
      notice="Forty invented cases. These are not patients, and not results of the project."
    >
      <div className="grid gap-8 p-4 md:p-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <svg
            viewBox={`0 0 ${WIDTH} 205`}
            className="w-full"
            role="img"
            aria-label={`Scores of 40 cases, threshold at ${threshold.toFixed(2)}`}
          >
            <rect
              x={threshold * WIDTH}
              y={0}
              width={(1 - threshold) * WIDTH}
              height={205}
              className="fill-surface-hover"
            />
            {LANES.map(({ isPositive, label, y }) => (
              <g key={label}>
                <text x={0} y={y - 34} className="fill-ink-soft text-[14px]">
                  {label}
                </text>
                <line x1={0} x2={WIDTH} y1={y} y2={y} className="stroke-line" />
                {cases
                  .filter((item) => item.isPositive === isPositive)
                  .map(({ id, score }) => {
                    const isWrong = score >= threshold !== isPositive;
                    return (
                      <circle
                        key={id}
                        cx={score * WIDTH}
                        cy={y + ((id % 3) - 1) * 9}
                        r={7}
                        strokeWidth={isWrong ? 2.5 : 2}
                        className={
                          isWrong
                            ? "fill-surface stroke-bad"
                            : isPositive
                              ? "fill-series-3 stroke-surface"
                              : "fill-series-2 stroke-surface"
                        }
                      />
                    );
                  })}
              </g>
            ))}
            <line
              x1={threshold * WIDTH}
              x2={threshold * WIDTH}
              y1={0}
              y2={205}
              strokeWidth={2}
              className="stroke-accent"
            />
          </svg>
          <label className="mt-4 grid gap-2">
            <span className="flex justify-between text-sm text-ink-soft">
              Flag a case from this score upwards
              <span className="text-ink tabular-nums">
                {threshold.toFixed(2)}
              </span>
            </span>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.01}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="w-full accent-accent"
            />
          </label>
          <p className="mt-3 text-sm text-ink-soft">
            Hollow dots are classified wrongly at this threshold.
          </p>
        </div>

        <div aria-live="polite">
          <table className="w-full text-left">
            <caption className="mb-2 text-left heading">
              What happens to the 40 cases
            </caption>
            <thead className="text-sm text-ink-soft">
              <tr className="border-b border-line">
                <td />
                <th scope="col" className="py-2 text-right font-normal">
                  Flagged
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Not flagged
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              <tr className="border-b border-line">
                <th scope="row" className="py-3 font-normal">
                  Has the condition
                </th>
                <td className="text-right">{matrix.truePositives}</td>
                <td className="text-right text-bad">
                  {matrix.falseNegatives} missed
                </td>
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="py-3 font-normal">
                  Does not have it
                </th>
                <td className="text-right text-bad">
                  {matrix.falsePositives} false alarms
                </td>
                <td className="text-right">{matrix.trueNegatives}</td>
              </tr>
            </tbody>
          </table>
          <dl className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm text-ink-soft">Sensitivity</dt>
              <dd className="text-2xl heading">
                {percent.format(sensitivityOf(matrix))}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-soft">Specificity</dt>
              <dd className="text-2xl heading">
                {percent.format(specificityOf(matrix))}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </DemoFrame>
  );
}
