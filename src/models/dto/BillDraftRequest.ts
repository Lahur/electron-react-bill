import type {VatCategory} from "../enums/VatCategory";
import type {BillItemRequest} from "./BillItemRequest";

/** The backend determines the bill type from the OIB. */
export interface BillDraftRequest {
  clientOib: string;
  /** Ignored by the backend for clients published on AMS. */
  report?: boolean;
  clientName: string;
  clientAddress: string;
  clientCity: string;
  clientPostalCode: string;
  fullBillId: string;
  orderNumber?: string;
  vatCategory: VatCategory;
  billDate: string;
  billTime: string;
  dueDate: string;
  items: BillItemRequest[];
}
