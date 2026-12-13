"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { listCustomers } from "@/lib/api/customers";
import { listMasterItems } from "@/lib/api/master-items";
import { createSalesOrder, getCustomerPO, listCustomerPOs } from "@/lib/api/sales";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import {
  DataTable,
  DataTableBody,
  DataTableEmpty,
  DataTableHead,
  DataTableRow,
  DataTableTd,
  DataTableTh,
} from "@/components/ui/data-table";
import { Input, Label } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { PageHeader } from "@/components/ui/page-header";
import type {
  CustomerPOResponse,
  CustomerResponse,
  MasterItemResponse,
} from "@/lib/types/api";

type SalesOrderLineInput = {
  master_item_id: string;
  qty_ordered: number;
  is_cylinder_purchase: boolean;
  sku?: string;
  item_name?: string;
};

// Same item may appear twice with a different Beli Tabung flag, so rows are keyed by item + flag.
function lineKey(line: SalesOrderLineInput) {
  return `${line.master_item_id}:${line.is_cylinder_purchase}`;
}

export default function NewSalesOrderPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [items, setItems] = useState<MasterItemResponse[]>([]);
  const [lines, setLines] = useState<SalesOrderLineInput[]>([]);
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [isCylinderPurchase, setIsCylinderPurchase] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [selectedPO, setSelectedPO] = useState<CustomerPOResponse | null>(null);
  const [poSearch, setPOSearch] = useState("");
  const [poResults, setPOResults] = useState<CustomerPOResponse[]>([]);
  const [poPickerOpen, setPOPickerOpen] = useState(false);
  const [loadingPOs, setLoadingPOs] = useState(false);
  const [selectingPO, setSelectingPO] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const poPickerRef = useRef<HTMLDivElement>(null);
  const poRequestId = useRef(0);

  useEffect(() => {
    Promise.all([
      listCustomers({ page: 1, limit: 200 }),
      listMasterItems({ page: 1, limit: 200 }),
    ])
      .then(([customerData, itemData]) => {
        setCustomers(customerData.items);
        setItems(itemData.items);
      })
      .catch((loadError) =>
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Gagal memuat data pelanggan dan item.",
        ),
      );
  }, []);

  useEffect(() => {
    const query = poSearch.trim();
    if (!query) return;

    const requestId = ++poRequestId.current;
    const timeout = window.setTimeout(async () => {
      setLoadingPOs(true);
      try {
        const result = await listCustomerPOs({
          page: 1,
          limit: 20,
          search: query,
        });
        if (requestId === poRequestId.current) {
          setPOResults(result.items.filter((po) => po.status === "CONFIRMED"));
        }
      } catch (searchError) {
        if (requestId === poRequestId.current) {
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Gagal mencari PO pelanggan.",
          );
          setPOResults([]);
        }
      } finally {
        if (requestId === poRequestId.current) setLoadingPOs(false);
      }
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [poSearch]);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (
        poPickerRef.current &&
        !poPickerRef.current.contains(event.target as Node)
      ) {
        setPOPickerOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  async function selectPO(poId: string) {
    setSelectingPO(true);
    setError(null);
    try {
      const po = await getCustomerPO(poId);
      if (po.status !== "CONFIRMED") {
        setError("Sales Order hanya dapat dibuat dari PO yang sudah dikonfirmasi.");
        return;
      }

      setSelectedPO(po);
      setPOSearch(`${po.po_number} — ${po.customer_name || "Pelanggan"}`);
      setCustomerId(po.customer_id);
      setLines(
        (po.lines || []).map((line) => ({
          master_item_id: line.master_item_id,
          qty_ordered: line.quantity,
          is_cylinder_purchase: line.is_cylinder_purchase ?? false,
          sku: line.sku,
          item_name: line.item_name,
        })),
      );
      setItemId("");
      setQuantity("1");
      setIsCylinderPurchase(false);
      setPOPickerOpen(false);
    } catch (selectError) {
      setError(
        selectError instanceof Error
          ? selectError.message
          : "Gagal memuat detail PO pelanggan.",
      );
    } finally {
      setSelectingPO(false);
    }
  }

  function clearPO() {
    setSelectedPO(null);
    setPOSearch("");
    setCustomerId("");
    setLines([]);
    setPOResults([]);
    setPOPickerOpen(false);
  }

  function addLine() {
    const qty = Number(quantity);
    if (!itemId) {
      setError("Pilih item terlebih dahulu.");
      return;
    }
    if (!Number.isInteger(qty) || qty < 1) {
      setError("Jumlah item harus berupa bilangan bulat minimal 1.");
      return;
    }
    if (
      lines.some(
        (line) =>
          line.master_item_id === itemId &&
          line.is_cylinder_purchase === isCylinderPurchase,
      )
    ) {
      setError("Item tersebut sudah ditambahkan dengan status Beli Tabung yang sama.");
      return;
    }

    setError(null);
    setLines((current) => [
      ...current,
      {
        master_item_id: itemId,
        qty_ordered: qty,
        is_cylinder_purchase: isCylinderPurchase,
      },
    ]);
    setItemId("");
    setQuantity("1");
    setIsCylinderPurchase(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!customerId) {
      setError("Pilih pelanggan atau PO pelanggan terlebih dahulu.");
      return;
    }
    if (!lines.length) {
      setError("Tambahkan minimal satu item.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createSalesOrder({
        customer_id: customerId,
        customer_po_id: selectedPO?.id,
        lines: lines.map(
          ({ master_item_id, qty_ordered, is_cylinder_purchase }) => ({
            master_item_id,
            qty_ordered,
            is_cylinder_purchase,
          }),
        ),
      });
      router.push("/dashboard/sales/sales-orders");
      router.refresh();
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Gagal membuat SO",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-in">
      <PageHeader
        title="Buat Sales Order"
      />
      <Card>
        <CardBody>
          <form className="w-full space-y-5" onSubmit={submit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="customer_id">Pelanggan</Label>
                <SearchableSelect
                  id="customer_id"
                  name="customer_id"
                  required
                  value={customerId}
                  disabled={!!selectedPO}
                  onChange={(event) => setCustomerId(event.target.value)}
                >
                  <option value="" disabled>
                    Pilih pelanggan
                  </option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.code} — {customer.name}
                    </option>
                  ))}
                </SearchableSelect>
                {selectedPO ? (
                  <p className="mt-1 text-xs text-slate-500">
                    Pelanggan terisi dari PO terpilih.
                  </p>
                ) : null}
              </div>

              <div ref={poPickerRef} className="relative">
                <Label htmlFor="customer_po_search">
                  Cari PO pelanggan (opsional)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="customer_po_search"
                    autoComplete="off"
                    placeholder="Cari nomor PO pelanggan..."
                    value={poSearch}
                    onFocus={() => setPOPickerOpen(true)}
                    onChange={(event) => {
                      poRequestId.current += 1;
                      setPOSearch(event.target.value);
                      setPOResults([]);
                      setLoadingPOs(false);
                      if (selectedPO) {
                        setSelectedPO(null);
                        setCustomerId("");
                        setLines([]);
                      }
                      setError(null);
                      setPOPickerOpen(true);
                    }}
                  />
                  {selectedPO ? (
                    <Button
                      className="shrink-0 whitespace-nowrap"
                      type="button"
                      variant="secondary"
                      onClick={clearPO}
                    >
                      Hapus PO
                    </Button>
                  ) : null}
                </div>
                {poPickerOpen && !selectedPO ? (
                  <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                    {!poSearch.trim() ? (
                      <p className="px-3 py-2 text-sm text-slate-500">
                        Ketik nomor PO untuk mencari.
                      </p>
                    ) : loadingPOs || selectingPO ? (
                      <p className="px-3 py-2 text-sm text-slate-500">
                        {selectingPO ? "Memuat detail PO..." : "Mencari PO..."}
                      </p>
                    ) : poResults.length === 0 ? (
                      <p className="px-3 py-2 text-sm text-slate-500">
                        PO terkonfirmasi tidak ditemukan.
                      </p>
                    ) : (
                      poResults.map((po) => (
                        <button
                          key={po.id}
                          type="button"
                          className="block w-full px-3 py-2 text-left text-sm hover:bg-indigo-50"
                          onClick={() => void selectPO(po.id)}
                        >
                          <span className="font-medium">{po.po_number}</span>
                          <span className="text-slate-500">
                            {" "}
                            — {po.customer_name || "Pelanggan"}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                ) : null}
              </div>
            </div>

            {!selectedPO ? (
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_auto_auto] sm:items-end">
                <div className="min-w-0">
                  <SearchableSelect
                    aria-label="Master item"
                    value={itemId}
                    onChange={(event) => setItemId(event.target.value)}
                  >
                    <option value="">Pilih item</option>
                    {items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.sku} — {item.name}
                      </option>
                    ))}
                  </SearchableSelect>
                </div>
                <Input
                  aria-label="Jumlah"
                  className="w-full"
                  min="1"
                  type="number"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                />
                <label
                  className="flex h-[42px] cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50/50 px-4 text-sm font-medium text-slate-700 transition hover:border-slate-300 has-[:checked]:border-indigo-500 has-[:checked]:bg-white"
                  htmlFor="is_cylinder_purchase"
                >
                  <input
                    checked={isCylinderPurchase}
                    className="size-4 accent-indigo-600"
                    id="is_cylinder_purchase"
                    type="checkbox"
                    onChange={(event) =>
                      setIsCylinderPurchase(event.target.checked)
                    }
                  />
                  Beli Tabung ?
                </label>
                <Button
                  className="whitespace-nowrap"
                  type="button"
                  variant="secondary"
                  onClick={addLine}
                >
                  Tambah
                </Button>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                Item dan jumlah diisi otomatis dari PO yang dipilih.
              </p>
            )}

            <div className="overflow-hidden rounded-lg border border-slate-200">
              <DataTable>
                <DataTableHead>
                  <DataTableTh>#</DataTableTh>
                  <DataTableTh>Item</DataTableTh>
                  <DataTableTh>Beli Tabung</DataTableTh>
                  <DataTableTh className="text-right">Qty</DataTableTh>
                </DataTableHead>
                <DataTableBody>
                  {lines.length === 0 ? (
                    <DataTableEmpty colSpan={4} message="Belum ada item." />
                  ) : (
                    lines.map((line, index) => {
                      const item = items.find(
                        (candidate) => candidate.id === line.master_item_id,
                      );
                      const itemName =
                        item?.name || line.item_name || "Item tidak ditemukan";
                      const sku = item?.sku || line.sku;
                      return (
                        <DataTableRow key={lineKey(line)}>
                          <DataTableTd className="text-slate-500">
                            {index + 1}
                          </DataTableTd>
                          <DataTableTd className="font-medium text-slate-900">
                            {sku ? `${sku} — ` : ""}
                            {itemName}
                          </DataTableTd>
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
                          <DataTableTd className="text-right font-semibold tabular-nums">
                            {line.qty_ordered}
                          </DataTableTd>
                        </DataTableRow>
                      );
                    })
                  )}
                </DataTableBody>
              </DataTable>
            </div>

            {error ? <Alert variant="error">{error}</Alert> : null}

            <div className="flex gap-2">
              <Button disabled={loading || selectingPO} type="submit">
                {loading ? "Menyimpan..." : "Simpan SO"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.back()}
              >
                Batal
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
