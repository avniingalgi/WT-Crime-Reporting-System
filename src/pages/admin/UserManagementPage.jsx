import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  UserPlus, 
  ShieldCheck, 
  Shield, 
  Briefcase, 
  User, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const UserManagementPage = () => {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Create User Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    role: 'officer',
    password: '',
    badge_number: '',
    rank: 'Investigating Officer',
    specialization: 'General Crimes',
    station_id: 1,
  });
  const [creating, setCreating] = useState(false);

  // Status Toggle Modal State
  const [toggleModalOpen, setToggleModalOpen] = useState(false);
  const [targetUser, setTargetUser] = useState(null);
  const [toggling, setToggling] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.users.getAll({ search, role: roleFilter });
      setUsers(data || []);
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.users.create(createForm);
      addToast(`Account for ${createForm.full_name} created successfully.`, 'success');
      setCreateModalOpen(false);
      setCreateForm({
        full_name: '',
        email: '',
        phone: '',
        role: 'officer',
        password: '',
        badge_number: '',
        rank: 'Investigating Officer',
        specialization: 'General Crimes',
        station_id: 1,
      });
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to create user.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleOpenToggleModal = (userItem) => {
    // ENFORCE SECURITY CONSTRAINT: Prevent admin from deactivating self
    if (userItem.id === currentUser?.id) {
      addToast('Security Violation: Administrators are strictly prohibited from deactivating their own administrative account.', 'error');
      return;
    }
    setTargetUser(userItem);
    setToggleModalOpen(true);
  };

  const handleConfirmToggle = async () => {
    if (!targetUser) return;
    setToggling(true);
    const newStatus = targetUser.status === 'active' ? 'inactive' : 'active';
    try {
      await api.users.toggleStatus(targetUser.id, newStatus);
      addToast(`User ${targetUser.full_name} status set to ${newStatus}.`, 'success');
      setToggleModalOpen(false);
      setTargetUser(null);
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to update user status.', 'error');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            User Accounts &amp; Permissions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Provision officer, supervisor, citizen and administrator accounts across all precincts.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition shrink-0"
        >
          <UserPlus className="w-4 h-4" /> Provision New Account
        </button>
      </div>

      {/* Filter / Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            aria-label="Search users by name, email, or badge number"
            type="text"
            placeholder="Search by name, email, or badge number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <select
          aria-label="Filter users by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
        >
          <option value="all">All Roles</option>
          <option value="citizen">Citizens</option>
          <option value="officer">Police Officers</option>
          <option value="supervisor">Supervisors</option>
          <option value="admin">Administrators</option>
        </select>
      </div>

      {/* Users Table */}
      {loading ? (
        <LoadingSkeleton lines={8} />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">User / Full Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Badge / Assignment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {u.full_name}
                      {u.id === currentUser?.id && (
                        <span className="ml-2 text-[10px] text-sky-600 bg-sky-50 px-2 py-0.5 rounded font-mono font-bold">
                          (You)
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-600">{u.email}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-rose-100 text-rose-800'
                            : u.role === 'supervisor'
                            ? 'bg-amber-100 text-amber-800'
                            : u.role === 'officer'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-mono">
                      {u.badge_number ? `#${u.badge_number}` : '—'}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {u.id === currentUser?.id ? (
                        <span className="text-[10px] text-slate-400 italic">Protected</span>
                      ) : (
                        <button
                          onClick={() => handleOpenToggleModal(u)}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                            u.status === 'active'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE USER MODAL */}
      <ConfirmModal
        isOpen={createModalOpen}
        title="Provision User or Officer Account"
        message="Create a new authenticated account and assign precinct credentials."
        confirmLabel={creating ? 'Creating...' : 'Create Account'}
        cancelLabel="Cancel"
        onConfirm={handleCreateUser}
        onCancel={() => setCreateModalOpen(false)}
      >
        <div className="space-y-3 text-xs text-left">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-user-name" className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
              <input
                id="new-user-name"
                type="text"
                required
                placeholder="e.g. Inspector Marcus Brody"
                value={createForm.full_name}
                onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label htmlFor="new-user-email" className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                id="new-user-email"
                type="email"
                required
                placeholder="name@crimeguard.org"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="new-user-role" className="block font-semibold text-slate-700 mb-1">Assigned Role</label>
              <select
                id="new-user-role"
                value={createForm.role}
                onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
              >
                <option value="officer">Police Officer</option>
                <option value="supervisor">Station Supervisor</option>
                <option value="citizen">Citizen</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div>
              <label htmlFor="new-user-password" className="block font-semibold text-slate-700 mb-1">Initial Password (min 8 chars)</label>
              <input
                id="new-user-password"
                type="password"
                required
                placeholder="••••••••"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {(createForm.role === 'officer' || createForm.role === 'supervisor') && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
                Precinct Credentials
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="new-user-badge" className="block text-[11px] text-slate-500 mb-0.5">Badge Number</label>
                  <input
                    id="new-user-badge"
                    type="text"
                    placeholder="e.g. CP-9901"
                    value={createForm.badge_number}
                    onChange={(e) => setCreateForm({ ...createForm, badge_number: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="new-user-rank" className="block text-[11px] text-slate-500 mb-0.5">Rank Title</label>
                  <input
                    id="new-user-rank"
                    type="text"
                    placeholder="e.g. Detective Inspector"
                    value={createForm.rank}
                    onChange={(e) => setCreateForm({ ...createForm, rank: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </ConfirmModal>

      {/* STATUS TOGGLE CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={toggleModalOpen}
        title="Confirm User Status Change"
        message={`Are you sure you want to change the status of ${targetUser?.full_name} (${targetUser?.email}) to ${
          targetUser?.status === 'active' ? 'INACTIVE' : 'ACTIVE'
        }?`}
        confirmLabel={toggling ? 'Updating...' : 'Confirm Status Change'}
        cancelLabel="Cancel"
        isDanger={targetUser?.status === 'active'}
        onConfirm={handleConfirmToggle}
        onCancel={() => setToggleModalOpen(false)}
      />
    </div>
  );
};

