import {
  Check,
  Power,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { ROLE_LABELS, UserRole, useAuth } from '../../contexts/AuthContext';
import { db, PRIMARY_ADMIN_EMAIL } from '../../lib/firebase';
import { OperationType, handleFirestoreError } from '../../lib/firestoreError';

interface ManagedUserRow {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
}

interface PendingRequestRow {
  uid: string;
  email: string;
  displayName: string;
  requestedRole: 'staff' | 'dept_head' | 'procurement';
  status: 'pending' | 'approved' | 'rejected';
}

export function AdminUsersPage() {
  const { firebaseUser, profile } = useAuth();
  const [users, setUsers] = useState<ManagedUserRow[]>([]);
  const [requests, setRequests] = useState<PendingRequestRow[]>([]);
  const [selectedApproveRoles, setSelectedApproveRoles] = useState<
    Record<string, UserRole>
  >({});
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!firebaseUser || profile?.role !== 'admin') return;
    setLoading(true);
    setFeedback(null);

    try {
      const usersQ = query(
        collection(db, 'users'),
        orderBy('email'),
        limit(50)
      );
      const usersSnap = await getDocs(usersQ);
      const loadedUsers: ManagedUserRow[] = usersSnap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          email: String(data.email ?? ''),
          displayName: String(data.displayName ?? ''),
          role: (data.role as UserRole) ?? 'staff',
          active: Boolean(data.active),
        };
      });
      setUsers(loadedUsers);

      const reqQ = query(collection(db, 'accessRequests'), limit(50));
      const reqSnap = await getDocs(reqQ);
      const loadedReqs: PendingRequestRow[] = reqSnap.docs
        .map((d) => {
          const data = d.data();
          return {
            uid: d.id,
            email: String(data.email ?? ''),
            displayName: String(data.displayName ?? ''),
            requestedRole:
              (data.requestedRole as 'staff' | 'dept_head' | 'procurement') ??
              'staff',
            status:
              (data.status as 'pending' | 'approved' | 'rejected') ?? 'pending',
          };
        })
        .filter((r) => r.status === 'pending');

      setRequests(loadedReqs);
      setSelectedApproveRoles((prev) => {
        const next = { ...prev };
        for (const r of loadedReqs) {
          if (!next[r.uid]) {
            next[r.uid] = r.requestedRole;
          }
        }
        return next;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users / accessRequests');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser, profile?.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleApproveRequest = async (req: PendingRequestRow) => {
    if (!firebaseUser) return;
    const assignedRole = selectedApproveRoles[req.uid] ?? req.requestedRole;
    setBusyUid(req.uid);
    setFeedback(null);

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'users', req.uid), {
        email: req.email.slice(0, 120),
        displayName: req.displayName.slice(0, 100),
        role: assignedRole,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdByUid: firebaseUser.uid,
        updatedByUid: firebaseUser.uid,
      });
      batch.update(doc(db, 'accessRequests', req.uid), {
        status: 'approved',
        reviewedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setFeedback(
        `อนุมัติสิทธิ์ ${req.email} ในบทบาท "${ROLE_LABELS[assignedRole]}" เรียบร้อยแล้ว`
      );
      await loadData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${req.uid}`);
    } finally {
      setBusyUid(null);
    }
  };

  const handleRejectRequest = async (req: PendingRequestRow) => {
    if (!firebaseUser) return;
    setBusyUid(req.uid);
    setFeedback(null);

    try {
      await updateDoc(doc(db, 'accessRequests', req.uid), {
        status: 'rejected',
        reviewedByUid: firebaseUser.uid,
        updatedAt: serverTimestamp(),
      });
      setFeedback(`ปฏิเสธคำขอเข้าใช้งานของ ${req.email} เรียบร้อยแล้ว`);
      await loadData();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `accessRequests/${req.uid}`
      );
    } finally {
      setBusyUid(null);
    }
  };

  const handleUpdateUserRole = async (userRow: ManagedUserRow, newRole: UserRole) => {
    if (!firebaseUser) return;
    setBusyUid(userRow.uid);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'users', userRow.uid), {
        role: newRole,
        updatedAt: serverTimestamp(),
        updatedByUid: firebaseUser.uid,
      });
      setFeedback(`อัปเดตบทบาทของ ${userRow.email} เป็น "${ROLE_LABELS[newRole]}" แล้ว`);
      await loadData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userRow.uid}`);
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleUserActive = async (userRow: ManagedUserRow) => {
    if (!firebaseUser) return;
    if (userRow.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) return;
    setBusyUid(userRow.uid);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'users', userRow.uid), {
        active: !userRow.active,
        updatedAt: serverTimestamp(),
        updatedByUid: firebaseUser.uid,
      });
      setFeedback(
        `${userRow.active ? 'ปิดการใช้งาน' : 'เปิดการใช้งาน'}บัญชี ${userRow.email} เรียบร้อยแล้ว`
      );
      await loadData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userRow.uid}`);
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F3D4C]" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              จัดการผู้ใช้งานและสิทธิ์การเข้าถึง (Firestore RBAC)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ข้อมูลในหน้านี้เชื่อมต่อกับ Firestore จริงสำหรับอนุมัติผู้ใช้งานและกำหนดบทบาท (Module 2)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>รีเฟรชข้อมูล</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {/* Pending Access Requests */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#0F3D4C]" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">
              คำขออนุมัติสิทธิ์เข้าใช้งาน ({requests.length})
            </h3>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">กำลังโหลดข้อมูลคำขอ...</div>
        ) : requests.length === 0 ? (
          <div className="p-6 text-sm text-slate-500">
            ไม่มีคำขออนุมัติสิทธิ์ที่รอดำเนินการ
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {requests.map((req) => (
              <div
                key={req.uid}
                className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {req.displayName}
                  </p>
                  <p className="font-mono-num text-xs text-slate-500">{req.email}</p>
                  <p className="mt-1 text-xs text-slate-600">
                    บทบาทที่ขอ: {ROLE_LABELS[req.requestedRole]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`เลือกบทบาทสำหรับ ${req.email}`}
                    value={selectedApproveRoles[req.uid] ?? req.requestedRole}
                    onChange={(e) =>
                      setSelectedApproveRoles((prev) => ({
                        ...prev,
                        [req.uid]: e.target.value as UserRole,
                      }))
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-900"
                  >
                    <option value="staff">เจ้าหน้าที่พิมพ์ (Staff)</option>
                    <option value="dept_head">หัวหน้าแผนก (Dept Head)</option>
                    <option value="procurement">ฝ่ายจัดซื้อ (Procurement)</option>
                    <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                  </select>

                  <button
                    type="button"
                    disabled={busyUid === req.uid}
                    onClick={() => void handleApproveRequest(req)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F3D4C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B2E3A] disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>อนุมัติ</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyUid === req.uid}
                    onClick={() => void handleRejectRequest(req)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ปฏิเสธ</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active / Registered Users */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-bold text-slate-900">
            ผู้ใช้งานที่ได้รับสิทธิ์ในระบบ ({users.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-slate-500">กำลังโหลดรายชื่อผู้ใช้งาน...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-4 py-3">ชื่อผู้ใช้งาน</th>
                  <th className="px-4 py-3">อีเมล (Google)</th>
                  <th className="px-4 py-3">บทบาท (Role)</th>
                  <th className="px-4 py-3">สถานะ</th>
                  <th className="px-4 py-3 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => {
                  const isPrimary =
                    u.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();
                  return (
                    <tr key={u.uid} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {u.displayName}
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-600">
                        {u.email}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`บทบาทของ ${u.email}`}
                          disabled={isPrimary || busyUid === u.uid}
                          value={u.role}
                          onChange={(e) =>
                            void handleUpdateUserRole(u, e.target.value as UserRole)
                          }
                          className="min-h-[38px] rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-900 disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value="admin">ผู้ดูแลระบบ (Admin)</option>
                          <option value="staff">เจ้าหน้าที่พิมพ์ (Staff)</option>
                          <option value="dept_head">หัวหน้าแผนก (Dept Head)</option>
                          <option value="procurement">ฝ่ายจัดซื้อ (Procurement)</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {u.active ? (
                          <span className="inline-flex rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            เปิดใช้งาน
                          </span>
                        ) : (
                          <span className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                            ปิดใช้งาน
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isPrimary ? (
                          <span className="text-xs text-slate-400">Admin หลัก</span>
                        ) : (
                          <button
                            type="button"
                            disabled={busyUid === u.uid}
                            onClick={() => void handleToggleUserActive(u)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{u.active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
