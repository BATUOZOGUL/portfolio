/** Figures from the README and the results folder of the thesis repository. */
const COMPARISONS = [
  {
    task: "Truck failures",
    model: "Support vector machine",
    measure: "Average precision",
    without: "0.6074",
    withExtra: "0.6393",
  },
  {
    task: "Game outcomes",
    model: "Support vector machine",
    measure: "ROC AUC",
    without: "0.7538",
    withExtra: "0.7534",
  },
  {
    task: "Game outcomes",
    model: "Student that learns from a teacher",
    measure: "ROC AUC",
    without: "0.7759",
    withExtra: "0.7763",
  },
];

export function ThesisResults() {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">
        Test scores without and with privileged information
      </caption>
      <thead className="text-sm text-ink-soft">
        <tr className="border-b border-line">
          <th scope="col" className="pb-2 align-bottom font-normal">
            Comparison
          </th>
          <th
            scope="col"
            className="w-[22%] pb-2 pl-4 align-bottom font-normal"
          >
            Without extra information
          </th>
          <th
            scope="col"
            className="w-[22%] pb-2 pl-4 align-bottom font-normal"
          >
            With it, while training
          </th>
        </tr>
      </thead>
      <tbody>
        {COMPARISONS.map(({ task, model, measure, without, withExtra }) => (
          <tr key={`${task}, ${model}`} className="border-b border-line">
            <th scope="row" className="py-4 align-top font-normal">
              {task}
              <span className="block text-sm text-ink-soft">
                {model}, {measure}
              </span>
            </th>
            <td className="py-4 pl-4 align-top tabular-nums">{without}</td>
            <td className="py-4 pl-4 align-top tabular-nums">{withExtra}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
