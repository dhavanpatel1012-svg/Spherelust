import React from "react";
import { EnquiryStatus } from "../types";

const STATUS_STYLES: Record<EnquiryStatus, { label: string; cls: string }> = {
  new: {
    label: "New",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  contacted: {
    label: "Contacted",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  pending: {
    label: "Pending",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  cancelled: {
    label: "Cancelled",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const StatusBadge: React.FC<{ status: EnquiryStatus }> = ({ status }) => {
  const s = STATUS_STYLES[status] || STATUS_STYLES.new;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.cls}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {s.label}
    </span>
  );
};
