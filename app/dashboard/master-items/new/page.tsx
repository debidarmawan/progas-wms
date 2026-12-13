"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { createMasterItem } from "@/lib/api/master-items";
import { listUoms } from "@/lib/api/uoms";
import { showToast } from "@/lib/flash";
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

function generateSkuFromName(name: string) {
  return name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30);
}

export default function NewMasterItemPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itemKind, setItemKind] = useState<MasterItemKind>("cylinder");
  const isCylinder = itemKind === "cylinder";
  const [itemNamePreview, setItemNamePreview] = useState("");
  const [skuPreview, setSkuPreview] = useState("");
  const [isSkuManuallyEdited, setIsSkuManuallyEdited] = useState(false);
  const [uoms, setUoms] = useState<UomResponse[]>([]);

  useEffect(() => {
    listUoms({ limit: 100 })
      .then((res) => setUoms(res.items))
      .catch(() => setUoms([]));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const kind = String(form.get("item_kind") || "cylinder") as MasterItemKind;
    const name = String(form.get("name") || "").trim();
    const sku = String(form.get("sku") || "").trim();
    const gasType = String(form.get("gas_type") || "").trim();

    // [validation] — catch empty mandatory fields before the API call; the DB would only answer with an opaque error.
    const missing = !name
      ? "Nama"
      : !sku
        ? "SKU"
        : kind === "cylinder" && !gasType
          ? "Jenis Gas (wajib untuk item tabung)"
          : null;
    if (missing) {
      const message = `${missing} wajib diisi.`;
      setError(message);
      showToast(message);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const serialized = kind === "cylinder";
      await createMasterItem({
        name,
        sku,
        item_type: String(form.get("item_type")) as "gas" | "liquid" | "mix",
        item_kind: kind,
        gas_type: gasType || undefined,
        hna_price: Number(form.get("hna_price")) || 0,
        is_serialized: serialized,
        empty_weight_kg: Number(form.get("empty_weight_kg")) || undefined,
        gas_weight_kg: Number(form.get("gas_weight_kg")) || undefined,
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

  return (
    <div className="animate-in">
      <PageHeader title="Tambah Master Item" />
      <FormMainCard>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <FormSection
            title="Informasi Dasar"
            description="Data utama item yang akan tampil di master data."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  placeholder="Contoh: Gas Oksigen 6m3"
                  value={itemNamePreview}
                  onChange={(event) => {
                    const value = event.target.value;
                    setItemNamePreview(value);
                    if (!isSkuManuallyEdited) {
                      setSkuPreview(generateSkuFromName(value));
                    }
                  }}
                />
              </div>
              <div>
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  name="sku"
                  required
                  placeholder="Auto generate dari nama item"
                  value={skuPreview}
                  onChange={(event) => {
                    setSkuPreview(event.target.value.toUpperCase());
                    setIsSkuManuallyEdited(true);
                  }}
                />
                <p className="mt-1 text-xs text-slate-500">
                  SKU otomatis dibuat dari nama item, namun tetap bisa Anda
                  ubah manual.
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="item_kind">Tipe Item</Label>
                <SearchableSelect
                  id="item_kind"
                  name="item_kind"
                  defaultValue="cylinder"
                  onChange={(event) =>
                    setItemKind(event.target.value as MasterItemKind)
                  }
                >
                  <option value="cylinder">Tabung (serialized)</option>
                  <option value="gas">Gas</option>
                  <option value="spare_part">Suku cadang</option>
                </SearchableSelect>
              </div>
              <div>
                <Label htmlFor="item_type">Jenis</Label>
                <SearchableSelect id="item_type" name="item_type" defaultValue="gas">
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
                  placeholder="OXYGEN, NITROGEN, ..."
                />
              </div>
              <div>
                <Label htmlFor="hna_price">HNA Price (Rp)</Label>
                <Input
                  id="hna_price"
                  name="hna_price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Contoh: 150000"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Opsional — kosongkan bila harga HNA belum ditetapkan (disimpan
                  sebagai 0).
                </p>
              </div>
              <div>
                <Label htmlFor="uom_id">Satuan (UOM)</Label>
                <SearchableSelect id="uom_id" name="uom_id" defaultValue="">
                  <option value="">Tanpa satuan</option>
                  {uoms.map((uom) => (
                    <option key={uom.id} value={uom.id}>
                      {uom.code} — {uom.name}
                    </option>
                  ))}
                </SearchableSelect>
              </div>
            </div>
          </FormSection>

          {isCylinder ? (
            <FormSection
              title="Informasi Berat Tabung"
              description="Digunakan untuk estimasi berat muatan logistik."
              tone="accent"
              className="space-y-3"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="empty_weight_kg">
                    Berat Tabung Kosong (kg)
                  </Label>
                  <Input
                    id="empty_weight_kg"
                    name="empty_weight_kg"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Contoh: 50"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Berat fisik tabung tanpa isi gas.
                  </p>
                </div>
                <div>
                  <Label htmlFor="gas_weight_kg">Berat Gas Penuh (kg)</Label>
                  <Input
                    id="gas_weight_kg"
                    name="gas_weight_kg"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Contoh: 7"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Berat gas saat tabung terisi penuh.
                  </p>
                </div>
              </div>
              <p className="rounded-lg bg-white/70 px-3 py-2 text-xs text-slate-600">
                Total berat tabung terisi = berat tabung kosong + berat gas
                penuh.
              </p>
            </FormSection>
          ) : (
            <FormSection
              title="Informasi Berat Tabung"
              tone="muted"
              className="text-sm text-slate-600"
            >
              Item gas curah dan suku cadang tidak memerlukan kolom berat tabung.
            </FormSection>
          )}

          {isCylinder ? (
            <FormSection
              title="Pengaturan Stok Tabung"
              tone="muted"
              className="space-y-3"
            >
              <div className="max-w-sm">
                <Label htmlFor="max_days_at_customer">
                  Maksimal Hari di Customer
                </Label>
                <Input
                  id="max_days_at_customer"
                  name="max_days_at_customer"
                  type="number"
                  min="0"
                  placeholder="Contoh: 30"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Nilai default (hari) untuk tabung yang didaftarkan dengan produk
                  ini; tabung tidak dianggap overdue sebelum melewati batas ini.
                  Isi 0 jika tidak ada batasan. Batas tiap tabung tetap bisa
                  diubah di halaman tabung.
                </p>
              </div>
              <p className="rounded-lg bg-white/70 px-3 py-2 text-xs text-slate-600">
                Untuk item tabung (serialized),{" "}
                <strong>Min Stock Alert</strong> tidak digunakan karena
                kontrol stok dilakukan dari jumlah unit barcode per status
                (READY, EMPTY, OUTSTANDING, dll).
              </p>
            </FormSection>
          ) : (
            <FormSection title="Pengaturan Stok" className="space-y-3">
              <div className="max-w-sm">
                <Label htmlFor="min_stock_alert">Min Stock Alert</Label>
                <Input
                  id="min_stock_alert"
                  name="min_stock_alert"
                  type="number"
                  min="0"
                  placeholder="Contoh: 10"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Alert akan muncul jika stok item turun di bawah nilai
                  ini.
                </p>
              </div>
            </FormSection>
          )}

          <CoaMappingFields />

          {error ? <Alert variant="error">{error}</Alert> : null}

          <div className="flex gap-2 pt-2">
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
