import {useState} from "react";
import {useNavigate} from "react-router";
import {Badge} from "@/components/ui/badge";
import {TableCell, TableRow} from "@/components/ui/table";
import {ChevronDownIcon, DocsIcon} from "@/icons";
import {cn} from "@/utils";
import {useAppDispatch, useAppSelector} from "../../app/hooks";
import type {BillResponse} from "../../models/dto/BillResponse";
import type {BillReportType} from "../../models/enums/BillReportType";
import type {DocumentStatus} from "../../models/enums/DocumentStatus";
import {documentStatusLabels} from "../../models/enums/DocumentStatus";
import {toggleReportItem} from "../../slices/DocumentSlice";

const statusColor: Record<DocumentStatus, "success" | "warning" | "error" | "info"> = {
  NaCekanju: "warning",
  NaSlanju: "warning",
  Poslan: "info",
  Isporucen: "success",
  Odobren: "success",
  Odbijen: "error",
  PlacenUPotpunosti: "success",
  ParcijalnoPlacen: "warning",
  NeuspjesnaIsporuka: "error",
};

const dateFormatter = new Intl.DateTimeFormat("hr-HR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate)).replace(/\s/g, "").replace(/\.$/, "");
}

function formatAmount(amount: number): string {
  return amount.toFixed(2);
}

interface BillTableRowProps {
  bill: BillResponse;
  /** Path of the details page, without the bill id. */
  detailsPath: string;
  reportType: BillReportType;
  /** The id the details page and document sending use for this kind of bill. */
  idField: "id" | "systemId";
  isNested?: boolean;
}

/** A bill's table row. A storno can be expanded to show the bill it cancels in a row below. */
export default function BillTableRow({
  bill,
  detailsPath,
  reportType,
  idField,
  isNested = false,
}: BillTableRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const billId = bill[idField];
  const isSelected = useAppSelector((state) => state.document.reportItems.some((item) => item.id === billId));
  const { cancelledBill, cancelsBillId, cancelledByBillId } = bill;

  return (
    <>
      <TableRow
        className={cn("cursor-pointer", isNested && "bg-gray-50 dark:bg-white/3")}
        onClick={() => navigate(`${detailsPath}/${billId}`)}
      >
        <TableCell
          className={cn(
            "py-3 pe-4 font-medium text-gray-800 text-theme-sm dark:text-white/90",
            isNested && "ps-6",
          )}
        >
          <div className="flex items-center gap-2 whitespace-nowrap">
            {bill.fullBillId}
            {cancelsBillId && (
              <Badge size="sm" color="error" title={`Storno računa ${cancelsBillId}`}>
                Storno
              </Badge>
            )}
            {cancelledByBillId && (
              <Badge size="sm" color="gray" title={`Storniran računom ${cancelledByBillId}`}>
                Storniran
              </Badge>
            )}
            {cancelledBill && (
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-label={
                  isExpanded
                    ? `Sakrij stornirani račun ${cancelledBill.fullBillId}`
                    : `Prikaži stornirani račun ${cancelledBill.fullBillId}`
                }
                onClick={(event) => {
                  event.stopPropagation();
                  setIsExpanded(!isExpanded);
                }}
                className="flex size-7 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-5 transition-transform duration-200",
                    isExpanded && "rotate-180 text-brand-500",
                  )}
                />
              </button>
            )}
          </div>
        </TableCell>
        <TableCell className="py-3">
          <div>
            <p className="font-medium text-gray-800 text-theme-sm dark:text-white/90">{bill.clientName}</p>
            <span className="text-gray-500 text-theme-xs dark:text-gray-400">{bill.clientOib}</span>
          </div>
        </TableCell>
        <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
          {formatDate(bill.billDate)}
        </TableCell>
        <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
          {!cancelledBill && formatAmount(bill.totalAmount)}
        </TableCell>
        <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">
          <Badge size="sm" color={statusColor[bill.documentStatus]}>
            {documentStatusLabels[bill.documentStatus]}
          </Badge>
        </TableCell>
        <TableCell className="py-3 text-gray-500 text-theme-sm dark:text-gray-400">{bill.sentCount}</TableCell>
        <TableCell className="py-3">
          <button
            type="button"
            aria-label="Označi za slanje dokumenta"
            onClick={(event) => {
              event.stopPropagation();
              dispatch(toggleReportItem({ id: billId, billId: bill.fullBillId, type: reportType }));
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
              isSelected
                ? "border-brand-500 bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400"
                : "border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-white/3 dark:hover:text-gray-200"
            }`}
          >
            <DocsIcon className="h-5 w-5" />
          </button>
        </TableCell>
      </TableRow>
      {cancelledBill && isExpanded && (
        <BillTableRow
          bill={cancelledBill}
          detailsPath={detailsPath}
          reportType={reportType}
          idField={idField}
          isNested
        />
      )}
    </>
  );
}
