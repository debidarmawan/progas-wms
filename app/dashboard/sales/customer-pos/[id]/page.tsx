"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cancelCustomerPO, confirmCustomerPO, getCustomerPO } from "@/lib/api/sales";
import { showToast } from "@/lib/flash";
import type { CustomerPOResponse } from "@/lib/types/api";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";

export default function CustomerPODetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [po, setPO] = useState<CustomerPOResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"confirm" | "cancel" | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);

  const load = useCallback(() => {
    return getCustomerPO(params.id)
      .then(setPO)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat PO pelanggan"),
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function transition(action: "confirm" | "cancel") {
    if (!po) return;
    setPending(action);
    setError(null);
    try {
      if (action === "confirm") await confirmCustomerPO(po.id);
      else await cancelCustomerPO(po.id);
      setRejectOpen(false);
      showToast(
        action === "confirm"
          ? `PO ${po.po_number} berhasil dikonfirmasi.`
          : `PO ${po.po_number} ditolak.`,
      );
      await load();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : action === "confirm"
            ? "Gagal mengonfirmasi PO"
            : "Gagal menolak PO",
      );
    } finally {
      setPending(null);
    }
  }

  if (loading) {
    return <p className="text-slate-600">Memuat...</p>;
  }

  if (error && !po) {
    return (
      <div className="animate-in">
        <Alert variant="error">{error || "Data tidak ditemukan"}</Alert>
        <Link
          href="/dashboard/sales/customer-pos"
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50/40"
        >
          <span aria-hidden="true">←</span>
          Kembali ke daftar PO
        </Link>
      </div>
    );
  }

  if (!po) return null;

  return (
    <div className="animate-in space-y-6">
      <Link
        href="/dashboard/sales/customer-pos"
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:border-indigo-200 hover:bg-indigo-50/40"
      >
        <span aria-hidden="true">←</span>
        Kembali ke daftar PO
      </Link>
      <PageHeader
        title={`PO ${po.po_number}`}
      >
        {po.status === "DRAFT" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={pending !== null} onClick={() => transition("confirm")}>
              {pending === "confirm" ? "Memproses..." : "Konfirmasi PO"}
            </Button>
            <Button
              variant="danger"
              disabled={pending !== null}
              onClick={() => setRejectOpen(true)}
            >
              {pending === "cancel" ? "Memproses..." : "Tolak PO"}
            </Button>
          </div>
        ) : (
          <span className="text-sm text-slate-500">PO terkunci.</span>
        )}
      </PageHeader>

      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardBody>
            <p className="text-xs text-slate-500">Status</p>
            <div className="mt-1">
              <Badge tone={po.status}>{po.status}</Badge>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-slate-500">Pelanggan</p>
            <p className="mt-1 font-semibold text-slate-900">{po.customer_name || "—"}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-slate-500">Tanggal PO</p>
            <p className="mt-1 font-semibold text-slate-900">{po.po_date}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs text-slate-500">Berlaku sampai</p>
            <p className="mt-1 font-semibold text-slate-900">{po.valid_until || "—"}</p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody className="p-0">
          <DataTable>
            <DataTableHead>
              <DataTableTh>SKU</DataTableTh>
              <DataTableTh>Nama Item</DataTableTh>
              <DataTableTh>Quantity</DataTableTh>
              <DataTableTh>Beli Tabung</DataTableTh>
            </DataTableHead>
            <DataTableBody>
              {(po.lines ?? []).length === 0 ? (
                <DataTableEmpty colSpan={4} />
              ) : (
                (po.lines ?? []).map((line) => (
                  <DataTableRow key={line.id}>
                    <DataTableTd className="font-mono">{line.sku || "—"}</DataTableTd>
                    <DataTableTd>{line.item_name || "—"}</DataTableTd>
                    <DataTableTd className="font-semibold">{line.quantity}</DataTableTd>
                    <DataTableTd>
                      {line.is_cylinder_purchase ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/60">
                          Ya
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200/60">
                          Tidak
                        </span>
                      )}
                    </DataTableTd>
                  </DataTableRow>
                ))
              )}
            </DataTableBody>
          </DataTable>
        </CardBody>
      </Card>

      <ConfirmDialog
        open={rejectOpen}
        title="Tolak PO?"
        message={`PO ${po.po_number} akan ditolak dan tidak bisa dikonfirmasi lagi. Lanjutkan?`}
        confirmLabel="Tolak PO"
        loading={pending === "cancel"}
        onConfirm={() => transition("cancel")}
        onCancel={() => setRejectOpen(false)}
      />
    </div>
  );
}
