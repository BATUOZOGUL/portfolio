import { describe, expect, it } from "vitest";
import { INITIAL_REGISTER, SCENARIOS } from "./scenarios";
import type { ExtractedDocument, FieldKey } from "./types";
import { validateDocument } from "./validate";

function extractedFrom(scenarioId: string): ExtractedDocument {
  const scenario = SCENARIOS.find(({ id }) => id === scenarioId);
  if (!scenario) throw new Error(`No scenario ${scenarioId}`);
  return scenario.extracted;
}

function failedChecks(document: ExtractedDocument): string[] {
  return validateDocument(document, INITIAL_REGISTER)
    .filter((check) => !check.passed)
    .map((check) => check.id);
}

function correct(
  document: ExtractedDocument,
  changes: Partial<Record<FieldKey, string>>,
): ExtractedDocument {
  const fields = { ...document.fields };
  for (const [key, value] of Object.entries(changes)) {
    fields[key as FieldKey] = { value, confidence: 1, isConfirmed: true };
  }
  return { ...document, fields };
}

describe("validateDocument", () => {
  it.each([
    ["correct", []],
    ["duplicate", ["duplicate"]],
    ["missing", ["required"]],
    ["total", ["total"]],
    ["credit", []],
    ["low-confidence", ["confidence"]],
  ])("scenario %s fails exactly %j", (scenarioId, expected) => {
    expect(failedChecks(extractedFrom(scenarioId))).toEqual(expected);
  });

  it("passes once a visitor corrects the document", () => {
    expect(
      failedChecks(
        correct(extractedFrom("missing"), { dueDate: "2026-12-12" }),
      ),
    ).toEqual([]);
    expect(
      failedChecks(correct(extractedFrom("total"), { total: "653,40" })),
    ).toEqual([]);
    expect(
      failedChecks(
        correct(extractedFrom("low-confidence"), {
          documentNumber: "TC-3381",
          issueDate: "2026-11-17",
        }),
      ),
    ).toEqual([]);
  });

  it("recognises a duplicate that is written differently", () => {
    const document = correct(extractedFrom("correct"), {
      documentNumber: "np 871",
    });
    expect(failedChecks(document)).toEqual(["duplicate"]);
  });

  it("requires a credit note to name the original invoice", () => {
    const document = correct(extractedFrom("credit"), {
      originalReference: "",
    });
    expect(failedChecks(document)).toEqual(["required"]);
  });

  it("reports unreadable values instead of guessing", () => {
    expect(
      failedChecks(correct(extractedFrom("correct"), { total: "72x" })),
    ).toEqual(["total"]);
    expect(
      failedChecks(correct(extractedFrom("correct"), { vatRate: "" })),
    ).toEqual(["required", "vat"]);
    expect(
      failedChecks(
        correct(extractedFrom("correct"), { issueDate: "2026-02-30" }),
      ),
    ).toEqual(["required"]);
  });
});
