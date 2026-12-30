import type {BillProfile} from "../enums/BillProfile";
import type {VatCategory} from "../enums/VatCategory";
import type {BillItemRequest} from "./BillItemRequest";

export interface BillReviewResponse {
  billNumber: string;
  /** Bill drafts have no profile. */
  profile?: BillProfile | null;
  billDate: string;
  billTime: string;
  dueDate: string;
  note?: string;
  orderNumber?: string;
  buyerOib: string;
  buyerName: string;
  buyerAddress: string;
  buyerCity: string;
  buyerPostalZone: string;
  baseAmount: number;
  taxAmount: number;
  totalAmount: number;
  pdvType: VatCategory;
  items: BillItemRequest[];
}