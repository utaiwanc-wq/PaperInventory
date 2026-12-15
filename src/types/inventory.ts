export type PageId =
  | 'dashboard'
  | 'paper-stock'
  | 'receive-stock'
  | 'issue-stock'
  | 'transaction-history'
  | 'reports'
  | 'admin-paper-master'
  | 'admin-staff'
  | 'admin-stock-adjustment'
  | 'admin-qr-code'
  | 'admin-users';

export type PaperType =
  | 'กระดาษปอนด์'
  | 'กระดาษอาร์ตมัน'
  | 'กระดาษอาร์ตด้าน'
  | 'กระดาษสติ๊กเกอร์';

export type PaperSize = 'A4' | 'A3' | 'ตัด 4';

export type StockStatus = 'ปกติ' | 'ใกล้หมด' | 'หมด';

export type TransactionType =
  | 'ยอดตั้งต้น'
  | 'รับเข้า'
  | 'เบิกออก'
  | 'เปิดห่อ'
  | 'ปรับปรุงยอด';

export type StockUnit = 'ห่อ' | 'แผ่น';

export interface DemoPaperItem {
  id: string;
  code: string;
  name: string;
  paperType: PaperType;
  size: PaperSize;
  grammage: number;
  unopenedPacks: number;
  looseSheets: number;
  minStockValue: number;
  minStockUnit: StockUnit;
  status: StockStatus;
  packVariationNote: string;
  active: boolean;
}

export interface DemoStaffMember {
  id: string;
  name: string;
  roleTitle: string;
  active: boolean;
}

export interface DemoTransactionRecord {
  id: string;
  dateISO: string;
  displayTimestamp: string;
  paperCode: string;
  paperName: string;
  paperType: PaperType;
  type: TransactionType;
  quantity: number;
  unit: StockUnit;
  staffName: string;
  recordedByPlaceholder: string;
  documentRef: string;
  beforeBalance: string;
  afterBalance: string;
  relatedTransactionId?: string;
  note: string;
}

export interface DemoStockCountRow {
  id: string;
  sessionCode: string;
  countDate: string;
  paperCode: string;
  paperName: string;
  systemPacks: number;
  systemSheets: number;
  physicalPacks: number;
  physicalSheets: number;
  variancePacks: number;
  varianceSheets: number;
  countedBy: string;
  reviewedBy: string;
  disposition: string;
  linkedAdjustmentId?: string;
}

// -----------------------------------------------------------------------------
// Firestore Document Schemas (Synchronized with firebase-blueprint.json & firestore.rules)
// -----------------------------------------------------------------------------
export type FirestoreTransactionType =
  | 'opening_balance'
  | 'receipt'
  | 'issue'
  | 'opening'
  | 'adjustment';

export type ReceiptMethod = 'per-pack' | 'total';
export type StockCountStatus = 'draft' | 'reviewed' | 'closed';

export interface FirestorePaperItem {
  code: string;
  name: string;
  paperType: string;
  size: string;
  grammage: number;
  basePackLabel: string;
  minStockValue: number;
  minStockUnit: StockUnit;
  sealedPackCount: number;
  looseSheetCount: number;
  openingBalanceRecorded: boolean;
  openingTransactionId?: string;
  lastTransactionId?: string;
  active: boolean;
  createdAt: unknown;
  updatedAt: unknown;
  createdByUid: string;
  updatedByUid: string;
}

export interface FirestoreStaffMember {
  displayName: string;
  roleTitle: string;
  active: boolean;
  createdAt: unknown;
  updatedAt: unknown;
  createdByUid: string;
  updatedByUid: string;
}

export interface FirestoreTransactionRecord {
  paperItemId: string;
  paperCode: string;
  paperName: string;
  type: FirestoreTransactionType;
  quantity: number;
  unit: StockUnit;
  receiptMethod?: ReceiptMethod;
  totalSheets?: number;
  staffId?: string;
  staffName: string;
  reviewedBy?: string;
  jobOrReason: string;
  documentReference?: string;
  relatedTransactionId?: string;
  linkedStockCountId?: string;
  beforeSealedPackCount: number;
  afterSealedPackCount: number;
  beforeLooseSheetCount: number;
  afterLooseSheetCount: number;
  createdAt: unknown;
  createdByUid: string;
}

export interface FirestoreTransactionPackCount {
  transactionId: string;
  paperItemId: string;
  packNumber: number;
  sheetCount: number;
  createdAt: unknown;
  createdByUid: string;
}

export interface FirestoreStockCountSession {
  sessionCode: string;
  paperItemId: string;
  paperCode: string;
  countedAt: unknown;
  countedBy: string;
  reviewedBy?: string;
  systemSealedPackCount: number;
  systemLooseSheetCount: number;
  physicalSealedPackCount: number;
  physicalLooseSheetCount: number;
  varianceSealedPacks: number;
  varianceLooseSheets: number;
  notes: string;
  status: StockCountStatus;
  linkedAdjustmentId?: string;
  createdAt: unknown;
  updatedAt: unknown;
  createdByUid: string;
  updatedByUid: string;
}

