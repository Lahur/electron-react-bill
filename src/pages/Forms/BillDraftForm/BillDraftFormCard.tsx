import type {SubmitEvent} from "react";
import {useCallback, useState} from "react";
import ComponentCard from "../../../components/common/ComponentCard.tsx";
import {Input} from "@/components/ui/input";
import {Checkbox} from "@/components/ui/checkbox";
import {Field, FieldLabel} from "@/components/ui/field";
import {Button} from "@/components/ui/button";
import OptionSelect from "@/components/form/OptionSelect";
import FormField from "@/components/form/FormField";
import DatePicker from "../../../components/form/date-picker.tsx";
import type {BillDraftRequest} from "../../../models/dto/BillDraftRequest";
import type {BillDraftReviewResponse} from "../../../models/dto/BillDraftReviewResponse";
import type {BusinessCheckResponse} from "../../../models/dto/BusinessCheckResponse";
import {VatCategory, vatCategoryLabels} from "../../../models/enums/VatCategory";
import {BillDraftService} from "../../../services/BillDraftService";
import BillItemsEditor from "../IntroForm/BillItemsEditor.tsx";
import ReviewBill from "../IntroForm/ReviewBill.tsx";
import {useBillItems} from "../IntroForm/useBillItems.ts";

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const vatCategoryOptions: { value: VatCategory; label: string }[] = Object.values(VatCategory).map(
    (value) => ({ value, label: vatCategoryLabels[value] }),
);

interface BillDraftFormState {
    fullBillId: string;
    report: boolean;
    clientName: string;
    clientAddress: string;
    clientCity: string;
    clientPostalCode: string;
    billDate: string;
    billTime: string;
    dueDate: string;
    orderNumber: string;
    vatCategory: VatCategory | "";
}

