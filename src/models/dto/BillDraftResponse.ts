import type {BillType} from "../enums/BillType";
import type {VatCategory} from "../enums/VatCategory";
import type {BillItemRequest} from "./BillItemRequest";

export interface BillDraftResponse {
  id: string;
  billType: BillType;
  clientOib: string;
  clientName: string;
  clientAddress: string;
  clientCity: string;
  clientPostalCode: string;
  fullBillId: string;
  orderNumber: string | null;
  vatCategory: VatCategory;
  billDate: string;
  billTime: string;
  dueDate: string;
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
  items: BillItemRequest[];
}
