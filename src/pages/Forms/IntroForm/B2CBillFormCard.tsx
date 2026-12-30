import type {SubmitEvent} from "react";
import {useCallback, useState} from "react";
import {useNavigate} from "react-router";
import ComponentCard from "../../../components/common/ComponentCard.tsx";
import {Input} from "@/components/ui/input";
import {Textarea} from "@/components/ui/textarea";
import OptionSelect from "@/components/form/OptionSelect";
import DatePicker from "../../../components/form/date-picker.tsx";
import {Button} from "@/components/ui/button";
import {useAppDispatch, useAppSelector} from "../../../app/hooks";
import {resetBusinessEntityCheck} from "../../../slices/BusinessEntitySlice";
import {createBill, reviewBill} from "../../../slices/B2CBillSlice";
import type {F1BillRequest} from "../../../models/dto/F1BillRequest";
import type {BillReviewResponse} from "../../../models/dto/BillReviewResponse";
import {VatCategory} from "../../../models/enums/VatCategory";
import {F1TaxRate, f1TaxRateLabels} from "../../../models/enums/F1TaxRate";
import type {BillDraftResponse} from "../../../models/dto/BillDraftResponse";
import {billTimeFromDraft, pickerDefaults} from "./draftPrefill.ts";
import ReviewBill from "./ReviewBill.tsx";
import BillItemsEditor from "./BillItemsEditor.tsx";
import {useBillItems} from "./useBillItems.ts";
import FormField from "@/components/form/FormField";

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const taxRateOptions: { value: string; label: string }[] = Object.values(F1TaxRate).map(
    (value) => ({ value: String(value), label: f1TaxRateLabels[value] }),
);

interface B2CBillFormState {
    billDate: string;
    billTime: string;
    dueDate: string;
    note: string;
    buyerName: string;
    buyerAddress: string;
    buyerCity: string;
    buyerPostalCode: string;
    taxRate: string;
}

const initialFormState: B2CBillFormState = {
    billDate: "",
    billTime: "",
    dueDate: "",
    note: "",
    buyerName: "",
    buyerAddress: "",
    buyerCity: "",
    buyerPostalCode: "",
    taxRate: "",
};

function formFromDraft(draft: BillDraftResponse): B2CBillFormState {
    return {
        ...initialFormState,
        billDate: draft.billDate,
        billTime: billTimeFromDraft(draft),
        dueDate: draft.dueDate,
        buyerName: draft.clientName,
        buyerAddress: draft.clientAddress,
        buyerCity: draft.clientCity,
        buyerPostalCode: draft.clientPostalCode,
        taxRate: String(draft.vatCategory === VatCategory.Pdv25 ? F1TaxRate.Pdv25 : F1TaxRate.Pdv0),
    };
}

