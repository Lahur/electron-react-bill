import {useEffect, useRef, useState} from "react";
import PageMeta from "../../../components/common/PageMeta.tsx";
import PageBreadcrumb from "../../../components/common/PageBreadCrumb.tsx";
import {useAppDispatch, useAppSelector} from "../../../app/hooks";
import {resetBusinessEntityCheck} from "../../../slices/BusinessEntitySlice";
import OibForm from "../IntroForm/OibForm.tsx";
import BillDraftFormCard from "./BillDraftFormCard.tsx";

export default function BillDraftForm() {
    const dispatch = useAppDispatch();
    const business = useAppSelector((state) => state.businessEntity.checkResult);
    const checkedOib = useAppSelector((state) => state.businessEntity.checkedOib);
    const [saved, setSaved] = useState(false);
    // Remounts the OIB form, clearing its input, whenever the page starts over.
    const [formKey, setFormKey] = useState(0);
    const draftFormRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        return () => {
            dispatch(resetBusinessEntityCheck());
        };
    }, [dispatch]);

    useEffect(() => {
        if (business) {
            draftFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [business]);

    const startOver = (draftSaved: boolean) => {
        dispatch(resetBusinessEntityCheck());
        setFormKey((key) => key + 1);
        setSaved(draftSaved);
    };

    return <div>
        <PageMeta
            title="Nova skica računa | Tehnomodus administracija"
            description="Obrazac za izradu skice računa."
        />
        <PageBreadcrumb pageTitle="Nova skica računa" />
        <div className="flex justify-center">
            <div className="w-full max-w-md space-y-6">
                {saved && !business && (
                    <p role="status" className="text-sm text-success-600 dark:text-success-500">
                        Skica računa je spremljena.
                    </p>
                )}
                <OibForm key={formKey} onReset={() => startOver(false)} />
            </div>
        </div>
        {business && checkedOib && (
            <div ref={draftFormRef} className="flex justify-center mt-6">
                <div className="w-full max-w-2xl">
                    <BillDraftFormCard
                        key={checkedOib}
                        oib={checkedOib}
                        business={business}
                        onCancel={() => startOver(false)}
                        onSaved={() => startOver(true)}
                    />
                </div>
            </div>
        )}
    </div>
}
