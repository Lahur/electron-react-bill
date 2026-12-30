import type {BillType} from "../enums/BillType";
import type {BillReviewResponse} from "./BillReviewResponse";

export interface BillDraftReviewResponse {
  billType: BillType;
  review: BillReviewResponse;
}