export default function B2CBillFormCard({
    draft,
    onCancel,
}: {
    /** Prefills the form; its client data is used instead of the checked business. */
    draft?: BillDraftResponse;
    onCancel: () => void;
}) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const business = useAppSelector((state) => state.businessEntity.checkResult);
    const checkedOib = useAppSelector((state) => state.businessEntity.checkedOib);
    const entity = draft ? undefined : business?.businessEntity;

    const [form, setForm] = useState<B2CBillFormState>(() => (draft ? formFromDraft(draft) : initialFormState));
    const [pickers, setPickers] = useState(() => pickerDefaults(form));
    const [errors, setErrors] = useState<Partial<Record<keyof B2CBillFormState, boolean>>>({});
    const billItems = useBillItems(draft?.items);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [pendingRequest, setPendingRequest] = useState<F1BillRequest | null>(null);
    const [billReview, setBillReview] = useState<BillReviewResponse | null>(null);

    const setField = useCallback(<K extends keyof B2CBillFormState>(field: K, value: B2CBillFormState[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleBillDateChange = useCallback((dates: Date[]) => {
        if (dates[0]) setField("billDate", toIsoDate(dates[0]));
    }, [setField]);

    const handleDueDateChange = useCallback((dates: Date[]) => {
        if (dates[0]) setField("dueDate", toIsoDate(dates[0]));
    }, [setField]);

    const handleBillTimeChange = useCallback((_dates: Date[], dateStr: string) => {
        setField("billTime", dateStr);
    }, [setField]);

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const newErrors: Partial<Record<keyof B2CBillFormState, boolean>> = {};
        if (!form.billDate) newErrors.billDate = true;
        if (!form.billTime) newErrors.billTime = true;
        if (!form.dueDate) newErrors.dueDate = true;
        if (!form.taxRate) newErrors.taxRate = true;
        if (!entity) {
            if (!form.buyerName) newErrors.buyerName = true;
            if (!form.buyerAddress) newErrors.buyerAddress = true;
            if (!form.buyerCity) newErrors.buyerCity = true;
            if (!form.buyerPostalCode) newErrors.buyerPostalCode = true;
        }

        const itemsValid = billItems.validate();

        if (Object.keys(newErrors).length > 0 || !itemsValid) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setSubmitError(null);
        setSubmitting(true);

        const request: F1BillRequest = {
            billDate: form.billDate,
            billTime: form.billTime,
            dueDate: form.dueDate,
            note: form.note || undefined,
            buyerOib: entity ? entity.oib : (draft?.clientOib ?? checkedOib ?? ""),
            buyerName: entity ? entity.name : form.buyerName,
            buyerAddress: entity ? entity.headquatersAddress : form.buyerAddress,
            buyerCity: entity ? entity.headquatersCity : form.buyerCity,
            buyerPostalCode: entity ? entity.headquatersZip : form.buyerPostalCode,
            taxRate: Number(form.taxRate) as F1TaxRate,
            items: billItems.toRequest(),
            draftId: draft?.id,
        };

        try {
            const review = await dispatch(reviewBill(request)).unwrap();
            setPendingRequest(request);
            setBillReview(review);
        } catch {
            setSubmitError("Pregled računa nije uspio. Pokušajte ponovno.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleBack = () => {
        // The review replaced the form, so the pickers start again from what was entered.
        setPickers(pickerDefaults(form));
        setPendingRequest(null);
        setBillReview(null);
        setSubmitError(null);
    };

    const handleConfirm = async () => {
        if (!pendingRequest) return;

        setSubmitError(null);
        setSubmitting(true);

        try {
            await dispatch(createBill(pendingRequest)).unwrap();
            dispatch(resetBusinessEntityCheck());
            navigate("/bills/outgoing/b2c");
        } catch {
            setSubmitError("Izrada računa nije uspjela. Pokušajte ponovno.");
        } finally {
            setSubmitting(false);
        }
    };

    if (billReview) {
        return (
            <ReviewBill
                billReview={billReview}
                onConfirm={handleConfirm}
                onBack={handleBack}
                submitting={submitting}
                submitError={submitError}
            />
        );
    }

    return (
        <ComponentCard title="Novi račun">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <DatePicker
                                id="billDate"
                                label="Datum računa"
                                placeholder="Odaberite datum računa"
                                defaultDate={pickers.billDate}
                                onChange={handleBillDateChange}
                                error={errors.billDate}
                            />
                            {errors.billDate && (
                                <p className="mt-1.5 text-xs text-error-500">Datum računa je obavezan.</p>
                            )}
                        </div>
                        <div>
                            <DatePicker
                                id="billTime"
                                label="Vrijeme računa"
                                placeholder="Odaberite vrijeme računa"
                                noCalendar
                                enableTime
                                defaultDate={pickers.billTime}
                                onChange={handleBillTimeChange}
                                error={errors.billTime}
                            />
                            {errors.billTime && (
                                <p className="mt-1.5 text-xs text-error-500">Vrijeme računa je obavezno.</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <DatePicker
                            id="dueDate"
                            label="Datum dospijeća"
                            placeholder="Odaberite datum dospijeća"
                            defaultDate={pickers.dueDate}
                            onChange={handleDueDateChange}
                            error={errors.dueDate}
                        />
                        {errors.dueDate && (
                            <p className="mt-1.5 text-xs text-error-500">Datum dospijeća je obavezan.</p>
                        )}
                    </div>

                    <FormField label="Napomena" htmlFor="note">
                        <Textarea
                            id="note"
                            value={form.note}
                            onChange={(e) => setField("note", e.target.value)}
                        />
                    </FormField>

                    {!entity && (
                        <>
                            <FormField label="Naziv kupca" htmlFor="buyerName" error={errors.buyerName ? "Naziv kupca je obavezan." : undefined}>
                                <Input
                                    type="text"
                                    id="buyerName"
                                    value={form.buyerName}
                                    onChange={(e) => setField("buyerName", e.target.value)}
                                    aria-invalid={errors.buyerName || undefined}
                                />
                            </FormField>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Adresa kupca" htmlFor="buyerAddress" error={errors.buyerAddress ? "Adresa kupca je obavezna." : undefined}>
                                    <Input
                                        type="text"
                                        id="buyerAddress"
                                        value={form.buyerAddress}
                                        onChange={(e) => setField("buyerAddress", e.target.value)}
                                        aria-invalid={errors.buyerAddress || undefined}
                                    />
                                </FormField>
                                <FormField label="Grad kupca" htmlFor="buyerCity" error={errors.buyerCity ? "Grad kupca je obavezan." : undefined}>
                                    <Input
                                        type="text"
                                        id="buyerCity"
                                        value={form.buyerCity}
                                        onChange={(e) => setField("buyerCity", e.target.value)}
                                        aria-invalid={errors.buyerCity || undefined}
                                    />
                                </FormField>
                            </div>
                            <FormField label="Poštanski broj kupca" htmlFor="buyerPostalCode" error={errors.buyerPostalCode ? "Poštanski broj kupca je obavezan." : undefined}>
                                <Input
                                    type="text"
                                    id="buyerPostalCode"
                                    value={form.buyerPostalCode}
                                    onChange={(e) => setField("buyerPostalCode", e.target.value)}
                                    aria-invalid={errors.buyerPostalCode || undefined}
                                />
                            </FormField>
                        </>
                    )}

                    <BillItemsEditor {...billItems} />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField label="Porezna stopa" htmlFor="taxRate" error={errors.taxRate ? "Porezna stopa je obavezna." : undefined}>
                            <OptionSelect
                                id="taxRate"
                                options={taxRateOptions}
                                value={form.taxRate}
                                placeholder="Odaberite poreznu stopu"
                                invalid={errors.taxRate}
                                onChange={(value) => setField("taxRate", value)}
                            />
                        </FormField>
                    </div>

                    {submitError && (
                        <p className="text-sm text-error-500">{submitError}</p>
                    )}

                    <div className="flex items-center gap-3">
                        <Button type="button" size="sm" variant="outline" onClick={onCancel} disabled={submitting}>
                            Odustani
                        </Button>
                        <Button type="submit" size="sm" className="ml-auto" disabled={submitting}>
                            Pregledaj
                        </Button>
                    </div>
                </div>
            </form>
        </ComponentCard>
    );
}
