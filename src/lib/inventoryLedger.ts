import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  FirestorePaperItem,
  FirestoreTransactionPackCount,
  FirestoreTransactionRecord,
  FirestoreTransactionType,
  ReceiptMethod,
  StockUnit,
} from '../types/inventory';
import { db } from './firebase';
import { OperationType, handleFirestoreError } from './firestoreError';

export const PAPER_CODE_REGEX = /^[A-Z0-9_\-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const MAX_PER_PACK_RECEIPT_PACKS = 50;
export const MAX_PACK_COUNT = 1_000_000;
export const MAX_SHEET_COUNT = 10_000_000;
export const MAX_SHEETS_PER_PACK = 100_000;

export interface PaperMasterCreateInput {
  code: string;
  name: string;
  paperType: string;
  size: string;
  grammage: number;
  basePackLabel: string;
  minStockValue: number;
  minStockUnit: StockUnit;
  active?: boolean;
}

export interface PaperMasterUpdateInput {
  name?: string;
  paperType?: string;
  size?: string;
  grammage?: number;
  basePackLabel?: string;
  minStockValue?: number;
  minStockUnit?: StockUnit;
  active?: boolean;
}

export type StockOperationInput =
  | {
      type: 'opening_balance';
      paperItemId: string;
      sealedPackCount: number;
      looseSheetCount: number;
      staffId?: string;
      staffName: string;
      reviewedBy?: string;
      jobOrReason: string;
      documentReference?: string;
    }
  | {
      type: 'receipt';
      paperItemId: string;
      unit: StockUnit;
      quantity: number;
      receiptMethod?: ReceiptMethod;
      packSheetCounts?: number[];
      totalSheets?: number;
      staffId?: string;
      staffName: string;
      jobOrReason: string;
      documentReference?: string;
    }
  | {
      type: 'issue';
      paperItemId: string;
      unit: StockUnit;
      quantity: number;
      staffId?: string;
      staffName: string;
      jobOrReason: string;
      documentReference?: string;
    }
  | {
      type: 'opening';
      paperItemId: string;
      countedSheetsInPack: number;
      staffId?: string;
      staffName: string;
      jobOrReason: string;
      documentReference?: string;
    }
  | {
      type: 'adjustment';
      paperItemId: string;
      unit: StockUnit;
      direction: 'increase' | 'decrease';
      quantity: number;
      staffId?: string;
      staffName: string;
      jobOrReason: string;
      documentReference?: string;
      relatedTransactionId?: string;
      linkedStockCountId?: string;
    };

export interface ComputedStockTransition {
  paperUpdate: {
    sealedPackCount: number;
    looseSheetCount: number;
    openingBalanceRecorded?: boolean;
    openingTransactionId?: string;
    lastTransactionId: string;
    updatedAt: unknown;
    updatedByUid: string;
  };
  transactionRecord: FirestoreTransactionRecord;
  packCountItems: FirestoreTransactionPackCount[];
}

function assertPositiveInt(value: number, label: string, max: number): number {
  if (!Number.isInteger(value) || value <= 0 || value > max) {
    throw new Error(`${label} ต้องเป็นจำนวนเต็มบวกไม่เกิน ${max}`);
  }
  return value;
}

function assertNonNegativeInt(value: number, label: string, max: number): number {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new Error(`${label} ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง ${max}`);
  }
  return value;
}

function assertNonBlank(value: string, label: string, maxLength: number): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) {
    throw new Error(`${label} ต้องไม่เว้นว่างและยาวไม่เกิน ${maxLength} ตัวอักษร`);
  }
  return trimmed;
}

export function buildPaperMasterCreatePayload(
  input: PaperMasterCreateInput,
  actorUid: string,
  timestampValue: unknown = serverTimestamp()
): FirestorePaperItem {
  const code = input.code.trim().toUpperCase();
  if (!code || code.length > 32 || !PAPER_CODE_REGEX.test(code)) {
    throw new Error('รหัสกระดาษไม่ถูกต้อง (อนุญาตเฉพาะ A-Z, 0-9, _ และ -)');
  }
  if (!ID_REGEX.test(actorUid)) {
    throw new Error('รหัสผู้ใช้งานไม่ถูกต้อง');
  }

  return {
    code,
    name: assertNonBlank(input.name, 'ชื่อกระดาษ', 120),
    paperType: assertNonBlank(input.paperType, 'ประเภทกระดาษ', 60),
    size: assertNonBlank(input.size, 'ขนาดกระดาษ', 32),
    grammage: assertPositiveInt(input.grammage, 'แกรมกระดาษ', 2000),
    basePackLabel: assertNonBlank(input.basePackLabel, 'หน่วยนับห่อ', 32),
    minStockValue: assertNonNegativeInt(input.minStockValue, 'เกณฑ์ขั้นต่ำ', MAX_PACK_COUNT),
    minStockUnit: input.minStockUnit,
    sealedPackCount: 0,
    looseSheetCount: 0,
    openingBalanceRecorded: false,
    active: input.active ?? true,
    createdAt: timestampValue,
    updatedAt: timestampValue,
    createdByUid: actorUid,
    updatedByUid: actorUid,
  };
}

