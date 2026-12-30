import {useEffect, useState} from "react";
import {useNavigate} from "react-router";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import {Table, TableBody, TableCell, TableHeader, TableRow} from "../../components/ui/table";
import {Button} from "@/components/ui/button";
import {useAppSelector} from "../../app/hooks";
import {ADMINISTRATION_ROLES, hasAnyRole} from "../../app/roles";
import type {BillDraftResponse} from "../../models/dto/BillDraftResponse";
import {billTypeLabels} from "../../models/enums/BillType";
import {BillDraftService} from "../../services/BillDraftService";

const dateFormatter = new Intl.DateTimeFormat("hr-HR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate)).replace(/\s/g, "").replace(/\.$/, "");
}

export default function BillDrafts() {
  const navigate = useNavigate();
  const canCreateBills = useAppSelector((state) => hasAnyRole(state.auth.user?.roles, ADMINISTRATION_ROLES));
  const [drafts, setDrafts] = useState<BillDraftResponse[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    BillDraftService.getDrafts()
      .then((loaded) => active && setDrafts(loaded))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const columns = ["Račun", "Kupac", "Vrsta računa", "Datum računa", "Ukupan iznos", ...(canCreateBills ? ["Radnje"] : [])];

  return (
    <>
      <PageMeta title="Skice računa | Tehnomodus administracija" description="Popis skica računa." />
      <PageBreadcrumb pageTitle="Skice računa" />
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/3 sm:px-6">
        <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column} isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                    {column}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {drafts?.map((draft) => (
                <TableRow
                  key={draft.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/bills/draft/${draft.id}`)}
                >
                  <TableCell className="py-3 font-medium text-gray-800 text-theme-sm dark:text-white/90">
                    {draft.fullBillId}
                  </TableCell>
                  <TableCell className="py-3">
                    <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">{draft.clientName}</p>
                    <span className="text-gray-500 text-theme-xs dark:text-gray-400">{draft.clientOib}</span>
                  </TableCell>
                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {billTypeLabels[draft.billType]}
                  </TableCell>
                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {formatDate(draft.billDate)}
                  </TableCell>
                  <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
                    {draft.totalAmount.toFixed(2)}
                  </TableCell>
                  {canCreateBills && (
                    <TableCell className="py-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(`/bills/draft/${draft.id}/create-bill`);
                        }}
                      >
                        Izradi račun
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {drafts?.length === 0 && (
            <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">Nema spremljenih skica.</p>
          )}
          {failed && (
            <p role="alert" className="py-6 text-center text-sm text-error-500">
              Dohvat skica nije uspio. Pokušajte ponovno.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
