import {useNavigate, useParams} from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import {useBillDraft} from "../../hooks/useBillDraft";
import {BillType} from "../../models/enums/BillType";
import B2BBillFormCard from "./IntroForm/B2BBillFormCard";
import B2BReportFormCard from "./IntroForm/B2BReportFormCard";
import B2CBillFormCard from "./IntroForm/B2CBillFormCard";

/** The create form for the draft's bill type, prefilled from the draft. */
export default function BillFromDraft() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { draft, failed } = useBillDraft(id);

  const FormCard =
    draft?.billType === BillType.F1_BILL
      ? B2CBillFormCard
      : draft?.billType === BillType.F2_REPORT
        ? B2BReportFormCard
        : B2BBillFormCard;

  return (
    <>
      <PageMeta title="Novi račun iz skice | Tehnomodus administracija" description="Izrada računa iz skice." />
      <PageBreadcrumb pageTitle="Novi račun iz skice" />
      {failed && <p role="alert" className="text-center text-sm text-error-500">Dohvat skice nije uspio.</p>}
      {draft && (
        <div className="mx-auto w-full max-w-2xl space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Skica {draft.fullBillId}, OIB kupca {draft.clientOib}
          </p>
          <FormCard key={draft.id} draft={draft} onCancel={() => navigate("/bills/drafts")} />
        </div>
      )}
    </>
  );
}
