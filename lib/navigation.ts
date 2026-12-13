import type { navIconMap } from "@/components/ui/icons";

export type NavIconKey = keyof typeof navIconMap;

export type NavItem = {
  label: string;
  href: string;
  icon?: NavIconKey;
  /** RBAC key required to use the page (mirrors constant.Perm* in the API). */
  permission?: string;
  children?: NavItem[];
};

export const mainNavigation: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
    permission: "dashboard.read",
  },
  {
    label: "Items",
    href: "/dashboard/master-items",
    icon: "package",
    children: [
      {
        label: "Master Items",
        href: "/dashboard/master-items",
        permission: "master_item.read",
      },
      { label: "UOM", href: "/dashboard/uoms", permission: "uom.read" },
    ],
  },
  {
    label: "Tabung",
    href: "/dashboard/cylinders",
    icon: "cylinder",
    permission: "cylinder.read",
  },
  {
    label: "Pelanggan",
    href: "/dashboard/customers",
    icon: "users",
    permission: "customer.read",
  },
  {
    label: "Vendor",
    href: "/dashboard/vendors",
    icon: "vendor",
    permission: "vendor.read",
  },
  {
    label: "Penjualan",
    href: "/dashboard/sales/customer-pos",
    icon: "chart",
    children: [
      {
        label: "PO Pelanggan",
        href: "/dashboard/sales/customer-pos",
        permission: "customer_po.read",
      },
      {
        label: "Sales Order",
        href: "/dashboard/sales/sales-orders",
        permission: "sales_order.read",
      },
    ],
  },
  {
    label: "Produksi",
    href: "/dashboard/production/filling-batches",
    icon: "factory",
    children: [
      {
        label: "Filling Batch",
        href: "/dashboard/production/filling-batches",
        permission: "production.filling_batch.read",
      },
      {
        label: "QC Post-Fill",
        href: "/dashboard/production/qc-post-fill",
        permission: "production.qc.post_fill",
      },
    ],
  },
  {
    label: "Inbound",
    href: "/dashboard/inbound/empty-receive",
    icon: "inbound",
    children: [
      {
        label: "Terima Tabung Kosong",
        href: "/dashboard/inbound/empty-receive",
        permission: "inbound.empty_receive",
      },
    ],
  },
  {
    label: "Outbound",
    href: "/dashboard/outbound/delivery-orders",
    icon: "outbound",
    children: [
      {
        label: "Surat Jalan",
        href: "/dashboard/outbound/delivery-orders",
        permission: "do.read",
      },
      {
        label: "Pertukaran Tabung",
        href: "/dashboard/outbound/exchange",
        permission: "exchange.process",
      },
    ],
  },
  {
    label: "Finance",
    href: "/dashboard/finance/invoices",
    icon: "chart",
    children: [
      {
        label: "Invoice",
        href: "/dashboard/finance/invoices",
        permission: "invoice.read",
      },
      {
        label: "Chart of Accounts",
        href: "/dashboard/finance/accounts",
        permission: "account.read",
      },
      {
        label: "Terms of Payment",
        href: "/dashboard/finance/terms-of-payment",
        permission: "term_of_payment.read",
      },
    ],
  },
  {
    label: "Logistik",
    href: "/dashboard/logistics/fleet",
    icon: "truck",
    children: [
      {
        label: "Armada",
        href: "/dashboard/logistics/fleet",
        permission: "fleet.read",
      },
      {
        label: "Driver",
        href: "/dashboard/logistics/drivers",
        permission: "driver.read",
      },
    ],
  },
  {
    label: "Pemeliharaan",
    href: "/dashboard/maintenance/work-orders",
    icon: "wrench",
    children: [
      {
        label: "Work Order",
        href: "/dashboard/maintenance/work-orders",
        permission: "workorder.read",
      },
      {
        label: "Hydrotest Due",
        href: "/dashboard/maintenance/hydrotest",
        permission: "cylinder.hydrotest",
      },
    ],
  },
  {
    label: "Inventori",
    href: "/dashboard/inventory/virtual-warehouse",
    icon: "inventory",
    children: [
      {
        label: "Virtual Warehouse",
        href: "/dashboard/inventory/virtual-warehouse",
        permission: "inventory.virtual",
      },
      {
        label: "Lokasi Tabung",
        href: "/dashboard/cylinder-locations",
        permission: "cylinder_location.read",
      },
      {
        label: "Stock Opname",
        href: "/dashboard/inventory/stock-opname",
        permission: "inventory.stockopname",
      },
    ],
  },
  {
    label: "Laporan",
    href: "/dashboard/reports/stock-ledger",
    icon: "chart",
    children: [
      {
        label: "Stock Ledger",
        href: "/dashboard/reports/stock-ledger",
        permission: "report.ledger",
      },
      {
        label: "Turnaround",
        href: "/dashboard/reports/turnaround",
        permission: "report.turnaround",
      },
    ],
  },
  {
    label: "Admin",
    href: "/dashboard/admin/users",
    icon: "settings",
    children: [
      {
        label: "Pengguna",
        href: "/dashboard/admin/users",
        permission: "user.read",
      },
      {
        label: "Peran (Roles)",
        href: "/dashboard/admin/roles",
        permission: "role.read",
      },
    ],
  },
];

