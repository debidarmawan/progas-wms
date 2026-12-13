"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { getMasterItem, updateMasterItem } from "@/lib/api/master-items";
import { listUoms } from "@/lib/api/uoms";
import type { MasterItemKind, UomResponse } from "@/lib/types/api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  FormMainCard,
  FormSection,
} from "@/components/ui/form-layout";
import { Input, Label } from "@/components/ui/input";
import { CoaMappingFields } from "@/components/ui/coa-mapping-fields";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { PageHeader } from "@/components/ui/page-header";

export default function EditMasterItemPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemKind, setItemKind] = useState<MasterItemKind>("cylinder");
  const isCylinder = itemKind === "cylinder";
  const [defaults, setDefaults] = useState({
    name: "",
    sku: "",
    item_type: "gas" as "gas" | "liquid" | "mix",
    item_kind: "cylinder" as MasterItemKind,
    gas_type: "",
    hna_price: "",
    empty_weight_kg: "",
    gas_weight_kg: "",
    min_stock_alert: "",
    max_days_at_customer: "",
    uom_id: "",
    inventory_account_id: "",
    revenue_account_id: "",
    cogs_account_id: "",
  });
  const [uoms, setUoms] = useState<UomResponse[]>([]);

  useEffect(() => {
    listUoms({ limit: 100 })
      .then((res) => setUoms(res.items))
      .catch(() => setUoms([]));
  }, []);

  useEffect(() => {
    getMasterItem(params.id)
      .then((item) => {
        const kind =
          item.item_kind ?? (item.is_serialized ? "cylinder" : "spare_part");
        setItemKind(kind);
        setDefaults({
          name: item.name,
          sku: item.sku,
          item_type: item.item_type,
          item_kind: kind,
          gas_type: item.gas_type || "",
          hna_price: String(item.hna_price ?? ""),
          empty_weight_kg: String(item.empty_weight_kg ?? ""),
          gas_weight_kg: String(item.gas_weight_kg ?? ""),
          min_stock_alert: String(item.min_stock_alert ?? ""),
          max_days_at_customer: String(item.max_days_at_customer ?? ""),
          uom_id: item.uom_id || "",
          inventory_account_id: item.inventory_account_id || "",
          revenue_account_id: item.revenue_account_id || "",
          cogs_account_id: item.cogs_account_id || "",
        });
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat data"),
      )
      .finally(() => setFetching(false));
  }, [params.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError(null);

    try {
      const kind = String(
        form.get("item_kind") || defaults.item_kind,
      ) as MasterItemKind;
      const serialized = kind === "cylinder";
      await updateMasterItem(params.id, {
        name: String(form.get("name")),
        item_type: String(form.get("item_type")) as "gas" | "liquid" | "mix",
        item_kind: kind,
        gas_type: String(form.get("gas_type") || "") || undefined,
        hna_price: Number(form.get("hna_price")) || 0,
        empty_weight_kg: serialized
          ? Number(form.get("empty_weight_kg")) || undefined
          : undefined,
        gas_weight_kg: serialized
          ? Number(form.get("gas_weight_kg")) || undefined
          : undefined,
        min_stock_alert: serialized
          ? undefined
          : Number(form.get("min_stock_alert")) || undefined,
        max_days_at_customer: serialized
          ? Number(form.get("max_days_at_customer")) || undefined
          : undefined,
        uom_id: String(form.get("uom_id") || "") || undefined,
        inventory_account_id:
          String(form.get("inventory_account_id") || "") || undefined,
        revenue_account_id:
          String(form.get("revenue_account_id") || "") || undefined,
        cogs_account_id: String(form.get("cogs_account_id") || "") || undefined,
      });
      router.push("/dashboard/master-items");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return <p className="text-slate-600">Memuat...</p>;
  }

  return (
    <div className="animate-in">
      <PageHeader title="Edit Master Item" />
      <FormMainCard>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <FormSection title="Informasi Dasar">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  name="name"
                  defaultValue={defaults.name}
                  required
                />
              </div>
              <div>
                <Label>SKU</Label>
                <Input value={defaults.sku} disabled />
              </div>
            </div>
            <div>
              <Label htmlFor="item_type">Jenis</Label>
              <SearchableSelect id="item_type" name="item_type" defaultValue={defaults.item_type}>
                <option value="gas">Gas</option>
                <option value="liquid">Liquid</option>
                <option value="mix">Mix</option>
              </SearchableSelect>
            </div>
            <div>
              <Label htmlFor="gas_type">Jenis Gas</Label>
              <Input
                id="gas_type"
                name="gas_type"
                defaultValue={defaults.gas_type}
              />
            </div>
            <div>
              <Label htmlFor="item_kind">Tipe Item</Label>
              <SearchableSelect
                id="item_kind"
                name="item_kind"
                defaultValue={defaults.item_kind}
                onChange={(event) =>
                  setItemKind(event.target.value as MasterItemKind)
                }
              >
                <option value="cylinder">Tabung (serialized)</option>
                <option value="gas">Gas</option>
                <option value="spare_part">Suku cadang</option>
              </SearchableSelect>
              <p className="mt-1 text-xs text-slate-500">
                Gas &amp; suku cadang non-serialized. Tabung hanya bisa diubah ke
                gas/suku cadang bila belum ada unit tabung terdaftar.
              </p>
            </div>
            <div>
              <Label htmlFor="uom_id">Satuan (UOM)</Label>
              <SearchableSelect
                id="uom_id"
                name="uom_id"
                defaultValue={defaults.uom_id}
              >
                <option value="">Tanpa satuan</option>
                {uoms.map((uom) => (
                  <option key={uom.id} value={uom.id}>
                    {uom.code} — {uom.name}
                  </option>
                ))}
              </SearchableSelect>
            </div>
            <div>
              <Label htmlFor="hna_price">HNA Price (Rp)</Label>
              <Input
                id="hna_price"
                name="hna_price"
                type="number"
                min="0"
                step="0.01"
                defaultValue={defaults.hna_price}
              />
              <p className="mt-1 text-xs text-slate-500">
                Opsional — kosongkan bila harga HNA belum ditetapkan (disimpan
                sebagai 0).
              </p>
            </div>
          </FormSection>

          {isCylinder ? (
            <FormSection title="Berat Tabung" tone="accent">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="empty_weight_kg">Berat Kosong (kg)</Label>
                  <Input
                    id="empty_weight_kg"
                    name="empty_weight_kg"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={defaults.empty_weight_kg}
                  />
                </div>
                <div>
                  <Label htmlFor="gas_weight_kg">Berat Gas (kg)</Label>
                  <Input
                    id="gas_weight_kg"
                    name="gas_weight_kg"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={defaults.gas_weight_kg}
                  />
                </div>
              </div>
              <div className="max-w-sm">
                <Label htmlFor="max_days_at_customer">
                  Maksimal Hari di Customer
                </Label>
                <Input
                  id="max_days_at_customer"
                  name="max_days_at_customer"
                  type="number"
                  min="0"
                  defaultValue={defaults.max_days_at_customer}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Default (hari) untuk tabung baru produk ini. Mengubah nilai di
                  sini ikut menyamakan batas semua tabung produk ini; isi 0 jika
                  tidak ingin menyentuh batas tabung yang sudah ada.
                </p>
              </div>
            </FormSection>
          ) : (
            <FormSection title="Pengaturan Stok">
              <div className="max-w-sm">
                <Label htmlFor="min_stock_alert">Min Stock Alert</Label>
                <Input
                  id="min_stock_alert"
                  name="min_stock_alert"
                  type="number"
                  min="0"
                  defaultValue={defaults.min_stock_alert}
                />
              </div>
            </FormSection>
          )}

          <CoaMappingFields
            defaults={{
              inventory_account_id: defaults.inventory_account_id,
              revenue_account_id: defaults.revenue_account_id,
              cogs_account_id: defaults.cogs_account_id,
            }}
          />

          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="flex gap-2">
            <Button disabled={loading} type="submit">
              {loading ? "Menyimpan..." : "Simpan"}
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
      </FormMainCard>
    </div>
  );
}
