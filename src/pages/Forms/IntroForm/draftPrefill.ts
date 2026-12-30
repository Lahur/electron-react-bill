import type {BillDraftResponse} from "../../../models/dto/BillDraftResponse";

/**
 * The bill number for forms that take only its first part and always issue "<number>/1/1". Empty for any other
 * format, so the draft's number is never silently turned into a different one.
 */
export function billIdFromDraft({ fullBillId }: BillDraftResponse): string {
    return /^(\d+)(\/1\/1)?$/.exec(fullBillId.trim())?.[1] ?? "";
}

/** The backend sends times with seconds; the forms use HH:mm. */
export function billTimeFromDraft({ billTime }: BillDraftResponse): string {
    return billTime.slice(0, 5);
}

/** Initial values for the date pickers, which keep their own state and read these only when they are mounted. */
export function pickerDefaults(form: { billDate: string; billTime: string; dueDate: string }) {
    const toDate = (isoDate: string) => (isoDate ? new Date(`${isoDate}T00:00`) : undefined);
    return { billDate: toDate(form.billDate), billTime: form.billTime || undefined, dueDate: toDate(form.dueDate) };
}
