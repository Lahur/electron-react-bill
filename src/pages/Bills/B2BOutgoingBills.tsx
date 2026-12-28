import {useEffect} from "react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import BillTableRow from "../../components/bills/BillTableRow";
import BillsFilterToolbar from "../../components/bills/BillsFilterToolbar";
import {Table, TableBody, TableCell, TableHeader, TableRow} from "../../components/ui/table";
import {useAppDispatch, useAppSelector} from "../../app/hooks";
import {fetchBillsFilter, fetchOutgoingBills} from "../../slices/B2BBillSlice";
import {BillReportType} from "../../models/enums/BillReportType";

export default function B2BOutgoingBills() {
  const dispatch = useAppDispatch();
  const bills = useAppSelector((state) => state.b2b.bills);

  useEffect(() => {
    dispatch(fetchOutgoingBills());
  }, [dispatch]);

  return (
    <>
      <PageMeta
        title="B2B izlazni računi | Tehnomodus administracija"
        description="Popis izlaznih B2B (F2) računa."
      />
      <PageBreadcrumb pageTitle="B2B izlazni računi" />
      <div className="flex flex-col gap-5">
        <BillsFilterToolbar
          onApply={(params) => dispatch(fetchBillsFilter(params))}
          onReset={() => dispatch(fetchOutgoingBills())}
        />

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/3 sm:px-6">
          <div className="max-w-full overflow-x-auto">
          <Table>
            <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
              <TableRow>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Račun
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Kupac
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Datum računa
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Ukupan iznos
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Status
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Poslano
                </TableCell>
                <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Radnje
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {bills.map((bill) => (
                <BillTableRow
                  key={bill.systemId}
                  bill={bill}
                  detailsPath="/bills/f2"
                  reportType={BillReportType.F2_OUTGOING}
                  idField="systemId"
                />
              ))}
            </TableBody>
          </Table>
          </div>
        </div>
      </div>
    </>
  );
}