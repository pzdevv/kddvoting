'use client';

import { useState, useEffect } from 'react';
import {
  Buildings as Building2,
  Plus,
  Trash as Trash2,
  PencilSimple as Edit2,
  FolderOpen as FolderKanban,
  MapPin,
  Users,
  ArrowSquareOut,
  UploadSimple,
  Image as ImageIcon,
  X,
} from '@phosphor-icons/react';
import { ProjectSymbolIcon } from '@/components/ProjectSymbolIcon';
import { ConfirmModal, type ModalState } from '@/components/admin/ConfirmModal';

export default function AdminFloorsPage() {
  const [elections, setElections] = useState<any[]>([]);
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');
  const [floors, setFloors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Floor Modal
  const [showFloorModal, setShowFloorModal] = useState(false);
  const [editFloorId, setEditFloorId] = useState<string | null>(null);
  const [floorName, setFloorName] = useState('');
  const [floorDesc, setFloorDesc] = useState('');
  const [floorOrder, setFloorOrder] = useState('0');

  // Project Modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projTeam, setProjTeam] = useState('');
  const [projBooth, setProjBooth] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projSymbol, setProjSymbol] = useState('laptop');
  const [projImageUrl, setProjImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [projFloorId, setProjFloorId] = useState('');

  const [confirmModal, setConfirmModal] = useState<ModalState>({ open: false, title: '', message: '' });
  const [modalLoading, setModalLoading] = useState(false);

  const loadFloors = async (electionId: string) => {
    if (!electionId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/floors?electionId=${electionId}`);
      if (res.ok) {
        setFloors(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/admin/elections')
      .then((r) => r.json())
      .then((data) => {
        setElections(data);
        if (data && data.length > 0) {
          setSelectedElectionId(data[0].id);
          loadFloors(data[0].id);
        } else {
          setLoading(false);
        }
      });
  }, []);

  // Floor handlers
  const openCreateFloor = () => {
    setEditFloorId(null);
    setFloorName('');
    setFloorDesc('');
    setFloorOrder(String(floors.length));
    setShowFloorModal(true);
  };

  const openEditFloor = (floor: any) => {
    setEditFloorId(floor.id);
    setFloorName(floor.name);
    setFloorDesc(floor.description || '');
    setFloorOrder(String(floor.order ?? 0));
    setShowFloorModal(true);
  };

  const handleSaveFloor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/floors', {
        method: editFloorId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editFloorId,
          name: floorName,
          description: floorDesc,
          order: parseInt(floorOrder, 10) || 0,
          electionId: selectedElectionId,
        }),
      });

      if (res.ok) {
        setShowFloorModal(false);
        loadFloors(selectedElectionId);
      } else {
        const err = await res.json();
        setConfirmModal({
          open: true,
          title: 'Save Failed',
          message: err.error || 'Failed to save floor.',
          variant: 'alert',
        });
      }
    } catch {
      setConfirmModal({
        open: true,
        title: 'Error',
        message: 'Error saving floor.',
        variant: 'alert',
      });
    }
  };

  const handleDeleteFloor = (floor: any) => {
    const projCount = floor.projects?.length || 0;
    const msg =
      projCount > 0
        ? `Delete "${floor.name}" and its ${projCount} project(s)? This will also remove votes for those projects.`
        : `Delete "${floor.name}"?`;

    setConfirmModal({
      open: true,
      title: 'Delete Floor',
      message: msg,
      confirmLabel: 'Delete',
      variant: 'danger',
      onConfirm: async () => {
        setModalLoading(true);
        try {
          const res = await fetch(`/api/admin/floors?id=${floor.id}`, { method: 'DELETE' });
          if (res.ok) loadFloors(selectedElectionId);
        } finally {
          setModalLoading(false);
          setConfirmModal((m) => ({ ...m, open: false }));
        }
      },
    });
  };

  // Project handlers
  const openCreateProject = (defaultFloorId?: string) => {
    setEditProjectId(null);
    setProjTitle('');
    setProjTeam('');
    setProjBooth('');
    setProjDesc('');
    setProjSymbol('laptop');
    setProjImageUrl(null);
    setUploadError(null);
    setProjFloorId(defaultFloorId || floors[0]?.id || '');
    setShowProjectModal(true);
  };

  const openEditProject = (proj: any) => {
    setEditProjectId(proj.id);
    setProjTitle(proj.title);
    setProjTeam(proj.teamName || '');
    setProjBooth(proj.booth || '');
    setProjDesc(proj.description || '');
    setProjSymbol(proj.symbol || 'laptop');
    setProjImageUrl(proj.imageUrl || null);
    setUploadError(null);
    setProjFloorId(proj.floorId);
    setShowProjectModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setUploadError(data.error || 'Failed to upload photo.');
        return;
      }

      setProjImageUrl(data.url);
    } catch {
      setUploadError('Network error uploading photo.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingImage) return;
    try {
      const res = await fetch('/api/admin/projects', {
        method: editProjectId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editProjectId,
          title: projTitle,
          teamName: projTeam,
          booth: projBooth,
          description: projDesc,
          symbol: projSymbol,
          imageUrl: projImageUrl,
          floorId: projFloorId,
          electionId: selectedElectionId,
        }),
      });

      if (res.ok) {
        setShowProjectModal(false);
        loadFloors(selectedElectionId);
      } else {
        const err = await res.json();
        setConfirmModal({
          open: true,
          title: 'Save Failed',
          message: err.error || 'Failed to save project.',
          variant: 'alert',
        });
      }
    } catch {
      setConfirmModal({
        open: true,
        title: 'Error',
        message: 'Error saving project.',
        variant: 'alert',
      });
    }
  };

  const handleDeleteProject = (proj: any) => {
    setConfirmModal({
      open: true,
      title: 'Delete Project',
      message: `Delete project "${proj.title}"?`,
      confirmLabel: 'Delete',
      variant: 'danger',
      onConfirm: async () => {
        setModalLoading(true);
        try {
          const res = await fetch(`/api/admin/projects?id=${proj.id}`, { method: 'DELETE' });
          if (res.ok) loadFloors(selectedElectionId);
        } finally {
          setModalLoading(false);
          setConfirmModal((m) => ({ ...m, open: false }));
        }
      },
    });
  };

  const totalProjects = floors.reduce((sum, f) => sum + (f.projects?.length || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Floors &amp; projects</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Add floors and organize showcase projects floor by floor ({floors.length} floors, {totalProjects} projects).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {elections.length > 0 && (
            <select
              value={selectedElectionId}
              onChange={(e) => {
                setSelectedElectionId(e.target.value);
                loadFloors(e.target.value);
              }}
              className="px-3 py-2 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 focus:outline-none"
            >
              {elections.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.status})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={openCreateFloor}
            disabled={!selectedElectionId}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add floor</span>
          </button>

          {floors.length > 0 && (
            <button
              type="button"
              onClick={() => openCreateProject()}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add project</span>
            </button>
          )}
        </div>
      </div>

      {/* Floor-by-Floor List */}
      {loading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading floors and projects...</div>
      ) : floors.length === 0 ? (
        <div className="bg-white rounded-xl p-12 border border-slate-200 text-center space-y-3">
          <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No floors added yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create your first floor (e.g., Ground Floor, 1st Floor) and then add projects to it.
          </p>
          <button
            type="button"
            onClick={openCreateFloor}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add first floor</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {floors.map((floor) => {
            const projects: any[] = floor.projects || [];
            return (
              <div key={floor.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {/* Floor Header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-md bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      #{floor.order}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900">{floor.name}</h2>
                        <span className="px-2 py-0.5 bg-white border border-slate-300 rounded-md text-[11px] font-medium text-slate-600">
                          {projects.length} {projects.length === 1 ? 'project' : 'projects'}
                        </span>
                      </div>
                      {floor.description && (
                        <p className="text-xs text-slate-500 mt-0.5">{floor.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/vote/${floor.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-white border border-slate-300 hover:border-slate-900 text-slate-800 font-medium rounded-md text-xs flex items-center gap-1 transition-colors"
                    >
                      <span>Kiosk</span>
                      <ArrowSquareOut className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openCreateProject(floor.id)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add project to {floor.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditFloor(floor)}
                      className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-md transition-colors cursor-pointer"
                      title="Edit floor"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFloor(floor)}
                      className="p-1.5 bg-white border border-slate-200 hover:border-red-500 hover:text-red-600 text-slate-500 rounded-md transition-colors cursor-pointer"
                      title="Delete floor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Projects Grid inside Floor */}
                <div className="p-5">
                  {projects.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50/70 rounded-lg border border-dashed border-slate-200 space-y-2">
                      <FolderKanban className="w-6 h-6 text-slate-400 mx-auto" />
                      <p className="text-xs text-slate-500">No projects on {floor.name} yet.</p>
                      <button
                        type="button"
                        onClick={() => openCreateProject(floor.id)}
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add a project here
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {projects.map((proj) => (
                        <div
                          key={proj.id}
                          className="p-4 bg-slate-50/70 border border-slate-200 rounded-lg flex flex-col justify-between gap-3 hover:border-slate-300 transition-colors"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-10 h-10 rounded-md bg-white border border-slate-200 text-blue-600 flex items-center justify-center shrink-0 overflow-hidden">
                                  {proj.imageUrl ? (
                                    <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                                  ) : (
                                    <ProjectSymbolIcon symbol={proj.symbol} className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-sm font-bold text-slate-900 truncate">{proj.title}</h3>
                                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                                    {proj.teamName && (
                                      <span className="inline-flex items-center gap-1">
                                        <Users className="w-3 h-3" />
                                        {proj.teamName}
                                      </span>
                                    )}
                                    {proj.booth && (
                                      <span className="inline-flex items-center gap-1 font-mono">
                                        <MapPin className="w-3 h-3" />
                                        {proj.booth}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {proj.description && (
                              <p className="text-xs text-slate-600 line-clamp-2">{proj.description}</p>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                            <span className="text-[11px] font-mono font-semibold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded">
                              {proj._count?.ballotSelections || 0} votes
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditProject(proj)}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-colors cursor-pointer"
                                title="Edit project"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded transition-colors cursor-pointer"
                                title="Delete project"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Floor Modal */}
      {showFloorModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-start sm:items-center justify-center p-4 py-6 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full shadow-lg space-y-4 max-h-[85dvh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">
              {editFloorId ? 'Edit floor' : 'Add new floor'}
            </h3>
            <form onSubmit={handleSaveFloor} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Floor name *</label>
                <input
                  type="text"
                  required
                  value={floorName}
                  onChange={(e) => setFloorName(e.target.value)}
                  placeholder="e.g. Ground Floor, 1st Floor, 2nd Floor"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Display order (0 = first)
                </label>
                <input
                  type="number"
                  value={floorOrder}
                  onChange={(e) => setFloorOrder(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Description / theme (optional)
                </label>
                <input
                  type="text"
                  value={floorDesc}
                  onChange={(e) => setFloorDesc(e.target.value)}
                  placeholder="e.g. Robotics & Hardware Exhibits"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFloorModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-md text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs cursor-pointer"
                >
                  {editFloorId ? 'Save changes' : 'Create floor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-start sm:items-center justify-center p-4 py-6 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-lg w-full shadow-lg space-y-4 max-h-[85dvh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">
              {editProjectId ? 'Edit project' : 'Add project'}
            </h3>
            <form onSubmit={handleSaveProject} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Floor *</label>
                <select
                  required
                  value={projFloorId}
                  onChange={(e) => setProjFloorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                >
                  {floors.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Project title *</label>
                <input
                  type="text"
                  required
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="e.g. Solar Smart City"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Team / creators (optional)
                  </label>
                  <input
                    type="text"
                    value={projTeam}
                    onChange={(e) => setProjTeam(e.target.value)}
                    placeholder="e.g. Grade 11 Team A"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Booth / room (optional)
                  </label>
                  <input
                    type="text"
                    value={projBooth}
                    onChange={(e) => setProjBooth(e.target.value)}
                    placeholder="e.g. Booth 12 / Room 204"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Short description (optional)
                </label>
                <textarea
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Brief 1-sentence summary shown on kiosk"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md text-xs text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Project photo</label>
                {projImageUrl ? (
                  <div className="flex items-center gap-3 p-3 bg-white border border-slate-300 rounded-lg">
                    <img
                      src={projImageUrl}
                      alt="Project preview"
                      className="w-16 h-16 rounded-md object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
                      <label className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer">
                        <UploadSimple className="w-3.5 h-3.5" />
                        <span>{uploadingImage ? 'Uploading...' : 'Replace'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setProjImageUrl(null)}
                        disabled={uploadingImage}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-medium rounded-md inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-1.5 p-5 bg-white border border-dashed border-slate-300 hover:border-slate-900 rounded-lg cursor-pointer transition-colors">
                    <ImageIcon className="w-6 h-6 text-slate-400" />
                    <span className="text-xs font-medium text-slate-700">
                      {uploadingImage ? 'Uploading to Supabase...' : 'Click to upload project photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                )}
                {uploadError && (
                  <p className="text-xs text-red-600 mt-1.5 font-medium">{uploadError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-md text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-md text-xs cursor-pointer"
                >
                  {editProjectId ? 'Save project' : 'Add project'}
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
