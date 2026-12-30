import {useEffect, useState} from "react";
import type {BillDraftResponse} from "../models/dto/BillDraftResponse";
import {BillDraftService} from "../services/BillDraftService";

/** Loads one draft; `draft` stays null until it has arrived. */
export function useBillDraft(id: string | undefined) {
  const [draft, setDraft] = useState<BillDraftResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    BillDraftService.getDraft(id)
      .then((loaded) => active && setDraft(loaded))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [id]);

  return { draft, failed };
}
