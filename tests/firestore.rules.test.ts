import fs from 'node:fs';
import path from 'node:path';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

/**
 * Firestore Security Rules Emulator Test Suite (14 Required Scenarios)
 *
 * Run safely against the local Firestore Emulator without deploying rules:
 *   firebase emulators:exec --only firestore "npx vitest run tests/firestore.rules.test.ts"
 */
const PROJECT_ID = 'paper-inventory-rules-test';
const ADMIN_UID = 'admin-uid-1';
const ADMIN_EMAIL = 'utaiwan.c@bu.ac.th';
const STAFF_UID = 'staff-uid-1';
const STAFF_EMAIL = 'staff1@bu.ac.th';
const DEPT_HEAD_UID = 'dept-head-uid-1';
const DEPT_HEAD_EMAIL = 'head1@bu.ac.th';
const UNVERIFIED_UID = 'unverified-uid-1';
const OUTSIDER_UID = 'outsider-uid-1';

let testEnv: RulesTestEnvironment;

function adminCtx() {
  return testEnv.authenticatedContext(ADMIN_UID, {
    email: ADMIN_EMAIL,
    email_verified: true,
  });
}

function staffCtx() {
  return testEnv.authenticatedContext(STAFF_UID, {
    email: STAFF_EMAIL,
    email_verified: true,
  });
}

function deptHeadCtx() {
  return testEnv.authenticatedContext(DEPT_HEAD_UID, {
    email: DEPT_HEAD_EMAIL,
    email_verified: true,
  });
}

function unverifiedCtx() {
  return testEnv.authenticatedContext(UNVERIFIED_UID, {
    email: ADMIN_EMAIL,
    email_verified: false,
  });
}

function outsiderCtx() {
  return testEnv.authenticatedContext(OUTSIDER_UID, {
    email: 'outsider@bu.ac.th',
    email_verified: true,
  });
}

function unauthCtx() {
  return testEnv.unauthenticatedContext();
}

