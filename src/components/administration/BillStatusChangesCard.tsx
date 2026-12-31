import {useEffect} from "react";
import {Link} from "react-router";
import {Badge} from "@/components/ui/badge";
import {useAppDispatch, useAppSelector} from "../../app/hooks";
import {fetchStatusChanges} from "../../features/dashboard/dashboardSlice";
import type {BillStatusChangeResponse} from "../../models/dto/BillStatusChangeResponse";
import {BillReportType, billReportTypeLabels} from "../../models/enums/BillReportType";
import type {BillType} from "../../models/enums/BillType";
import type {DocumentStatus} from "../../models/enums/DocumentStatus";
import {documentStatusLabels} from "../../models/enums/DocumentStatus";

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

const billTypeLabels: Record<BillType, string> = {
  F1_BILL: billReportTypeLabels[BillReportType.F1_OUTGOING],
  F2_BILL: billReportTypeLabels[BillReportType.F2_OUTGOING],
  F2_REPORT: billReportTypeLabels[BillReportType.F2_REPORT],
  INGOING_BILL: billReportTypeLabels[BillReportType.INGOING],
};

const dateTimeFormatter = new Intl.DateTimeFormat("hr-HR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

function billPath({ billType, systemId }: BillStatusChangeResponse): string {
  switch (billType) {
    case "F1_BILL":
      return `/bills/f1/${systemId}`;
    case "F2_BILL":
      return `/bills/f2/${systemId}`;
    case "INGOING_BILL":
      return `/bills/ingoing/${systemId}`;
    case "F2_REPORT":
      // Report details are looked up by the internal bill id, which a status change doesn't carry.
      return "/bills/outgoing/b2b-report";
  }
}

function StatusBadge({ status }: { status: DocumentStatus | null }) {
  return (
    <Badge size="sm" color={status ? statusColor[status] : "gray"}>
      {status ? documentStatusLabels[status] : "Bez statusa"}
    </Badge>
  );
}

export default function BillStatusChangesCard() {
  const dispatch = useAppDispatch();
  const statusChanges = useAppSelector((state) => state.dashboard.statusChanges);

  useEffect(() => {
    dispatch(fetchStatusChanges());
  }, [dispatch]);

  if (statusChanges.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 py-5 dark:border-gray-800 dark:bg-white/3 sm:px-6">
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Promjene statusa računa
      </h3>

      <ul className="mt-3 max-h-72 divide-y divide-gray-100 overflow-y-auto custom-scrollbar dark:divide-gray-800">
        {statusChanges.map((change) => (
          <li key={change.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 pe-2">
            <div className="min-w-48 flex-1">
              <Link
                to={billPath(change)}
                className="font-medium text-gray-800 text-theme-sm hover:text-brand-500 dark:text-white/90 dark:hover:text-brand-400"
              >
                {change.fullBillId}
              </Link>
              <p className="text-gray-700 text-theme-sm dark:text-gray-300">{change.clientName}</p>
              <p className="text-gray-500 text-theme-xs dark:text-gray-400">{billTypeLabels[change.billType]}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-gray-500 dark:text-gray-400">
              <StatusBadge status={change.oldStatus} />
              <span aria-label="promijenjeno u">→</span>
              <StatusBadge status={change.newStatus} />
            </div>
            <time dateTime={change.changedAt} className="text-gray-500 text-theme-xs dark:text-gray-400">
              {dateTimeFormatter.format(new Date(change.changedAt))}
            </time>
          </li>
        ))}
      </ul>
    </div>
  );
}
