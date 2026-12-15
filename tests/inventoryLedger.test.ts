import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildPaperMasterCreatePayload,
  buildPaperMasterUpdatePayload,
  computeStockTransition,
} from '../src/lib/inventoryLedger';

describe('Inventory Ledger & Rules Static Integrity Verification', () => {
  it('initializes new paper master records at 0 packs / 0 sheets with openingBalanceRecorded=false', () => {
    const payload = buildPaperMasterCreatePayload(
      {
        code: 'paper-001',
        name: 'กระดาษปอนด์ A4',
        paperType: 'กระดาษปอนด์',
        size: 'A4',
        grammage: 80,
        basePackLabel: 'ห่อ',
        minStockValue: 3,
        minStockUnit: 'ห่อ',
      },
      'admin-uid-1',
      'SERVER_TIMESTAMP'
    );

    expect(payload.code).toBe('PAPER-001');
    expect(payload.sealedPackCount).toBe(0);
    expect(payload.looseSheetCount).toBe(0);
    expect(payload.openingBalanceRecorded).toBe(false);
    expect(payload.openingTransactionId).toBeUndefined();
    expect(payload.lastTransactionId).toBeUndefined();
  });

  it('master update helper never includes sealedPackCount or looseSheetCount', () => {
    const update = buildPaperMasterUpdatePayload(
      { name: 'กระดาษปอนด์ A4 รุ่นใหม่', minStockValue: 5, active: false },
      'admin-uid-1',
      'SERVER_TIMESTAMP'
    );

    expect(update).not.toHaveProperty('sealedPackCount');
    expect(update).not.toHaveProperty('looseSheetCount');
    expect(update).not.toHaveProperty('openingBalanceRecorded');
    expect(update).not.toHaveProperty('lastTransactionId');
    expect(update.active).toBe(false);
  });

  it('computes one-time opening_balance and rejects second opening_balance', () => {
    const freshPaper = {
      code: 'PAPER-001',
      name: 'กระดาษปอนด์ A4',
      sealedPackCount: 0,
      looseSheetCount: 0,
      openingBalanceRecorded: false,
      active: true,
    };

    const opening = computeStockTransition(
      freshPaper,
      'tx-open-1',
      {
        type: 'opening_balance',
        paperItemId: 'paper-1',
        sealedPackCount: 10,
        looseSheetCount: 350,
        staffName: 'คุณสมชาย ใจดี',
        jobOrReason: 'ยอดตั้งต้นจากการตรวจนับจริง',
      },
      'staff-uid-1',
      'SERVER_TIMESTAMP'
    );

    expect(opening.paperUpdate.openingBalanceRecorded).toBe(true);
    expect(opening.paperUpdate.openingTransactionId).toBe('tx-open-1');
    expect(opening.paperUpdate.sealedPackCount).toBe(10);
    expect(opening.paperUpdate.looseSheetCount).toBe(350);
    expect(opening.transactionRecord.quantity).toBe(10);
    expect(opening.transactionRecord.unit).toBe('ห่อ');

    expect(() =>
      computeStockTransition(
        {
          ...freshPaper,
          sealedPackCount: 10,
          looseSheetCount: 350,
          openingBalanceRecorded: true,
          lastTransactionId: 'tx-open-1',
        },
        'tx-open-2',
        {
          type: 'opening_balance',
          paperItemId: 'paper-1',
          sealedPackCount: 12,
          looseSheetCount: 0,
          staffName: 'Admin',
          jobOrReason: 'ลองบันทึกซ้ำ',
        },
        'admin-uid-1',
        'SERVER_TIMESTAMP'
      )
    ).toThrow();
  });

  it('builds per-pack receipt packCounts subcollection items without assuming 500 sheets/pack', () => {
    const result = computeStockTransition(
      {
        code: 'PAPER-002',
        name: 'กระดาษอาร์ตมัน A4',
        sealedPackCount: 1,
        looseSheetCount: 120,
        openingBalanceRecorded: true,
        lastTransactionId: 'tx-1',
        active: true,
      },
      'tx-rcpt-1',
      {
        type: 'receipt',
        paperItemId: 'paper-2',
        unit: 'ห่อ',
        quantity: 3,
        receiptMethod: 'per-pack',
        packSheetCounts: [250, 250, 200],
        staffName: 'คุณสมชาย ใจดี',
        jobOrReason: 'รับเข้าตามใบส่งของ',
      },
      'staff-uid-1',
      'SERVER_TIMESTAMP'
    );

    expect(result.paperUpdate.sealedPackCount).toBe(4);
    expect(result.paperUpdate.looseSheetCount).toBe(120);
    expect(result.transactionRecord.receiptMethod).toBe('per-pack');
    expect(result.transactionRecord.totalSheets).toBe(700);
    expect(result.packCountItems).toHaveLength(3);
    expect(result.packCountItems.map((p) => p.sheetCount)).toEqual([250, 250, 200]);
  });

  it('prevents negative balance on issue and enforces actual counted sheets on opening pack', () => {
    const paper = {
      code: 'PAPER-002',
      name: 'กระดาษอาร์ตมัน A4',
      sealedPackCount: 2,
      looseSheetCount: 40,
      openingBalanceRecorded: true,
      lastTransactionId: 'tx-1',
      active: true,
    };

    expect(() =>
      computeStockTransition(
        paper,
        'tx-issue-over',
        {
          type: 'issue',
          paperItemId: 'paper-2',
          unit: 'แผ่น',
          quantity: 41,
          staffName: 'คุณสมชาย ใจดี',
          jobOrReason: 'เบิกเกินสต๊อก',
        },
        'staff-uid-1',
        'SERVER_TIMESTAMP'
      )
    ).toThrow();

    const opened = computeStockTransition(
      paper,
      'tx-open-pack',
      {
        type: 'opening',
        paperItemId: 'paper-2',
        countedSheetsInPack: 250,
        staffName: 'คุณสมชาย ใจดี',
        jobOrReason: 'เปิดห่อ 1 ห่อ นับได้ 250 แผ่น',
      },
      'staff-uid-1',
      'SERVER_TIMESTAMP'
    );

    expect(opened.paperUpdate.sealedPackCount).toBe(1);
    expect(opened.paperUpdate.looseSheetCount).toBe(290);
    expect(opened.transactionRecord.quantity).toBe(250);
    expect(opened.transactionRecord.unit).toBe('แผ่น');
  });

  it('verifies firestore.rules covers every blueprint collection and enforces default-deny + immutability', () => {
    const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    const blueprint = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
    ) as { firestore: Record<string, unknown> };

    expect(rulesText).toContain("rules_version = '2';");
    expect(rulesText).toContain('match /{document=**} {\n      allow read, write: if false;');
    expect(rulesText).not.toMatch(/allow\s+(read|write)\s*:\s*if\s+true/);
    expect(rulesText).toContain('match /packCounts/{packId}');

    for (const collectionPath of Object.keys(blueprint.firestore)) {
      const leafSegment = collectionPath.split('/').slice(-2).join('/');
      expect(rulesText).toContain(leafSegment);
    }
  });
});
