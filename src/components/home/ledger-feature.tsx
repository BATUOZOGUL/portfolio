import Link from "next/link";
import { LabTable } from "@/components/project/lab-table";
import { buttonClass } from "@/components/ui/button";
import { getProject } from "@/content/projects";

export function LedgerFeature() {
  const { slug, repository } = getProject("payout-ledger");
  return (
    <div>
      <LabTable />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/demo/${slug}`} className={buttonClass()}>
          Cause the collision yourself
        </Link>
        <Link href={`/projects/${slug}`} className={buttonClass("secondary")}>
          How it stays right
        </Link>
        {repository ? (
          <a href={repository} className={buttonClass("quiet")}>
            Code on GitHub
          </a>
        ) : null}
      </div>
    </div>
  );
}
