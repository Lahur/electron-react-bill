import type {BillType} from "../enums/BillType";
import type {DocumentStatus} from "../enums/DocumentStatus";

export interface BillStatusChangeResponse {
  id: string;
  systemId: number;
  fullBillId: string;
  /** "N/A" for changes recorded before the client name was tracked. */
  clientName: string;
  billType: BillType;
  /** Null when the bill had no status before the change. */
  oldStatus: DocumentStatus | null;
  /** Null when the change cleared the status. */
  newStatus: DocumentStatus | null;
  changedAt: string;
}