/** Hides entries the user's role cannot open, using the same keys the API route checks. */
export function visibleNavigation(permissions: string[] = []): NavItem[] {
  const allowed = new Set(permissions);
  const canSee = (item: NavItem) => !item.permission || allowed.has(item.permission);

  return mainNavigation.flatMap((item) => {
    if (!item.children?.length) {
      return canSee(item) ? [item] : [];
    }
    const children = item.children.filter(canSee);
    return children.length > 0 ? [{ ...item, children }] : [];
  });
}

export const comingSoonModules = ["Audit Log"];

export const moduleDescriptions: Record<string, string> = {
  "/dashboard": "Ringkasan operasional gudang",
  "/dashboard/master-items": "Katalog gas & suku cadang",
  "/dashboard/uoms": "Satuan unit barang (UOM)",
  "/dashboard/uoms/new": "Tambah satuan unit barang",
  "/dashboard/cylinders": "Registrasi & pelacakan tabung",
  "/dashboard/customers": "Kuota outstanding pelanggan",
  "/dashboard/vendors": "Vendor sewa tabung & kontrak",
  "/dashboard/sales/customer-pos": "Pesanan pelanggan dan kebutuhan item",
  "/dashboard/sales/sales-orders": "Verifikasi pesanan sebelum pengiriman",
  "/dashboard/production/filling-batches": "Batch pengisian manifold",
  "/dashboard/production/qc-post-fill": "Inspeksi setelah pengisian",
  "/dashboard/inbound/empty-receive": "Penerimaan tabung kosong",
  "/dashboard/outbound/delivery-orders": "Surat jalan & pengiriman",
  "/dashboard/outbound/exchange": "Pertukaran tabung pelanggan",
  "/dashboard/finance/invoices": "Invoice per Delivery Order & piutang pelanggan",
  "/dashboard/finance/accounts": "Chart of Accounts (CoA) untuk jurnal",
  "/dashboard/finance/accounts/new": "Tambah akun baru ke CoA",
  "/dashboard/finance/terms-of-payment": "Termin pembayaran (TOP) untuk invoice",
  "/dashboard/finance/terms-of-payment/new": "Tambah termin pembayaran baru",
  "/dashboard/logistics/fleet": "Data kendaraan & kapasitas muat",
  "/dashboard/logistics/drivers": "Data master driver (sopir)",
  "/dashboard/maintenance/work-orders": "Perbaikan & konsumsi spare part",
  "/dashboard/maintenance/hydrotest": "Tabung jatuh tempo hydrotest",
  "/dashboard/inventory/virtual-warehouse": "Outstanding per pelanggan",
  "/dashboard/cylinder-locations": "Master gudang, stasiun pengisian & workshop",
  "/dashboard/cylinder-locations/new": "Tambah lokasi tabung baru",
  "/dashboard/inventory/stock-opname": "Penyesuaian stok spare part",
  "/dashboard/reports/stock-ledger": "Riwayat status per barcode",
  "/dashboard/reports/turnaround": "Rata-rata siklus tabung",
  "/dashboard/admin/users": "Kelola akun operator & peran RBAC",
  "/dashboard/admin/roles": "Daftar peran akses yang tersedia",
  "/dashboard/admin/users/new": "Buat akun operator baru",
};