export default function BillDraftFormCard({
    oib,
    business,
    onCancel,
    onSaved,
}: {
    oib: string;
    business: BusinessCheckResponse;
    onCancel: () => void;
    onSaved: () => void;
}) {
    const entity = business.businessEntity;
    const publishedOnAms = business.amsCheckResponse.publishedOnAms ?? false;

    const [form, setForm] = useState<BillDraftFormState>(() => ({
        fullBillId: "",
        report: false,
        clientName: entity?.name ?? "",
        clientAddress: entity?.headquatersAddress ?? "",
        clientCity: entity?.headquatersCity ?? "",
        clientPostalCode: entity?.headquatersZip ?? "",
        billDate: "",
        billTime: "",
        dueDate: "",
        orderNumber: "",
        vatCategory: "",
    }));
    const billItems = useBillItems();
    const [errors, setErrors] = useState<Partial<Record<keyof BillDraftFormState, boolean>>>({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [pending, setPending] = useState<{ request: BillDraftRequest; response: BillDraftReviewResponse } | null>(null);

    const setField = useCallback(<K extends keyof BillDraftFormState>(field: K, value: BillDraftFormState[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleBillDateChange = useCallback((dates: Date[]) => {
        setField("billDate", dates[0] ? toIsoDate(dates[0]) : "");
    }, [setField]);

    const handleDueDateChange = useCallback((dates: Date[]) => {
        setField("dueDate", dates[0] ? toIsoDate(dates[0]) : "");
    }, [setField]);

    const handleBillTimeChange = useCallback((_dates: Date[], dateStr: string) => {
        setField("billTime", dateStr);
    }, [setField]);

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const { report, vatCategory, orderNumber, ...requiredTexts } = form;
        const newErrors: Partial<Record<keyof BillDraftFormState, boolean>> = {};
        for (const [field, value] of Object.entries(requiredTexts)) {
            if (!value.trim()) newErrors[field as keyof typeof requiredTexts] = true;
        }
        if (!vatCategory) newErrors.vatCategory = true;

        const itemsValid = billItems.validate();

        setErrors(newErrors);
        if (!vatCategory || Object.keys(newErrors).length > 0 || !itemsValid) return;

        setSubmitError(null);
        setSubmitting(true);

        const request: BillDraftRequest = {
            clientOib: oib,
            report,
            clientName: form.clientName.trim(),
            clientAddress: form.clientAddress.trim(),
            clientCity: form.clientCity.trim(),
            clientPostalCode: form.clientPostalCode.trim(),
            fullBillId: form.fullBillId.trim(),
            orderNumber: orderNumber.trim() || undefined,
            vatCategory,
            billDate: form.billDate,
            billTime: form.billTime,
            dueDate: form.dueDate,
            items: billItems.toRequest(),
        };

        try {
            const response = await BillDraftService.reviewDraft(request);
            setPending({ request, response });
        } catch {
            setSubmitError("Pregled skice nije uspio. Pokušajte ponovno.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleBack = () => {
        setPending(null);
        setSubmitError(null);
    };

    const handleConfirm = async () => {
        if (!pending) return;

        setSubmitError(null);
        setSubmitting(true);

        try {
            await BillDraftService.createDraft(pending.request);
            onSaved();
        } catch {
            setSubmitError("Spremanje skice nije uspjelo. Pokušajte ponovno.");
            setSubmitting(false);
        }
    };

    return (
        <>
            {pending && (
                <ReviewBill
                    title="Pregled skice računa"
                    billType={pending.response.billType}
                    billReview={pending.response.review}
                    onConfirm={handleConfirm}
                    onBack={handleBack}
                    submitting={submitting}
                    submitError={submitError}
                />
            )}
            {/* Only hidden during the review: the date pickers would lose their values if unmounted. */}
            <div className={pending ? "hidden" : undefined}>
                <ComponentCard title="Podaci za skicu računa">
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Broj računa" htmlFor="fullBillId" error={errors.fullBillId ? "Broj računa je obavezan." : undefined}>
                                    <Input
                                        type="text"
                                        id="fullBillId"
                                        placeholder="npr. 140/1/1"
                                        maxLength={255}
                                        value={form.fullBillId}
                                        onChange={(e) => setField("fullBillId", e.target.value)}
                                        aria-invalid={errors.fullBillId || undefined}
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <DatePicker
                                        id="billDate"
                                        label="Datum računa"
                                        placeholder="Odaberite datum računa"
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
                                        onChange={handleBillTimeChange}
                                        error={errors.billTime}
                                    />
                                    {errors.billTime && (
                                        <p className="mt-1.5 text-xs text-error-500">Vrijeme računa je obavezno.</p>
                                    )}
                                </div>
                                <div>
                                    <DatePicker
                                        id="dueDate"
                                        label="Datum dospijeća"
                                        placeholder="Odaberite datum dospijeća"
                                        onChange={handleDueDateChange}
                                        error={errors.dueDate}
                                    />
                                    {errors.dueDate && (
                                        <p className="mt-1.5 text-xs text-error-500">Datum dospijeća je obavezan.</p>
                                    )}
                                </div>
                            </div>

                            <FormField label="Naziv kupca" htmlFor="clientName" error={errors.clientName ? "Naziv kupca je obavezan." : undefined}>
                                <Input
                                    type="text"
                                    id="clientName"
                                    maxLength={255}
                                    value={form.clientName}
                                    onChange={(e) => setField("clientName", e.target.value)}
                                    aria-invalid={errors.clientName || undefined}
                                />
                            </FormField>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Adresa kupca" htmlFor="clientAddress" error={errors.clientAddress ? "Adresa kupca je obavezna." : undefined}>
                                    <Input
                                        type="text"
                                        id="clientAddress"
                                        maxLength={255}
                                        value={form.clientAddress}
                                        onChange={(e) => setField("clientAddress", e.target.value)}
                                        aria-invalid={errors.clientAddress || undefined}
                                    />
                                </FormField>
                                <FormField label="Grad kupca" htmlFor="clientCity" error={errors.clientCity ? "Grad kupca je obavezan." : undefined}>
                                    <Input
                                        type="text"
                                        id="clientCity"
                                        maxLength={255}
                                        value={form.clientCity}
                                        onChange={(e) => setField("clientCity", e.target.value)}
                                        aria-invalid={errors.clientCity || undefined}
                                    />
                                </FormField>
                            </div>
                            <FormField label="Poštanski broj kupca" htmlFor="clientPostalCode" error={errors.clientPostalCode ? "Poštanski broj kupca je obavezan." : undefined}>
                                <Input
                                    type="text"
                                    id="clientPostalCode"
                                    maxLength={20}
                                    value={form.clientPostalCode}
                                    onChange={(e) => setField("clientPostalCode", e.target.value)}
                                    aria-invalid={errors.clientPostalCode || undefined}
                                />
                            </FormField>

                            <BillItemsEditor {...billItems} />

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Kategorija PDV-a" htmlFor="vatCategory" error={errors.vatCategory ? "Kategorija PDV-a je obavezna." : undefined}>
                                    <OptionSelect
                                        id="vatCategory"
                                        options={vatCategoryOptions}
                                        value={form.vatCategory}
                                        placeholder="Odaberite kategoriju PDV-a"
                                        invalid={errors.vatCategory}
                                        onChange={(value) => setField("vatCategory", value)}
                                    />
                                </FormField>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormField label="Narudžbenica" htmlFor="orderNumber">
                                    <Input
                                        type="text"
                                        id="orderNumber"
                                        maxLength={255}
                                        value={form.orderNumber}
                                        onChange={(e) => setField("orderNumber", e.target.value)}
                                    />
                                </FormField>
                            </div>

                            {!publishedOnAms && (
                                <Field orientation="horizontal" className="w-auto">
                                    <Checkbox
                                        id="report"
                                        checked={form.report}
                                        onCheckedChange={(checked) => setField("report", checked)}
                                    />
                                    <FieldLabel htmlFor="report">Prijava</FieldLabel>
                                </Field>
                            )}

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
            </div>
        </>
    );
}