export function buildPaperMasterUpdatePayload(
  input: PaperMasterUpdateInput,
  actorUid: string,
  timestampValue: unknown = serverTimestamp()
): Record<string, unknown> {
  if (!ID_REGEX.test(actorUid)) {
    throw new Error('รหัสผู้ใช้งานไม่ถูกต้อง');
  }

  const update: Record<string, unknown> = {
    updatedAt: timestampValue,
    updatedByUid: actorUid,
  };

  if (input.name !== undefined) update.name = assertNonBlank(input.name, 'ชื่อกระดาษ', 120);
  if (input.paperType !== undefined) {
    update.paperType = assertNonBlank(input.paperType, 'ประเภทกระดาษ', 60);
  }
  if (input.size !== undefined) update.size = assertNonBlank(input.size, 'ขนาดกระดาษ', 32);
  if (input.grammage !== undefined) {
    update.grammage = assertPositiveInt(input.grammage, 'แกรมกระดาษ', 2000);
  }
  if (input.basePackLabel !== undefined) {
    update.basePackLabel = assertNonBlank(input.basePackLabel, 'หน่วยนับห่อ', 32);
  }
  if (input.minStockValue !== undefined) {
    update.minStockValue = assertNonNegativeInt(
      input.minStockValue,
      'เกณฑ์ขั้นต่ำ',
      MAX_PACK_COUNT
    );
  }
  if (input.minStockUnit !== undefined) update.minStockUnit = input.minStockUnit;
  if (input.active !== undefined) update.active = Boolean(input.active);

  return update;
}