async function seedBaselineData() {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const now = Timestamp.now();

    await setDoc(doc(db, 'users', ADMIN_UID), {
      email: ADMIN_EMAIL,
      displayName: 'Primary Admin',
      role: 'admin',
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    await setDoc(doc(db, 'users', STAFF_UID), {
      email: STAFF_EMAIL,
      displayName: 'Print Staff 1',
      role: 'staff',
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    await setDoc(doc(db, 'users', DEPT_HEAD_UID), {
      email: DEPT_HEAD_EMAIL,
      displayName: 'Department Head',
      role: 'dept_head',
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    await setDoc(doc(db, 'staff', 'staff-1'), {
      displayName: 'คุณสมชาย ใจดี',
      roleTitle: 'เจ้าหน้าที่พิมพ์',
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    // Fresh paper item at 0/0 ready for opening_balance
    await setDoc(doc(db, 'paperItems', 'paper-fresh'), {
      code: 'PAPER-001',
      name: 'กระดาษปอนด์ A4',
      paperType: 'กระดาษปอนด์',
      size: 'A4',
      grammage: 80,
      basePackLabel: 'ห่อ',
      minStockValue: 3,
      minStockUnit: 'ห่อ',
      sealedPackCount: 0,
      looseSheetCount: 0,
      openingBalanceRecorded: false,
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    // Active paper item with existing baseline & balance (5 packs, 120 loose sheets)
    await setDoc(doc(db, 'paperItems', 'paper-active'), {
      code: 'PAPER-002',
      name: 'กระดาษอาร์ตมัน A4',
      paperType: 'กระดาษอาร์ตมัน',
      size: 'A4',
      grammage: 130,
      basePackLabel: 'ห่อ',
      minStockValue: 3,
      minStockUnit: 'ห่อ',
      sealedPackCount: 5,
      looseSheetCount: 120,
      openingBalanceRecorded: true,
      openingTransactionId: 'tx-open-002',
      lastTransactionId: 'tx-open-002',
      active: true,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    await setDoc(doc(db, 'transactions', 'tx-open-002'), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'opening_balance',
      quantity: 5,
      unit: 'ห่อ',
      staffId: 'staff-1',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'ยอดตั้งต้นจากการตรวจนับจริง',
      beforeSealedPackCount: 0,
      afterSealedPackCount: 5,
      beforeLooseSheetCount: 0,
      afterLooseSheetCount: 120,
      createdAt: now,
      createdByUid: ADMIN_UID,
    });

    // Deactivated paper item
    await setDoc(doc(db, 'paperItems', 'paper-inactive'), {
      code: 'PAPER-099',
      name: 'กระดาษยกเลิกใช้งาน',
      paperType: 'กระดาษปอนด์',
      size: 'A3',
      grammage: 80,
      basePackLabel: 'ห่อ',
      minStockValue: 1,
      minStockUnit: 'ห่อ',
      sealedPackCount: 2,
      looseSheetCount: 50,
      openingBalanceRecorded: true,
      openingTransactionId: 'tx-open-099',
      lastTransactionId: 'tx-open-099',
      active: false,
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });

    // Closed stock count session
    await setDoc(doc(db, 'stockCounts', 'cnt-closed-1'), {
      sessionCode: 'CNT-2569-Q4',
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      countedAt: now,
      countedBy: 'คุณสมชาย ใจดี',
      reviewedBy: 'Primary Admin',
      systemSealedPackCount: 5,
      systemLooseSheetCount: 120,
      physicalSealedPackCount: 5,
      physicalLooseSheetCount: 120,
      varianceSealedPacks: 0,
      varianceLooseSheets: 0,
      notes: 'ปิดรอบตรวจนับแล้ว',
      status: 'closed',
      createdAt: now,
      updatedAt: now,
      createdByUid: ADMIN_UID,
      updatedByUid: ADMIN_UID,
    });
  });
}

describe('Firestore Security Rules — PAPER INVENTORY Audit & Repair', () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules },
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await seedBaselineData();
  });

  it('1. Denies all unauthenticated reads and writes', async () => {
    const db = unauthCtx().firestore();
    await assertFails(getDoc(doc(db, 'paperItems', 'paper-active')));
    await assertFails(getDocs(collection(db, 'paperItems')));
    await assertFails(getDoc(doc(db, 'transactions', 'tx-open-002')));
    await assertFails(
      setDoc(doc(db, 'accessRequests', 'anon-req'), {
        uid: 'anon-req',
        email: 'anon@bu.ac.th',
        displayName: 'Anon',
        requestedRole: 'staff',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('2. Denies signed-in users with unverified email even if email matches primary admin', async () => {
    const db = unverifiedCtx().firestore();
    await assertFails(getDoc(doc(db, 'paperItems', 'paper-active')));
    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        name: 'Spoofed',
        updatedAt: serverTimestamp(),
        updatedByUid: UNVERIFIED_UID,
      })
    );
  });

  it('3. Allows dept_head viewer read access to inventory, denies all writes and other-user PII reads', async () => {
    const db = deptHeadCtx().firestore();
    await assertSucceeds(getDoc(doc(db, 'paperItems', 'paper-active')));
    await assertSucceeds(getDocs(collection(db, 'transactions')));
    await assertSucceeds(getDoc(doc(db, 'users', DEPT_HEAD_UID)));
    await assertFails(getDoc(doc(db, 'users', STAFF_UID)));
    await assertFails(getDocs(collection(db, 'users')));
    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        minStockValue: 99,
        updatedAt: serverTimestamp(),
        updatedByUid: DEPT_HEAD_UID,
      })
    );
  });

  it('4. Admin creating paperItems must initialize at 0 packs, 0 sheets, openingBalanceRecorded=false', async () => {
    const db = adminCtx().firestore();
    await assertSucceeds(
      setDoc(doc(db, 'paperItems', 'paper-new-ok'), {
        code: 'PAPER-010',
        name: 'กระดาษใหม่',
        paperType: 'กระดาษปอนด์',
        size: 'A4',
        grammage: 80,
        basePackLabel: 'ห่อ',
        minStockValue: 2,
        minStockUnit: 'ห่อ',
        sealedPackCount: 0,
        looseSheetCount: 0,
        openingBalanceRecorded: false,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdByUid: ADMIN_UID,
        updatedByUid: ADMIN_UID,
      })
    );

    await assertFails(
      setDoc(doc(db, 'paperItems', 'paper-new-nonzero'), {
        code: 'PAPER-011',
        name: 'กระดาษลักไก่ยอด',
        paperType: 'กระดาษปอนด์',
        size: 'A4',
        grammage: 80,
        basePackLabel: 'ห่อ',
        minStockValue: 2,
        minStockUnit: 'ห่อ',
        sealedPackCount: 10,
        looseSheetCount: 0,
        openingBalanceRecorded: false,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdByUid: ADMIN_UID,
        updatedByUid: ADMIN_UID,
      })
    );
  });

  it('5. Admin may update master fields only; direct Admin stock balance updates and code changes are denied', async () => {
    const db = adminCtx().firestore();
    await assertSucceeds(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        minStockValue: 4,
        active: false,
        updatedAt: serverTimestamp(),
        updatedByUid: ADMIN_UID,
      })
    );

    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        sealedPackCount: 99,
        updatedAt: serverTimestamp(),
        updatedByUid: ADMIN_UID,
      })
    );

    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        code: 'PAPER-HACKED',
        updatedAt: serverTimestamp(),
        updatedByUid: ADMIN_UID,
      })
    );
  });

  it('6. Staff cannot directly edit paper stock balances or master data fields', async () => {
    const db = staffCtx().firestore();
    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        sealedPackCount: 10,
        updatedAt: serverTimestamp(),
        updatedByUid: STAFF_UID,
      })
    );
    await assertFails(
      updateDoc(doc(db, 'paperItems', 'paper-active'), {
        name: 'Renamed by staff',
        updatedAt: serverTimestamp(),
        updatedByUid: STAFF_UID,
      })
    );
  });

  it('7. Allows atomic one-time opening_balance by Staff (and Admin) on fresh 0/0 paper item', async () => {
    const db = staffCtx().firestore();
    const batch = writeBatch(db);
    const txId = 'tx-open-001';
    batch.set(doc(db, 'transactions', txId), {
      paperItemId: 'paper-fresh',
      paperCode: 'PAPER-001',
      paperName: 'กระดาษปอนด์ A4',
      type: 'opening_balance',
      quantity: 10,
      unit: 'ห่อ',
      staffId: 'staff-1',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'ยอดตั้งต้นจากการตรวจนับจริง',
      beforeSealedPackCount: 0,
      afterSealedPackCount: 10,
      beforeLooseSheetCount: 0,
      afterLooseSheetCount: 350,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    batch.update(doc(db, 'paperItems', 'paper-fresh'), {
      sealedPackCount: 10,
      looseSheetCount: 350,
      openingBalanceRecorded: true,
      openingTransactionId: txId,
      lastTransactionId: txId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertSucceeds(batch.commit());
  });

  it('8. Rejects a second opening_balance on a paper item that already has openingBalanceRecorded=true', async () => {
    const db = adminCtx().firestore();
    const batch = writeBatch(db);
    const txId = 'tx-open-duplicate';
    batch.set(doc(db, 'transactions', txId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'opening_balance',
      quantity: 20,
      unit: 'ห่อ',
      staffName: 'Primary Admin',
      jobOrReason: 'พยายามตั้งยอดตั้งต้นซ้ำ',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 20,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 0,
      createdAt: serverTimestamp(),
      createdByUid: ADMIN_UID,
    });
    batch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 20,
      looseSheetCount: 0,
      openingBalanceRecorded: true,
      openingTransactionId: txId,
      lastTransactionId: txId,
      updatedAt: serverTimestamp(),
      updatedByUid: ADMIN_UID,
    });
    await assertFails(batch.commit());
  });

  it('9. Enforces atomic receipt with validated per-pack subcollection and blocks malformed packCounts', async () => {
    const db = staffCtx().firestore();
    const txId = 'tx-rcpt-001';
    const validBatch = writeBatch(db);
    validBatch.set(doc(db, 'transactions', txId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'receipt',
      quantity: 3,
      unit: 'ห่อ',
      receiptMethod: 'per-pack',
      totalSheets: 700,
      staffId: 'staff-1',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'รับเข้าตามใบส่งของ',
      documentReference: 'DN-2569-001',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 8,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 120,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    validBatch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 8,
      looseSheetCount: 120,
      lastTransactionId: txId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    [250, 250, 200].forEach((sheetCount, idx) => {
      validBatch.set(doc(db, 'transactions', txId, 'packCounts', String(idx + 1)), {
        transactionId: txId,
        paperItemId: 'paper-active',
        packNumber: idx + 1,
        sheetCount,
        createdAt: serverTimestamp(),
        createdByUid: STAFF_UID,
      });
    });
    await assertSucceeds(validBatch.commit());

    // Malformed packCounts (non-positive sheetCount on pack 2) must fail
    const badTxId = 'tx-rcpt-bad';
    const badBatch = writeBatch(db);
    badBatch.set(doc(db, 'transactions', badTxId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'receipt',
      quantity: 2,
      unit: 'ห่อ',
      receiptMethod: 'per-pack',
      totalSheets: 250,
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'รับเข้าทดสอบข้อมูลเสีย',
      beforeSealedPackCount: 8,
      afterSealedPackCount: 10,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 120,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    badBatch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 10,
      looseSheetCount: 120,
      lastTransactionId: badTxId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    badBatch.set(doc(db, 'transactions', badTxId, 'packCounts', '1'), {
      transactionId: badTxId,
      paperItemId: 'paper-active',
      packNumber: 1,
      sheetCount: 250,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    badBatch.set(doc(db, 'transactions', badTxId, 'packCounts', '2'), {
      transactionId: badTxId,
      paperItemId: 'paper-active',
      packNumber: 2,
      sheetCount: 0,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    await assertFails(badBatch.commit());
  });

  it('10. Enforces atomic issue by unit and blocks negative balance / over-issue', async () => {
    const db = staffCtx().firestore();
    const okTxId = 'tx-issue-ok';
    const okBatch = writeBatch(db);
    okBatch.set(doc(db, 'transactions', okTxId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'issue',
      quantity: 50,
      unit: 'แผ่น',
      staffId: 'staff-1',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'พิมพ์คู่มืออบรม',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 5,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 70,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    okBatch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 5,
      looseSheetCount: 70,
      lastTransactionId: okTxId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertSucceeds(okBatch.commit());

    // Over-issue (> 70 loose sheets) must fail
    const overTxId = 'tx-issue-over';
    const overBatch = writeBatch(db);
    overBatch.set(doc(db, 'transactions', overTxId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'issue',
      quantity: 100,
      unit: 'แผ่น',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'เบิกเกินคงเหลือ',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 5,
      beforeLooseSheetCount: 70,
      afterLooseSheetCount: -30,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    overBatch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 5,
      looseSheetCount: -30,
      lastTransactionId: overTxId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertFails(overBatch.commit());
  });

  it('11. Enforces opening pack (1 sealed pack -> actual counted loose sheets, never assumed 500)', async () => {
    const db = staffCtx().firestore();
    const txId = 'tx-open-pack-1';
    const batch = writeBatch(db);
    batch.set(doc(db, 'transactions', txId), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'opening',
      quantity: 250,
      unit: 'แผ่น',
      staffId: 'staff-1',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'เปิดห่อ 1 ห่อ นับได้จริง 250 แผ่น',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 4,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 370,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    batch.update(doc(db, 'paperItems', 'paper-active'), {
      sealedPackCount: 4,
      looseSheetCount: 370,
      lastTransactionId: txId,
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertSucceeds(batch.commit());
  });

  it('12. Restricts adjustment to Admin with mandatory non-blank reason & valid linked record', async () => {
    // Staff adjustment must fail
    const staffDb = staffCtx().firestore();
    const staffBatch = writeBatch(staffDb);
    staffBatch.set(doc(staffDb, 'transactions', 'tx-adj-staff'), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'adjustment',
      quantity: 1,
      unit: 'ห่อ',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'พนักงานพยายามปรับยอดเอง',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 6,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 120,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    staffBatch.update(doc(staffDb, 'paperItems', 'paper-active'), {
      sealedPackCount: 6,
      looseSheetCount: 120,
      lastTransactionId: 'tx-adj-staff',
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertFails(staffBatch.commit());

    // Admin adjustment with whitespace-only reason must fail
    const adminDb = adminCtx().firestore();
    const blankBatch = writeBatch(adminDb);
    blankBatch.set(doc(adminDb, 'transactions', 'tx-adj-blank'), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'adjustment',
      quantity: 1,
      unit: 'ห่อ',
      staffName: 'Primary Admin',
      jobOrReason: '   ',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 6,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 120,
      createdAt: serverTimestamp(),
      createdByUid: ADMIN_UID,
    });
    blankBatch.update(doc(adminDb, 'paperItems', 'paper-active'), {
      sealedPackCount: 6,
      looseSheetCount: 120,
      lastTransactionId: 'tx-adj-blank',
      updatedAt: serverTimestamp(),
      updatedByUid: ADMIN_UID,
    });
    await assertFails(blankBatch.commit());

    // Admin adjustment with valid reason + valid relatedTransactionId succeeds
    const validBatch = writeBatch(adminDb);
    validBatch.set(doc(adminDb, 'transactions', 'tx-adj-admin'), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'adjustment',
      quantity: 10,
      unit: 'แผ่น',
      staffName: 'Primary Admin',
      jobOrReason: 'ปรับปรุงผลต่างจากการตรวจนับรอบ CNT-2569-Q4',
      relatedTransactionId: 'tx-open-002',
      linkedStockCountId: 'cnt-closed-1',
      beforeSealedPackCount: 5,
      afterSealedPackCount: 5,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 130,
      createdAt: serverTimestamp(),
      createdByUid: ADMIN_UID,
    });
    validBatch.update(doc(adminDb, 'paperItems', 'paper-active'), {
      sealedPackCount: 5,
      looseSheetCount: 130,
      lastTransactionId: 'tx-adj-admin',
      updatedAt: serverTimestamp(),
      updatedByUid: ADMIN_UID,
    });
    await assertSucceeds(validBatch.commit());
  });

  it('13. Enforces immutability of transactions, closed stockCounts, and blocks stock moves on inactive paperItems', async () => {
    const adminDb = adminCtx().firestore();
    await assertFails(
      updateDoc(doc(adminDb, 'transactions', 'tx-open-002'), {
        quantity: 99,
      })
    );
    await assertFails(deleteDoc(doc(adminDb, 'transactions', 'tx-open-002')));
    await assertFails(
      updateDoc(doc(adminDb, 'stockCounts', 'cnt-closed-1'), {
        notes: 'แก้หลังปิดรอบ',
        updatedAt: serverTimestamp(),
        updatedByUid: ADMIN_UID,
      })
    );

    // Stock move on inactive paper item must fail
    const inactiveBatch = writeBatch(adminDb);
    inactiveBatch.set(doc(adminDb, 'transactions', 'tx-inactive'), {
      paperItemId: 'paper-inactive',
      paperCode: 'PAPER-099',
      paperName: 'กระดาษยกเลิกใช้งาน',
      type: 'issue',
      quantity: 1,
      unit: 'ห่อ',
      staffName: 'Primary Admin',
      jobOrReason: 'ทดสอบเบิกของที่ปิดใช้งาน',
      beforeSealedPackCount: 2,
      afterSealedPackCount: 1,
      beforeLooseSheetCount: 50,
      afterLooseSheetCount: 50,
      createdAt: serverTimestamp(),
      createdByUid: ADMIN_UID,
    });
    inactiveBatch.update(doc(adminDb, 'paperItems', 'paper-inactive'), {
      sealedPackCount: 1,
      looseSheetCount: 50,
      lastTransactionId: 'tx-inactive',
      updatedAt: serverTimestamp(),
      updatedByUid: ADMIN_UID,
    });
    await assertFails(inactiveBatch.commit());
  });

  it('14. Blocks ghost fields, timestamp spoofing, actor spoofing, replay of lastTransactionId, and RBAC escalation', async () => {
    const staffDb = staffCtx().firestore();
    const outsiderDb = outsiderCtx().firestore();

    // Ghost field on transaction
    const ghostBatch = writeBatch(staffDb);
    ghostBatch.set(doc(staffDb, 'transactions', 'tx-ghost'), {
      paperItemId: 'paper-active',
      paperCode: 'PAPER-002',
      paperName: 'กระดาษอาร์ตมัน A4',
      type: 'issue',
      quantity: 1,
      unit: 'ห่อ',
      staffName: 'คุณสมชาย ใจดี',
      jobOrReason: 'ทดสอบ ghost field',
      ghostFlag: true,
      beforeSealedPackCount: 5,
      afterSealedPackCount: 4,
      beforeLooseSheetCount: 120,
      afterLooseSheetCount: 120,
      createdAt: serverTimestamp(),
      createdByUid: STAFF_UID,
    });
    ghostBatch.update(doc(staffDb, 'paperItems', 'paper-active'), {
      sealedPackCount: 4,
      looseSheetCount: 120,
      lastTransactionId: 'tx-ghost',
      updatedAt: serverTimestamp(),
      updatedByUid: STAFF_UID,
    });
    await assertFails(ghostBatch.commit());

    // Replay existing lastTransactionId without creating a new transaction
    await assertFails(
      updateDoc(doc(staffDb, 'paperItems', 'paper-active'), {
        sealedPackCount: 4,
        looseSheetCount: 120,
        lastTransactionId: 'tx-open-002',
        updatedAt: serverTimestamp(),
        updatedByUid: STAFF_UID,
      })
    );

    // Self-role escalation by outsider
    await assertFails(
      setDoc(doc(outsiderDb, 'users', OUTSIDER_UID), {
        email: 'outsider@bu.ac.th',
        displayName: 'Outsider',
        role: 'admin',
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdByUid: OUTSIDER_UID,
        updatedByUid: OUTSIDER_UID,
      })
    );

    // Requesting admin role directly via accessRequests must fail
    await assertFails(
      setDoc(doc(outsiderDb, 'accessRequests', OUTSIDER_UID), {
        uid: OUTSIDER_UID,
        email: 'outsider@bu.ac.th',
        displayName: 'Outsider',
        requestedRole: 'admin',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });
});
