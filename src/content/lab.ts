import results from "./lab-results.json";

/**
 * Measured with the real program. The JSON file is an unchanged copy of
 * docs/lab-results.json in the payout-ledger repository.
 */
const ACCIDENTS: Record<string, string> = {
  same_file_twice: "The same bank line is uploaded twice at the same moment",
  two_people_one_payment: "Two people use one payment for two invoices",
  lost_answer: "An answer gets lost and the request is sent again",
  killed: "The program is killed at a random moment",
};

export const LAB_RESULTS = results.accidents.map(
  ({ name, rounds, usual_wrong, ledger_wrong }) => ({
    accident: ACCIDENTS[name],
    rounds,
    usualWrong: usual_wrong,
    ledgerWrong: ledger_wrong,
  }),
);

export const LAB_SETUP = {
  measuredOn: results.measured_on,
  postgres: results.postgres,
  rounds: LAB_RESULTS.reduce((total, { rounds }) => total + rounds, 0),
  source:
    "https://github.com/BATUOZOGUL/payout-ledger/blob/main/docs/lab-results.json",
};
