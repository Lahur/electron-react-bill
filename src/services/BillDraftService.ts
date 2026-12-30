import type {BillDraftRequest} from "../models/dto/BillDraftRequest";
import type {BillDraftResponse} from "../models/dto/BillDraftResponse";
import type {BillDraftReviewResponse} from "../models/dto/BillDraftReviewResponse";
import {createApiClient} from "./httpClient";

const billDraftApi = createApiClient("/bill/draft");

export const BillDraftService = {
  async getDrafts(): Promise<BillDraftResponse[]> {
    const response = await billDraftApi.get<BillDraftResponse[]>("");
    return response.data;
  },

  async getDraft(id: string): Promise<BillDraftResponse> {
    const response = await billDraftApi.get<BillDraftResponse>(`/${id}`);
    return response.data;
  },

  async createDraft(request: BillDraftRequest): Promise<BillDraftResponse> {
    const response = await billDraftApi.post<BillDraftResponse>("", request);
    return response.data;
  },

  async reviewDraft(request: BillDraftRequest): Promise<BillDraftReviewResponse> {
    const response = await billDraftApi.post<BillDraftReviewResponse>("/review", request);
    return response.data;
  },
};

export default BillDraftService;