export function computeStockTransition(
  currentPaper: Pick<
    FirestorePaperItem,
    | 'code'
    | 'name'
    | 'sealedPackCount'
    | 'looseSheetCount'
    | 'openingBalanceRecorded'
    | 'lastTransactionId'
    | 'active'
  >,
  transactionId: string,
  operation: StockOperationInput,
  actorUid: string,
  timestampValue: unknown = serverTimestamp()
): ComputedStockTransition {
  if (!ID_REGEX.test(transactionId)) {
    throw new Error('รหัสรายการ Ledger ไม่ถูกต้อง');
  }
  if (!ID_REGEX.test(actorUid)) {
    throw new Error('รหัสผู้ใช้งานไม่ถูกต้อง');
  }
  if (!currentPaper.active) {
    throw new Error('ไม่สามารถทำรายการสต๊อกกับกระดาษที่ปิดใช้งานแล้ว');
  }

  const beforePacks = currentPaper.sealedPackCount;
  const beforeSheets = currentPaper.looseSheetCount;
  const staffName = assertNonBlank(operation.staffName, 'ชื่อผู้ทำรายการ', 100);
  const jobOrReason = assertNonBlank(operation.jobOrReason, 'ชื่องานหรือเหตุผล', 300);

  if (operation.staffId !== undefined && !ID_REGEX.test(operation.staffId)) {
    throw new Error('รหัสพนักงานไม่ถูกต้อง');
  }

  let afterPacks = beforePacks;
  let afterSheets = beforeSheets;
  let unit: StockUnit = 'ห่อ';
  let quantity = 0;
  let receiptMethod: ReceiptMethod | undefined;
  let totalSheets: number | undefined;
  let reviewedBy: string | undefined;
  let relatedTransactionId: string | undefined;
  let linkedStockCountId: string | undefined;
  let openingBalanceRecordedUpdate: boolean | undefined;
  let openingTransactionIdUpdate: string | undefined;
  const packCountItems: FirestoreTransactionPackCount[] = [];

  switch (operation.type) {
    case 'opening_balance': {
      if (currentPaper.openingBalanceRecorded || currentPaper.lastTransactionId) {
        throw new Error('รายการกระดาษนี้บันทึกยอดตั้งต้นหรือมีรายการเคลื่อนไหวแล้ว');
      }
      if (beforePacks !== 0 || beforeSheets !== 0) {
        throw new Error('ยอดตั้งต้นสามารถบันทึกได้เฉพาะรายการที่ยอดระบบยังเป็น 0 เท่านั้น');
      }
      afterPacks = assertNonNegativeInt(
        operation.sealedPackCount,
        'จำนวนห่อตั้งต้น',
        MAX_PACK_COUNT
      );
      afterSheets = assertNonNegativeInt(
        operation.looseSheetCount,
        'จำนวนแผ่นเศษตั้งต้น',
        MAX_SHEET_COUNT
      );
      if (afterPacks > 0 || afterSheets === 0) {
        unit = 'ห่อ';
        quantity = afterPacks;
      } else {
        unit = 'แผ่น';
        quantity = afterSheets;
      }
      if (operation.reviewedBy !== undefined && operation.reviewedBy.trim()) {
        reviewedBy = assertNonBlank(operation.reviewedBy, 'ผู้ทบทวน', 100);
      }
      openingBalanceRecordedUpdate = true;
      openingTransactionIdUpdate = transactionId;
      break;
    }

    case 'receipt': {
      unit = operation.unit;
      quantity = assertPositiveInt(operation.quantity, 'จำนวนรับเข้า', MAX_SHEET_COUNT);
      if (unit === 'ห่อ') {
        assertPositiveInt(quantity, 'จำนวนห่อรับเข้า', MAX_PACK_COUNT);
        if (!operation.receiptMethod) {
          throw new Error('กรุณาเลือกวิธีบันทึกจำนวนแผ่น (per-pack หรือ total)');
        }
        receiptMethod = operation.receiptMethod;
        if (receiptMethod === 'per-pack') {
          if (quantity > MAX_PER_PACK_RECEIPT_PACKS) {
            throw new Error(
              `การรับเข้าแบบนับแยกห่อรองรับสูงสุด ${MAX_PER_PACK_RECEIPT_PACKS} ห่อต่อครั้ง`
            );
          }
          const counts = operation.packSheetCounts ?? [];
          if (counts.length !== quantity) {
            throw new Error('จำนวนรายการแผ่นต่อห่อไม่ตรงกับจำนวนห่อที่รับเข้า');
          }
          let sumSheets = 0;
          counts.forEach((sheetCount, idx) => {
            const validSheets = assertPositiveInt(
              sheetCount,
              `จำนวนแผ่นห่อที่ ${idx + 1}`,
              MAX_SHEETS_PER_PACK
            );
            sumSheets += validSheets;
            packCountItems.push({
              transactionId,
              paperItemId: operation.paperItemId,
              packNumber: idx + 1,
              sheetCount: validSheets,
              createdAt: timestampValue,
              createdByUid: actorUid,
            });
          });
          totalSheets = sumSheets;
        } else {
          totalSheets = assertPositiveInt(
            operation.totalSheets ?? 0,
            'จำนวนแผ่นรวม',
            MAX_SHEET_COUNT
          );
        }
        afterPacks = beforePacks + quantity;
      } else {
        afterSheets = beforeSheets + quantity;
        if (operation.totalSheets !== undefined) {
          totalSheets = assertPositiveInt(
            operation.totalSheets,
            'จำนวนแผ่นรวม',
            MAX_SHEET_COUNT
          );
          if (totalSheets !== quantity) {
            throw new Error('totalSheets ต้องเท่ากับจำนวนแผ่นที่รับเข้า');
          }
        }
      }
      break;
    }

    case 'issue': {
      unit = operation.unit;
      quantity = assertPositiveInt(operation.quantity, 'จำนวนเบิกออก', MAX_SHEET_COUNT);
      if (unit === 'ห่อ') {
        if (beforePacks < quantity) {
          throw new Error('จำนวนห่อยังไม่แกะคงเหลือไม่เพียงพอสำหรับการเบิก');
        }
        afterPacks = beforePacks - quantity;
      } else {
        if (beforeSheets < quantity) {
          throw new Error('จำนวนแผ่นเศษคงเหลือไม่เพียงพอสำหรับการเบิก');
        }
        afterSheets = beforeSheets - quantity;
      }
      break;
    }

    case 'opening': {
      unit = 'แผ่น';
      quantity = assertPositiveInt(
        operation.countedSheetsInPack,
        'จำนวนแผ่นที่นับได้จริงจากห่อที่เปิด',
        MAX_SHEETS_PER_PACK
      );
      if (beforePacks < 1) {
        throw new Error('ไม่มีห่อยังไม่แกะคงเหลือสำหรับเปิดห่อ');
      }
      afterPacks = beforePacks - 1;
      afterSheets = beforeSheets + quantity;
      break;
    }

    case 'adjustment': {
      unit = operation.unit;
      quantity = assertPositiveInt(operation.quantity, 'จำนวนที่ปรับปรุง', MAX_SHEET_COUNT);
      if (operation.relatedTransactionId !== undefined) {
        if (!ID_REGEX.test(operation.relatedTransactionId)) {
          throw new Error('รหัสรายการที่อ้างอิงไม่ถูกต้อง');
        }
        relatedTransactionId = operation.relatedTransactionId;
      }
      if (operation.linkedStockCountId !== undefined) {
        if (!ID_REGEX.test(operation.linkedStockCountId)) {
          throw new Error('รหัสรอบตรวจนับที่อ้างอิงไม่ถูกต้อง');
        }
        linkedStockCountId = operation.linkedStockCountId;
      }
      if (unit === 'ห่อ') {
        if (operation.direction === 'increase') {
          afterPacks = beforePacks + quantity;
        } else {
          if (beforePacks < quantity) {
            throw new Error('ไม่สามารถปรับลดห่อจนยอดคงเหลือติดลบได้');
          }
          afterPacks = beforePacks - quantity;
        }
      } else {
        if (operation.direction === 'increase') {
          afterSheets = beforeSheets + quantity;
        } else {
          if (beforeSheets < quantity) {
            throw new Error('ไม่สามารถปรับลดแผ่นเศษจนยอดคงเหลือติดลบได้');
          }
          afterSheets = beforeSheets - quantity;
        }
      }
      break;
    }
  }

  const transactionRecord: FirestoreTransactionRecord = {
    paperItemId: operation.paperItemId,
    paperCode: currentPaper.code,
    paperName: currentPaper.name,
    type: operation.type as FirestoreTransactionType,
    quantity,
    unit,
    staffName,
    jobOrReason,
    beforeSealedPackCount: beforePacks,
    afterSealedPackCount: afterPacks,
    beforeLooseSheetCount: beforeSheets,
    afterLooseSheetCount: afterSheets,
    createdAt: timestampValue,
    createdByUid: actorUid,
    ...(receiptMethod ? { receiptMethod } : {}),
    ...(totalSheets !== undefined ? { totalSheets } : {}),
    ...(operation.staffId ? { staffId: operation.staffId } : {}),
    ...(reviewedBy ? { reviewedBy } : {}),
    ...(operation.documentReference?.trim()
      ? { documentReference: operation.documentReference.trim().slice(0, 80) }
      : {}),
    ...(relatedTransactionId ? { relatedTransactionId } : {}),
    ...(linkedStockCountId ? { linkedStockCountId } : {}),
  };

  return {
    paperUpdate: {
      sealedPackCount: afterPacks,
      looseSheetCount: afterSheets,
      ...(openingBalanceRecordedUpdate !== undefined
        ? { openingBalanceRecorded: openingBalanceRecordedUpdate }
        : {}),
      ...(openingTransactionIdUpdate
        ? { openingTransactionId: openingTransactionIdUpdate }
        : {}),
      lastTransactionId: transactionId,
      updatedAt: timestampValue,
      updatedByUid: actorUid,
    },
    transactionRecord,
    packCountItems,
  };
}

