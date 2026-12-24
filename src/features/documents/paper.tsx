import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import type { FieldKey, PrintedDocument } from "@/lib/documents/types";

interface PaperProps {
  document: PrintedDocument;
  /** The field being edited, which is marked on the paper as well. */
  activeField: FieldKey | null;
  isScanning: boolean;
}

/** A fictional document. It stays light in both themes, because it is paper. */
export function Paper({ document, activeField, isScanning }: PaperProps) {
  const { values } = document;

  function mark(key: FieldKey, content: ReactNode) {
    return (
      <span
        className={cn(
          "rounded-[2px] outline-offset-2 transition-[outline-color,background-color]",
          activeField === key
            ? "bg-[#b9f0e6] outline-2 outline-[#0f8f7f]"
            : "outline-2 outline-transparent",
        )}
      >
        {content}
      </span>
    );
  }

  return (
    <div className="relative mx-auto max-w-[30rem] overflow-clip rounded-tag bg-[#fbfcfd] p-6 text-[0.8125rem] leading-relaxed text-[#17202e] shadow-xl sm:p-9">
      {isScanning ? (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-full animate-[scan_1.7s_linear] bg-linear-to-b from-transparent from-90% to-[#0f8f7f]/35"
        />
      ) : null}
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-lg font-bold">
            {mark("supplier", values.supplier)}
          </p>
          {document.supplierAddress.map((line) => (
            <p key={line} className="text-[#55617a]">
              {line}
            </p>
          ))}
        </div>
        <p className="text-xl font-light">{document.title}</p>
      </div>

      <dl className="mt-8 grid grid-cols-[9rem_1fr] gap-y-1">
        <dt className="text-[#55617a]">Number</dt>
        <dd>{mark("documentNumber", values.documentNumber)}</dd>
        <dt className="text-[#55617a]">Date</dt>
        <dd>{mark("issueDate", formatDate(values.issueDate ?? ""))}</dd>
        {values.dueDate ? (
          <>
            <dt className="text-[#55617a]">Due date</dt>
            <dd>{mark("dueDate", formatDate(values.dueDate))}</dd>
          </>
        ) : null}
        {values.originalReference ? (
          <>
            <dt className="text-[#55617a]">Credits invoice</dt>
            <dd>{mark("originalReference", values.originalReference)}</dd>
          </>
        ) : null}
        <dt className="text-[#55617a]">Customer</dt>
        <dd>Example Dealership</dd>
      </dl>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr className="border-b-2 border-[#17202e]">
            <th className="py-1.5 font-semibold">Description</th>
            <th className="py-1.5 text-right font-semibold">Qty</th>
            <th className="py-1.5 text-right font-semibold">Price</th>
            <th className="py-1.5 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {document.lines.map((line) => (
            <tr key={line.description} className="border-b border-[#d5dbe5]">
              <td className="py-2 pr-2">{line.description}</td>
              <td className="py-2 text-right">{line.quantity}</td>
              <td className="py-2 pl-2 text-right">{line.unitPrice}</td>
              <td className="py-2 pl-2 text-right">{line.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-4 ml-auto grid w-52 grid-cols-[1fr_auto] gap-y-1 tabular-nums">
        <dt>Subtotal</dt>
        <dd className="text-right">
          {mark("subtotal", `€ ${values.subtotal}`)}
        </dd>
        <dt>VAT {mark("vatRate", values.vatRate)}</dt>
        <dd className="text-right">
          {mark("vatAmount", `€ ${values.vatAmount}`)}
        </dd>
        <dt className="border-t border-[#17202e] pt-1 font-bold">Total</dt>
        <dd className="border-t border-[#17202e] pt-1 text-right font-bold">
          {mark("total", `€ ${values.total}`)}
        </dd>
      </dl>

      <p className="mt-10 text-[#55617a]">{document.terms}</p>
      <p className="mt-1 text-[#55617a]">
        Fictional document for demonstration
      </p>
    </div>
  );
}
