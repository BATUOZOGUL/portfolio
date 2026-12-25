import { LAB_RESULTS } from "@/content/lab";

/** The bar shows the share of rounds that ended with wrong books. */
function Share({ wrong, rounds }: { wrong: number; rounds: number }) {
  return (
    <td className="py-4 pl-4 align-top sm:pl-8">
      <span className="tabular-nums">
        <span className={wrong ? "font-medium text-bad" : "text-good"}>
          {wrong}
        </span>{" "}
        <span className="text-ink-soft">of {rounds}</span>
      </span>
      <span
        aria-hidden
        className="mt-2 block h-2 w-full overflow-clip rounded-[2px] bg-line"
      >
        <span
          className="block h-full bg-bad"
          style={{ width: `${(wrong / rounds) * 100}%` }}
        />
      </span>
    </td>
  );
}

export function LabTable() {
  return (
    <table className="w-full text-left">
      <caption className="sr-only">Rounds that ended with wrong books</caption>
      <thead className="text-sm text-ink-soft">
        <tr className="border-b border-line">
          <th scope="col" className="pb-2 font-normal">
            Accident
          </th>
          <th
            scope="col"
            className="w-[27%] pb-2 pl-4 align-bottom font-normal sm:pl-8"
          >
            Wrong, usual way
          </th>
          <th
            scope="col"
            className="w-[27%] pb-2 pl-4 align-bottom font-normal sm:pl-8"
          >
            Wrong, ledger
          </th>
        </tr>
      </thead>
      <tbody>
        {LAB_RESULTS.map(({ accident, rounds, usualWrong, ledgerWrong }) => (
          <tr key={accident} className="border-b border-line">
            <th scope="row" className="py-4 align-top font-normal">
              {accident}
            </th>
            <Share wrong={usualWrong} rounds={rounds} />
            <Share wrong={ledgerWrong} rounds={rounds} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
