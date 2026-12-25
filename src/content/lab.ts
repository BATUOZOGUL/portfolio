/**
 * Measured with the real program on 25 December 2026, PostgreSQL 18.7.
 * Copied from docs/lab-results.json in the payout-ledger repository.
 */
export const LAB_RESULTS = [
  {
    accident: "The same bank line is uploaded twice at the same moment",
    rounds: 200,
    usualWrong: 200,
    ledgerWrong: 0,
  },
  {
    accident: "Two people use one payment for two invoices",
    rounds: 200,
    usualWrong: 200,
    ledgerWrong: 0,
  },
  {
    accident: "An answer gets lost and the request is sent again",
    rounds: 200,
    usualWrong: 200,
    ledgerWrong: 0,
  },
  {
    accident: "The program is killed at a random moment",
    rounds: 40,
    usualWrong: 22,
    ledgerWrong: 0,
  },
] as const;
