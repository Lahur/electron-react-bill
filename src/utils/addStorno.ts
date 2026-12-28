import type {BillResponse} from "../models/dto/BillResponse";

/** Adds a newly created storno to the list, moving the bill it cancels under it. */
export function addStorno(bills: BillResponse[], storno: BillResponse): BillResponse[] {
  // Bill numbers restart every year; a storno has the same date as the bill it cancels.
  const isCancelled = (bill: BillResponse) =>
    bill.fullBillId === storno.cancelsBillId && bill.billDate.slice(0, 4) === storno.billDate.slice(0, 4);
  const cancelled = bills.find(isCancelled);
  if (!cancelled) return [...bills, storno];
  return [
    ...bills.filter((bill) => !isCancelled(bill)),
    { ...storno, cancelledBill: { ...cancelled, cancelledByBillId: storno.fullBillId } },
  ];
}