export async function createPaperMaster(
  paperItemId: string,
  input: PaperMasterCreateInput,
  actorUid: string
): Promise<void> {
  if (!ID_REGEX.test(paperItemId)) {
    throw new Error('รหัสเอกสารกระดาษไม่ถูกต้อง');
  }
  const path = `paperItems/${paperItemId}`;
  try {
    const payload = buildPaperMasterCreatePayload(input, actorUid);
    await setDoc(doc(db, 'paperItems', paperItemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePaperMaster(
  paperItemId: string,
  input: PaperMasterUpdateInput,
  actorUid: string
): Promise<void> {
  if (!ID_REGEX.test(paperItemId)) {
    throw new Error('รหัสเอกสารกระดาษไม่ถูกต้อง');
  }
  const path = `paperItems/${paperItemId}`;
  try {
    const payload = buildPaperMasterUpdatePayload(input, actorUid);
    await updateDoc(doc(db, 'paperItems', paperItemId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function commitAtomicStockTransaction(
  operation: StockOperationInput,
  actorUid: string
): Promise<string> {
  const txRef = doc(collection(db, 'transactions'));
  const paperRef = doc(db, 'paperItems', operation.paperItemId);
  const path = `transactions/${txRef.id}`;

  try {
    await runTransaction(db, async (tx) => {
      const paperSnap = await tx.get(paperRef);
      if (!paperSnap.exists()) {
        throw new Error('ไม่พบข้อมูลวัสดุกระดาษที่ต้องการทำรายการ');
      }

      const paperData = paperSnap.data() as FirestorePaperItem;
      const computed = computeStockTransition(
        paperData,
        txRef.id,
        operation,
        actorUid,
        serverTimestamp()
      );

      tx.set(txRef, computed.transactionRecord);
      tx.update(paperRef, computed.paperUpdate);

      for (const packItem of computed.packCountItems) {
        const packRef = doc(
          db,
          'transactions',
          txRef.id,
          'packCounts',
          String(packItem.packNumber)
        );
        tx.set(packRef, packItem);
      }
    });
    return txRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
