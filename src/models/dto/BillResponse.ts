import type {DocumentStatus} from "../enums/DocumentStatus";
import type {BillType} from "../enums/BillType";

export interface BillResponse {
  id: string;
  systemId: number;
  fullBillId: string;
  clientName: string;
  clientOib: string;
  billDate: string;
  totalAmount: number;
  documentStatus: DocumentStatus;
  billType: BillType;
  sentCount: number;
  /** On a storno, the number of the bill it cancels. */
  cancelsBillId?: string | null;
  /** On a cancelled bill, the number of its storno. */
  cancelledByBillId?: string | null;
  /** On a storno, the bill it cancels; that bill is then not listed on its own. */
  cancelledBill?: BillResponse | null;
}