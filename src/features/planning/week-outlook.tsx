import { formatDate } from "@/lib/dates";
import {
  arrivalsPerWeek,
  type OrderPlan,
  type Outlook,
} from "@/lib/planning/order";
import { type PlannedPart, weekStart } from "@/lib/planning/parts";

/** "7 Dec", without the year. */
export function weekLabel(week: number): string {
  return formatDate(weekStart(week)).split(" ").slice(0, 2).join(" ");
}

function formatRisk(share: number): string {
  if (share > 0 && share < 0.01) return "under 1%";
  return `${Math.round(share * 100)}%`;
}

function Risk({ share, color }: { share: number; color: string }) {
  return (
    <td className="w-[29%] py-2 pl-3 align-top sm:pl-5">
      <span className="tabular-nums">{formatRisk(share)}</span>
      <span
        aria-hidden
        className="mt-1 block h-1.5 w-full overflow-clip rounded-[2px] bg-line"
      >
        <span
          className="block h-full rounded-r-[2px] transition-[width] duration-200"
          style={{ width: `${share * 100}%`, background: color }}
        />
      </span>
    </td>
  );
}

interface WeekOutlookProps {
  part: PlannedPart;
  plan: OrderPlan;
  delayWeeks: number;
  quantity: number;
  without: Outlook;
  withOrder: Outlook;
}

/** The chance of an empty shelf in every week, next to what arrives. */
export function WeekOutlook({
  part,
  plan,
  delayWeeks,
  quantity,
  without,
  withOrder,
}: WeekOutlookProps) {
  const arrivals = arrivalsPerWeek(part.incoming, delayWeeks, plan.weeks);

  return (
    <table className="w-full text-left text-sm">
      <caption className="mb-2 text-left text-ink-soft">
        Chance that a piece is missing, per week
      </caption>
      <thead className="text-ink-soft">
        <tr className="border-b border-line">
          <th scope="col" className="pb-2 align-bottom font-normal">
            Week of
          </th>
          <th scope="col" className="pb-2 pl-3 align-bottom font-normal">
            Arrives
          </th>
          <th
            scope="col"
            className="pb-2 pl-3 align-bottom font-normal sm:pl-5"
          >
            Without order
          </th>
          <th
            scope="col"
            className="pb-2 pl-3 align-bottom font-normal sm:pl-5"
          >
            With order
          </th>
        </tr>
      </thead>
      <tbody>
        {arrivals.map((arriving, week) => {
          const ordered = week === plan.arrivalWeek ? quantity : 0;
          return (
            <tr key={week} className="border-b border-line">
              <th
                scope="row"
                className="py-2 align-top font-normal whitespace-nowrap"
              >
                {weekLabel(week)}
              </th>
              <td className="py-2 pl-3 align-top tabular-nums">
                {arriving > 0 ? (
                  <span className="block">+{arriving}</span>
                ) : null}
                {ordered > 0 ? (
                  <span className="block font-medium text-accent">
                    +{ordered} new
                  </span>
                ) : null}
              </td>
              <Risk share={without.risks[week]} color="var(--series-3)" />
              <Risk share={withOrder.risks[week]} color="var(--series-1)" />
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
