export const BillType = {
  F1_BILL: "F1_BILL",
  F2_BILL: "F2_BILL",
  F2_REPORT: "F2_REPORT",
  INGOING_BILL: "INGOING_BILL",
} as const;

export type BillType = (typeof BillType)[keyof typeof BillType];

export const billTypeLabels: Record<BillType, string> = {
  [BillType.F1_BILL]: "B2C račun",
  [BillType.F2_BILL]: "B2B račun",
  [BillType.F2_REPORT]: "B2B prijava",
  [BillType.INGOING_BILL]: "Ulazni račun",
};
