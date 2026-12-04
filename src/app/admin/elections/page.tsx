'use client';

import { useState, useEffect } from 'react';
import { Plus, Calendar, PencilSimple, Trash } from '@phosphor-icons/react';
import { ConfirmModal, type ModalState } from '@/components/admin/ConfirmModal';

export default function AdminEventsPage() {
  const [elections, setElections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<ModalState>({ open: false, title: '', message: '' });
  const [modalLoading, setModalLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchElections = async () => {
    try {
      const res = await fetch('/api/admin/elections');
      if (res.ok) {
        setElections(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const openCreateModal = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setShowModal(true);
  };

  const openEditModal = (election: any) => {
    setEditId(election.id);
    setTitle(election.title);
    setDescription(election.description || '');
    setDate(election.date);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editId ? `/api/admin/elections/${editId}` : '/api/admin/elections';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, date }),
      });

      if (res.ok) {
        setShowModal(false);
        fetchElections();
      } else {
        const err = await res.json();
        setConfirmModal({
          open: true,
          title: 'Save Failed',
          message: err.error || 'Failed to save event.',
          variant: 'alert',
        });
      }
    } catch {
      setConfirmModal({
        open: true,
        title: 'Error',
        message: 'Error saving event.',
        variant: 'alert',
      });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    if (statusUpdating) return;
    setStatusUpdating(true);
    try {
      const res = await fetch(`/api/admin/elections/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        await fetchElections();
      } else {
        const err = await res.json();
        setConfirmModal({
          open: true,
          title: 'Status Update Failed',
          message: err.error || 'Failed to update status.',
          variant: 'alert',
        });
      }
    } catch {
      setConfirmModal({
        open: true,
        title: 'Error',
        message: 'Error updating status.',
        variant: 'alert',
      });
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDelete = (election: any) => {
    setConfirmModal({
      open: true,
      title: 'Delete Event',
      message: `Delete event "${election.title}" and all its floors, projects, and votes?`,
      confirmLabel: 'Delete',
      variant: 'danger',
      onConfirm: async () => {
        setModalLoading(true);
        try {
          const res = await fetch(`/api/admin/elections/${election.id}`, { method: 'DELETE' });
          if (res.ok) await fetchElections();
        } finally {
          setModalLoading(false);
          setConfirmModal((m) => ({ ...m, open: false }));
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Events</h1>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New event</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading events...</div>
      ) : elections.length === 0 ? (
        <div className="bg-white rounded-xl p-12 border border-slate-200 text-center space-y-3">
          <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No events created</h3>
          <p className="text-xs text-slate-500">Create an event to start adding floors and projects.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {elections.map((ele) => (
            <div key={ele.id} className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-slate-900">{ele.title}</h2>
                  <span className="px-2 py-0.5 bg-white border border-slate-300 rounded-md text-[11px] font-semibold text-slate-700">
                    {ele.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{ele.description || 'No description'}</p>
                <div className="text-[11px] font-mono text-slate-500 pt-1">
                  Date: {ele.date} • {ele._count?.floors || 0} floors • {ele._count?.projects || 0} projects • {ele._count?.ballots || 0} votes
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['DRAFT', 'OPEN', 'PAUSED', 'CLOSED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={statusUpdating || ele.status === st}
                    onClick={() => handleStatusChange(ele.id, st)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                      ele.status === st
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => openEditModal(ele)}
                  className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-md cursor-pointer"
                  title="Edit event"
                >
                  <PencilSimple className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ele)}
                  className="p-1.5 bg-white border border-slate-200 hover:border-red-500 hover:text-red-600 text-slate-500 rounded-md cursor-pointer"
                  title="Delete event"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-start sm:items-center justify-center p-4 py-6 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full shadow-lg space-y-4 max-h-[85dvh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">
              {editId ? 'Edit event' : 'Create new event'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Event title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. KDD Project Showcase 2026"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short instructions for visitors"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-md text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs cursor-pointer"
                >
                  {editId ? 'Save changes' : 'Create event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        modal={confirmModal}
        loading={modalLoading}
        onClose={() => setConfirmModal((m) => ({ ...m, open: false }))}
      />
    </div>
  );
}
