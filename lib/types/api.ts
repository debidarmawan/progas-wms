export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  error_code?: string;
  data: T;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface PaginatedList<T> {
  items: T[];
  meta: PaginationMeta;
}

export type PaginationParams = Record<string, string | number | undefined> & {
  page?: number;
  limit?: number;
  search?: string;
};

export interface MessageResponse {
  message: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role_id: string;
  role_name: string;
  driver_id?: string;
  permissions?: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  expired_at: string;
  user: UserResponse;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export type MasterItemKind = "cylinder" | "gas" | "spare_part";

export interface MasterItemResponse {
  id: string;
  name: string;
  sku: string;
  item_type: "gas" | "liquid" | "mix";
  /** Absent on older API builds; fall back to is_serialized. */
  item_kind?: MasterItemKind;
  gas_type?: string;
  hna_price: number;
  is_serialized: boolean;
  empty_weight_kg?: number;
  gas_weight_kg?: number;
  min_stock_alert?: number;
  max_days_at_customer?: number;
  uom_id?: string;
  uom_code?: string;
  uom_name?: string;
  stock_quantity?: number;
  stock_ready?: number;
  stock_empty?: number;
  stock_in_field?: number;
  stock_in_process?: number;
  stock_total?: number;
  inventory_account_id?: string;
  revenue_account_id?: string;
  cogs_account_id?: string;
}

export interface UomResponse {
  id: string;
  code: string;
  name: string;
}

export interface CreateUomRequest {
  code: string;
  name: string;
}

export interface UpdateUomRequest {
  code: string;
  name: string;
}

export interface CreateMasterItemRequest {
  name: string;
  sku: string;
  item_type: "gas" | "liquid" | "mix";
  item_kind?: MasterItemKind;
  gas_type?: string;
  hna_price: number;
  is_serialized?: boolean;
  empty_weight_kg?: number;
  gas_weight_kg?: number;
  min_stock_alert?: number;
  max_days_at_customer?: number;
  uom_id?: string;
  inventory_account_id?: string;
  revenue_account_id?: string;
  cogs_account_id?: string;
}

export interface BulkCreateMasterItemRequest {
  items: CreateMasterItemRequest[];
}

export interface UpdateMasterItemRequest {
  name: string;
  item_type: "gas" | "liquid" | "mix";
  item_kind?: MasterItemKind;
  gas_type?: string;
  hna_price: number;
  empty_weight_kg?: number;
  gas_weight_kg?: number;
  min_stock_alert?: number;
  max_days_at_customer?: number;
  uom_id?: string;
  inventory_account_id?: string;
  revenue_account_id?: string;
  cogs_account_id?: string;
}

export type CylinderLocationType =
  | "WAREHOUSE"
  | "FILLING_STATION"
  | "WORKSHOP"
  | "CUSTOMER"
  | "VENDOR"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "UNKNOWN";

/** Only internal company places have a `CylinderLocation` master row. */
export type CylinderLocationPlaceType = "WAREHOUSE" | "FILLING_STATION" | "WORKSHOP";

export interface CylinderResponse {
  id: string;
  barcode_sn: string;
  item_id: string;
  item_name?: string;
  gas_type?: string;
  ownership_type: string;
  owner_id?: string;
  status: string;
  last_hydrotest_date?: string;
  remarks?: string;
  label_printed_at?: string;
  location_type: CylinderLocationType;
  location_id?: string;
  location_name?: string;
  /** Global aging rule for this cylinder; 0 = no limit. */
  max_days_at_customer: number;
  outstanding_since?: string;
  days_at_customer: number;
  is_overdue: boolean;
}

export interface CreateCylinderRequest {
  barcode_sn?: string;
  item_id: string;
  ownership_type: string;
  owner_id?: string;
  last_hydrotest_date: string;
  remarks?: string;
  location_type?: CylinderLocationType;
  location_id?: string;
  /** Omit to inherit the item default; 0 means no limit. */
  max_days_at_customer?: number;
}

export type CylinderScanMenu =
  | "pre-fill"
  | "filling"
  | "post-fill"
  | "do"
  | "exchange-out"
  | "exchange-in"
  | "hydrotest";

export interface CylinderScanResponse {
  id: string;
  barcode_sn: string;
  item_id: string;
  item_name: string;
  gas_type: string;
  ownership_type: string;
  status: string;
  menu: string;
  allowed: boolean;
  reason?: string;
  allowed_menus: string[];
}

export interface CylinderLabel {
  id: string;
  barcode_sn: string;
  item_name: string;
  gas_type: string;
}

export interface UpdateCylinderRequest {
  barcode_sn: string;
  item_id: string;
  ownership_type: string;
  owner_id?: string;
  last_hydrotest_date: string;
  remarks?: string;
  location_type?: CylinderLocationType;
  location_id?: string;
  /** Omit to keep the current value; 0 means no limit. */
  max_days_at_customer?: number;
}

export interface UpdateCylinderMaxDaysRequest {
  max_days_at_customer: number;
}

export interface CustomerResponse {
  id: string;
  code: string;
  name: string;
  pic?: string;
  npwp?: string;
  fax?: string;
  email?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  cylinder_quota_limit?: number;
  credit_limit?: number;
  term_of_payment_id?: string | null;
  term_of_payment_code?: string;
  term_of_payment_name?: string;
  payment_term_days?: number;
  sales_pic_name?: string;
  sales_pic_phone?: string;
  sales_pic_email?: string;
  outstanding_count?: number;
  is_active?: boolean;
}

export interface CustomerSiteResponse {
  id: string;
  customer_id: string;
  name: string;
  pic?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  notes?: string;
  is_primary: boolean;
  is_active: boolean;
}

export interface CreateCustomerSiteRequest {
  name: string;
  pic?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  notes?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface UpdateCustomerSiteRequest {
  name: string;
  pic?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  notes?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface CustomerItemPriceResponse {
  id: string;
  customer_id: string;
  master_item_id: string;
  item_name: string;
  item_sku: string;
  price: number;
  effective_from: string;
  effective_to?: string;
  is_active: boolean;
  is_fallback: boolean;
}

export interface CreateCustomerItemPriceRequest {
  master_item_id: string;
  price: number;
  effective_from: string;
  effective_to?: string;
}

export interface CreateCustomerRequest {
  name: string;
  pic?: string;
  npwp?: string;
  fax?: string;
  email?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  cylinder_quota_limit?: number;
  credit_limit?: number;
  term_of_payment_id?: string;
  sales_pic_name?: string;
  sales_pic_phone?: string;
  sales_pic_email?: string;
}

export interface UpdateCustomerRequest {
  name: string;
  pic?: string;
  npwp?: string;
  fax?: string;
  email?: string;
  phone?: string;
  address?: string;
  postal_code?: string;
  cylinder_quota_limit?: number;
  credit_limit?: number;
  term_of_payment_id?: string;
  sales_pic_name?: string;
  sales_pic_phone?: string;
  sales_pic_email?: string;
  is_active?: boolean;
}

export interface CustomerPOLineResponse {
  id: string;
  master_item_id: string;
  sku?: string;
  item_name?: string;
  quantity: number;
  is_cylinder_purchase?: boolean;
}

export interface CustomerPOResponse {
  id: string;
  po_number: string;
  customer_id: string;
  customer_name?: string;
  po_date: string;
  valid_until?: string;
  document_url?: string;
  status: string;
  created_at?: string;
  lines?: CustomerPOLineResponse[];
}

export interface CreateCustomerPORequest {
  po_number: string;
  customer_id: string;
  po_date: string;
  valid_until?: string;
  document_url?: string;
  lines: { master_item_id: string; quantity: number; is_cylinder_purchase?: boolean }[];
}

export interface SalesOrderLineResponse {
  id: string;
  master_item_id: string;
  sku?: string;
  item_name?: string;
  qty_ordered: number;
  qty_delivered: number;
  is_cylinder_purchase?: boolean;
}

export interface SalesOrderResponse {
  id: string;
  so_number: string;
  po_number?: string;
  customer_po_id?: string;
  customer_id: string;
  customer_name?: string;
  status: string;
  created_at?: string;
  lines?: SalesOrderLineResponse[];
}

export interface CreateSalesOrderRequest {
  customer_po_id?: string;
  customer_id?: string;
  lines: {
    master_item_id: string;
    qty_ordered: number;
    is_cylinder_purchase?: boolean;
  }[];
}

export interface PaymentResponse {
  id: string;
  amount: number;
  paid_at: string;
  method: string;
  reference_no?: string;
  created_at?: string;
}

export interface InvoiceResponse {
  id: string;
  invoice_number: string;
  delivery_order_id: string;
  do_number?: string;
  customer_id: string;
  customer_name?: string;
  invoice_date: string;
  due_date: string;
  status: string;
  total_amount: number;
  paid_amount: number;
  notes?: string;
  created_at?: string;
  payments?: PaymentResponse[];
}

export interface RecordPaymentRequest {
  amount: number;
  method: string;
  reference_no?: string;
}

export interface FillingBatchDetailResponse {
  id: string;
  cylinder_id: string;
  barcode_sn: string;
}

export interface FillingBatchResponse {
  id: string;
  batch_number: string;
  item_id: string;
  item_name?: string;
  gas_type?: string;
  status: string;
  cylinder_qty: number;
  notes?: string;
  created_at?: string;
  details?: FillingBatchDetailResponse[];
}

export interface SubmitFillingBatchRequest {
  item_id: string;
  barcodes: string[];
  notes?: string;
}

export interface BarcodeListRequest {
  barcodes: string[];
}

export interface BarcodeOperationResponse {
  processed_count: number;
  barcodes: string[];
}

export interface RoleResponse {
  id: string;
  name: string;
}

export interface UserListResponse {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role_id: string;
  role_name: string;
  driver_id?: string;
  driver_name?: string;
  is_active?: boolean;
  created_at?: string;
  last_logged_in_at?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role_id: string;
  driver_id?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role_id?: string;
  driver_id?: string;
  is_active?: boolean;
}

export interface CustomerQuotaAlert {
  customer_id: string;
  customer_code: string;
  customer_name: string;
  outstanding_count: number;
  quota_limit: number;
}

export interface LowStockSparepartAlert {
  item_id: string;
  item_name: string;
  sku: string;
  quantity: number;
  min_stock: number;
}

export interface DashboardSummaryResponse {
  total_outstanding_cylinders: number;
  cylinders_by_status: Record<string, number>;
  hydrotest_due_soon_count: number;
  hydrotest_expired_count: number;
  customers_over_quota: CustomerQuotaAlert[];
  overdue_cylinders_count: number;
  overdue_cylinders: OverdueCylinderAlert[];
  low_stock_spareparts: LowStockSparepartAlert[];
}

export interface DeliveryOrderDetailResponse {
  id: string;
  cylinder_id: string;
  barcode_sn: string;
  weight_kg?: number;
}

export interface DeliveryOrderResponse {
  id: string;
  do_number: string;
  sales_order_id?: string;
  customer_id: string;
  customer_name?: string;
  customer_site_id?: string;
  ship_to_name?: string;
  ship_to_address?: string;
  ship_to_postal_code?: string;
  ship_to_phone?: string;
  fleet_id?: string;
  plate_number?: string;
  driver_id?: string;
  driver_name?: string;
  status: string;
  cylinder_qty: number;
  total_weight_kg?: number;
  notes?: string;
  created_at?: string;
  details?: DeliveryOrderDetailResponse[];
}

export interface IssueDeliveryOrderRequest {
  customer_id: string;
  customer_site_id?: string;
  fleet_id: string;
  driver_id?: string;
  sales_order_id?: string;
  barcodes: string[];
  notes?: string;
}

export interface ProcessExchangeRequest {
  customer_id: string;
  in_barcodes: string[];
  out_barcodes: string[];
  force_approve?: boolean;
}

export interface ExchangeResponse {
  customer_id: string;
  in_count: number;
  out_count: number;
  in_barcodes: string[];
  out_barcodes: string[];
  outstanding_before: number;
  outstanding_after: number;
  outstanding_delta: number;
  cross_customer_alerts?: string[];
}

export interface FleetResponse {
  id: string;
  plate_number: string;
  max_weight_kg: number;
  is_active?: boolean;
}

export interface CreateFleetRequest {
  plate_number: string;
  max_weight_kg: number;
}

export interface UpdateFleetRequest {
  max_weight_kg?: number;
  is_active?: boolean;
}

export interface DriverResponse {
  id: string;
  name: string;
  phone?: string;
  license_number?: string;
  is_active?: boolean;
}

export interface CreateDriverRequest {
  name: string;
  phone?: string;
  license_number?: string;
}

export interface UpdateDriverRequest {
  name?: string;
  phone?: string;
  license_number?: string;
  is_active?: boolean;
}

export interface WorkOrderSparepartResponse {
  item_id: string;
  item_name?: string;
  sku?: string;
  quantity: number;
}

export interface WorkOrderResponse {
  id: string;
  wo_number: string;
  title: string;
  description?: string;
  status: string;
  created_at?: string;
  spareparts?: WorkOrderSparepartResponse[];
}

export interface WorkOrderSparepartLine {
  item_id: string;
  quantity: number;
}

export interface CreateWorkOrderRequest {
  title: string;
  description?: string;
  spareparts: WorkOrderSparepartLine[];
}

export interface HydrotestDueCylinder {
  id: string;
  barcode_sn: string;
  status: string;
  last_hydrotest_date?: string;
  expiry_date?: string;
  is_expired: boolean;
}

export interface HydrotestDueResponse {
  due_within_days: number;
  items: HydrotestDueCylinder[];
}

export interface RecordHydrotestRequest {
  last_hydrotest_date: string;
  notes?: string;
}

export interface VirtualWarehouseCylinder {
  barcode_sn: string;
  days_at_customer: number;
  max_days: number;
  is_overdue: boolean;
}

export interface VirtualWarehouseCustomer {
  customer_id: string;
  customer_code: string;
  customer_name: string;
  outstanding_count: number;
  overdue_count: number;
  cylinders: VirtualWarehouseCylinder[];
}

export interface VirtualWarehouseResponse {
  customers: VirtualWarehouseCustomer[];
}

export interface OverdueCylinderAlert {
  customer_id: string;
  customer_code: string;
  customer_name: string;
  barcode_sn: string;
  days_at_customer: number;
  max_days: number;
}

export interface StockOpnameRequest {
  item_id: string;
  actual_quantity: number;
  notes?: string;
}

export interface StockOpnameResponse {
  item_id: string;
  item_name?: string;
  quantity_before: number;
  quantity_after: number;
  quantity_delta: number;
}

export interface CylinderLedgerEntryResponse {
  id: string;
  barcode_sn: string;
  action: string;
  from_status?: string;
  to_status?: string;
  reference_type?: string;
  reference_id?: string;
  created_at?: string;
}

export interface StockLedgerReportResponse {
  barcode_sn: string;
  entries: CylinderLedgerEntryResponse[];
}

export interface TurnaroundSample {
  barcode_sn: string;
  started_at?: string;
  completed_at?: string;
  days: number;
}

export interface TurnaroundReportResponse {
  from_date?: string;
  to_date?: string;
  sample_count: number;
  average_days: number;
  samples: TurnaroundSample[];
}

export interface CylinderHistoryChange {
  field: string;
  label: string;
  old: string;
  new: string;
}

export interface CylinderHistoryEntry {
  id: string;
  action: string;
  action_label: string;
  user_id?: string;
  user_name?: string;
  created_at: string;
  changes?: CylinderHistoryChange[];
}

export interface CylinderHistoryResponse {
  cylinder_id: string;
  barcode_sn: string;
  entries: CylinderHistoryEntry[];
}

export interface VendorResponse {
  id: string;
  code: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  notes?: string;
  is_active?: boolean;
  cylinder_count?: number;
}

export interface VendorCylinderSummary {
  id: string;
  barcode_sn: string;
  item_name?: string;
  gas_type?: string;
  status: string;
}

export interface VendorDetailResponse extends VendorResponse {
  cylinders?: VendorCylinderSummary[];
  cylinders_by_status?: Record<string, number>;
}

export interface CreateVendorRequest {
  code: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  notes?: string;
}

export interface UpdateVendorRequest {
  name?: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  notes?: string;
  is_active?: boolean;
}

export type AccountType =
  | "ASSET"
  | "LIABILITY"
  | "EQUITY"
  | "REVENUE"
  | "EXPENSE";

export interface AccountResponse {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  normal_balance: string;
  parent_id?: string;
  parent_code?: string;
  is_active: boolean;
}

export interface CreateAccountRequest {
  code: string;
  name: string;
  type: AccountType;
  parent_id?: string;
  is_active?: boolean;
}

export type UpdateAccountRequest = CreateAccountRequest;

export interface TermOfPaymentResponse {
  id: string;
  code: string;
  name: string;
  days: number;
  is_active: boolean;
}

export interface CreateTermOfPaymentRequest {
  code: string;
  name: string;
  days: number;
  is_active?: boolean;
}

export type UpdateTermOfPaymentRequest = CreateTermOfPaymentRequest;

export interface CylinderLocationResponse {
  id: string;
  code: string;
  name: string;
  type: CylinderLocationPlaceType;
  address?: string;
  notes?: string;
  is_active: boolean;
}

export interface CreateCylinderLocationRequest {
  code: string;
  name: string;
  type: CylinderLocationPlaceType;
  address?: string;
  notes?: string;
}

export type UpdateCylinderLocationRequest = CreateCylinderLocationRequest & {
  is_active?: boolean;
};
