import {useNavigate, useParams} from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import {useAppSelector} from "../../app/hooks";
import {ADMINISTRATION_ROLES, hasAnyRole} from "../../app/roles";
import {useBillDraft} from "../../hooks/useBillDraft";
import ReviewBill from "../Forms/IntroForm/ReviewBill";

export default function BillDraftInfo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const canCreateBills = useAppSelector((state) => hasAnyRole(state.auth.user?.roles, ADMINISTRATION_ROLES));
  const { draft, failed } = useBillDraft(id);

  return (
    <>
      <PageMeta title="Skica računa | Tehnomodus administracija" description="Podaci o skici računa." />
      <PageBreadcrumb pageTitle="Skica računa" />
      {failed && <p role="alert" className="text-center text-sm text-error-500">Dohvat skice nije uspio.</p>}
      {draft && (
        <div className="mx-auto w-full max-w-2xl">
          <ReviewBill
            title="Skica računa"
            billType={draft.billType}
            billReview={{
              ...draft,
              billNumber: draft.fullBillId,
              orderNumber: draft.orderNumber ?? undefined,
              buyerOib: draft.clientOib,
              buyerName: draft.clientName,
              buyerAddress: draft.clientAddress,
              buyerCity: draft.clientCity,
              buyerPostalZone: draft.clientPostalCode,
              pdvType: draft.vatCategory,
            }}
            confirmLabel="Izradi račun"
            onConfirm={canCreateBills ? () => navigate(`/bills/draft/${draft.id}/create-bill`) : undefined}
            onBack={() => navigate("/bills/drafts")}
          />
        </div>
      )}
    </>
  );
}
