"use client";

import { useCallback, useState } from "react";
import { listCustomerPOs } from "@/lib/api/sales";
import { usePaginatedList } from "@/hooks/use-paginated-list";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { DataTable, DataTableBody, DataTableEmpty, DataTableHead, DataTableLoading, DataTableRow, DataTableTd, DataTableTh } from "@/components/ui/data-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";

export default function CustomerPOsPage() {
  const [search, setSearch] = useState("");
  const fetcher = useCallback(
    (params: { page: number; limit: number; search?: string }) => listCustomerPOs(params),
    [],
  );
  const { items, meta, setPage, loading, error } = usePaginatedList(fetcher, search);

  return <div className="animate-in">
    <PageHeader title="PO Pelanggan" actionHref="/dashboard/sales/customer-pos/new" actionLabel="Buat PO" />
    <SearchInput className="mb-6" placeholder="Cari nomor PO atau pelanggan..." value={search} onChange={(event) => setSearch(event.target.value)} />
    {error ? <Alert variant="error" className="mb-4">{error}</Alert> : null}
    <Card><CardBody className="p-0"><DataTable><DataTableHead><DataTableTh>Aksi</DataTableTh><DataTableTh>No. PO</DataTableTh><DataTableTh>Pelanggan</DataTableTh><DataTableTh>Tanggal</DataTableTh><DataTableTh>Status</DataTableTh></DataTableHead><DataTableBody>
      {loading ? <DataTableLoading colSpan={5} /> : items.length === 0 ? <DataTableEmpty colSpan={5} /> : items.map((item) => <DataTableRow key={item.id}><DataTableTd><ButtonLink href={`/dashboard/sales/customer-pos/${item.id}`} size="sm" variant="secondary">Detail</ButtonLink></DataTableTd><DataTableTd className="font-mono font-medium">{item.po_number}</DataTableTd><DataTableTd>{item.customer_name || "—"}</DataTableTd><DataTableTd>{item.po_date}</DataTableTd><DataTableTd><Badge tone={item.status}>{item.status}</Badge></DataTableTd></DataTableRow>)}
    </DataTableBody></DataTable>{meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}</CardBody></Card>
  </div>;
}