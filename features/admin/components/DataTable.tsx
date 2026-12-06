// FILE PATH: features/admin/components/DataTable.tsx   (UPDATED)
"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  keyField: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  rows,
  keyField,
  loading,
  emptyMessage = "No records found.",
  onRowClick,
}: DataTableProps<T>) {
  /* ---------- Loading state ---------- */
  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
        {/* Skeleton header */}
        <div className="border-b border-neutral-200 bg-neutral-50 px-4 py-3">
          <div className="flex gap-3">
            {columns.map((col) => (
              <div
                key={col.key}
                className="h-3 flex-1 animate-pulse rounded bg-neutral-200"
              />
            ))}
          </div>
        </div>
        {/* Skeleton rows */}
        <div className="divide-y divide-neutral-100">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex gap-3 px-4 py-3.5">
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="h-4 flex-1 animate-pulse rounded bg-neutral-100"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ---------- Empty state ---------- */
  if (!rows.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 text-neutral-400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </div>
        <p className="mt-3 text-sm font-semibold text-neutral-700">
          Nothing here yet
        </p>
        <p className="mt-0.5 text-[13px] text-neutral-500">{emptyMessage}</p>
      </div>
    );
  }

  /* ---------- Table ---------- */
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-neutral-600",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((row) => (
              <tr
                key={keyField(row)}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors",
                  onRowClick && "cursor-pointer hover:bg-neutral-50"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3.5 text-[13px] text-neutral-700",
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                      col.className
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}