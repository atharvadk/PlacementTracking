import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import {
  ArrowLeftIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  ClockIcon,
  GlobeAltIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { googleAuthUrl, useCalendarAccess } from '../hooks/useCalendarAccess';
import { fetchCompany, updateCompany, deleteCompany, addRound, updateRound, deleteRound, updateRoundStatus } from '../store/features/companies/companiesSlice';
import { cn, formatDate, formatTime, getStatusBadge, getStatusLabel } from '../utils/format';
import toast from 'react-hot-toast';

const roundTypes = [
  { value: 'test', label: 'Test', icon: InformationCircleIcon },
  { value: 'technical', label: 'Technical Interview', icon: InformationCircleIcon },
  { value: 'hr', label: 'HR Interview', icon: InformationCircleIcon },
  { value: 'gd', label: 'Group Discussion', icon: ExclamationTriangleIcon },
  { value: 'custom', label: 'Custom', icon: InformationCircleIcon },
];

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'selected', label: 'Selected' },
];

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { selectedCompany, isLoading } = useAppSelector((state) => state.companies);
  const {
    connected: calendarConnected,
    isLoading: checkingCalendarAccess,
    refresh: refreshCalendarAccess,
  } = useCalendarAccess();
  const [showAddRound, setShowAddRound] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingRoundId, setEditingRoundId] = useState(null);
  const [roundForm, setRoundForm] = useState({
    type: 'test',
    name: '',
    date: '',
    time: '',
    notes: '',
    order: 0,
  });
  const [editForm, setEditForm] = useState({
    name: '',
    type: 'oncampus',
    packageLpa: '',
    portalUrl: '',
    driveDate: '',
    driveTime: '',
    status: 'active',
    notes: '',
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchCompany(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (selectedCompany) {
      setEditForm({
        name: selectedCompany.name,
        type: selectedCompany.type,
        packageLpa: selectedCompany.packageLpa ?? '',
        portalUrl: selectedCompany.portalUrl || '',
        driveDate: selectedCompany.driveDate ? selectedCompany.driveDate.split('T')[0] : '',
        driveTime: selectedCompany.driveTime || '',
        status: selectedCompany.status,
        notes: selectedCompany.notes || '',
      });
    }
  }, [selectedCompany]);

  if (isLoading && !selectedCompany) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!selectedCompany) {
    return (
      <div className="text-center py-12">
        <BuildingOfficeIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Company not found</h3>
        <button onClick={() => navigate('/companies')} className="mt-4 btn-primary">Back to Companies</button>
      </div>
    );
  }

  const handleUpdateCompany = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editForm };
      const currentDriveDate = selectedCompany.driveDate
        ? selectedCompany.driveDate.split('T')[0]
        : '';
      const scheduleChanged = payload.driveDate !== currentDriveDate ||
        payload.driveTime !== (selectedCompany.driveTime || '');
      if (scheduleChanged && payload.driveDate && calendarConnected !== true) {
        toast.error('Connect Google Calendar before adding or changing a drive date');
        return;
      }
      if (payload.packageLpa === '') {
        payload.packageLpa = null;
      } else {
        payload.packageLpa = Number(payload.packageLpa);
      }
      payload.driveDate = payload.driveDate || null;
      payload.driveTime = payload.driveTime || null;
      await dispatch(updateCompany({ id: selectedCompany._id, data: payload })).unwrap();
      toast.success('Company updated');
    } catch (err) {
      if (typeof err === 'string' && err.includes('Google Calendar access is required')) {
        await refreshCalendarAccess();
      }
      toast.error(err || 'Failed to update');
    }
  };

  const handleAddRound = async (e) => {
    e.preventDefault();
    if (!roundForm.name.trim()) return;
    try {
      const payload = { ...roundForm };
      if (!payload.date) delete payload.date;
      if (!payload.time) delete payload.time;
      await dispatch(addRound({ companyId: selectedCompany._id, data: payload })).unwrap();
      toast.success('Round added');
      setShowAddRound(false);
      setRoundForm({ type: 'test', name: '', date: '', time: '', notes: '', order: 0 });
    } catch (err) {
      toast.error(err || 'Failed to add round');
    }
  };

  const handleUpdateRound = async (roundId) => {
    try {
      const payload = { ...editForm };
      await dispatch(updateRound({ companyId: selectedCompany._id, roundId, data: payload })).unwrap();
      toast.success('Round updated');
      setEditingRoundId(null);
    } catch (err) {
      toast.error(err || 'Failed to update round');
    }
  };

  const handleDeleteRound = async (roundId) => {
    try {
      await dispatch(deleteRound({ companyId: selectedCompany._id, roundId })).unwrap();
      toast.success('Round deleted');
    } catch (err) {
      toast.error(err || 'Failed to delete round');
    }
  };

  const handleRoundStatusChange = async (roundId, status) => {
    try {
      await dispatch(updateRoundStatus({ companyId: selectedCompany._id, roundId, status })).unwrap();
      toast.success(`Round marked as ${status}`);
    } catch (err) {
      toast.error(err || 'Failed to update status');
    }
  };

  const handleStatusChange = async (status) => {
    if (status === 'rejected' || status === 'selected') {
      if (!confirm(`Are you sure you want to mark this as ${status}? This will remove it from Google Calendar and archive rounds.`)) {
        return;
      }
    }
    try {
      await dispatch(updateCompany({ id: selectedCompany._id, data: { status } })).unwrap();
      toast.success(`Company marked as ${status}`);
    } catch (err) {
      toast.error(err || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteCompany(selectedCompany._id)).unwrap();
      toast.success('Company deleted');
      navigate('/companies');
    } catch (err) {
      toast.error(err || 'Failed to delete');
    }
    setShowDeleteConfirm(false);
  };

  const activeRounds = selectedCompany.rounds?.filter(r => r.status === 'pending') || [];
  const completedRounds = selectedCompany.rounds?.filter(r => r.status !== 'pending') || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2" aria-label="Go back">
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedCompany.name}</h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
            <span className={cn(
              'badge',
              selectedCompany.type === 'oncampus' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
              'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
            )}>
              {getStatusLabel(selectedCompany.type)}
            </span>
            <span className={cn(getStatusBadge(selectedCompany.status))}>
              {getStatusLabel(selectedCompany.status)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {selectedCompany.portalUrl && (
            <a
              href={selectedCompany.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary gap-2"
            >
              <GlobeAltIcon className="h-5 w-5" />
              Portal
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BuildingOfficeIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              Company Details
            </h2>
            <form onSubmit={handleUpdateCompany} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="label">Company Name</label>
                  <input
                    type="text"
                    id="name"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="type" className="label">Type</label>
                  <select
                    id="type"
                    value={editForm.type}
                    onChange={(e) => setEditForm(prev => ({ ...prev, type: e.target.value }))}
                    className="input"
                  >
                    <option value="oncampus">On Campus</option>
                    <option value="offcampus">Off Campus</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="packageLpa" className="label">Package (LPA)</label>
                  <input
                    type="number"
                    id="packageLpa"
                    value={editForm.packageLpa ?? ''}
                    onChange={(e) => setEditForm(prev => ({
                      ...prev,
                      packageLpa: e.target.value === '' ? '' : Number(e.target.value),
                    }))}
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    className="input"
                  />
                </div>
                <div>
                  <label htmlFor="portalUrl" className="label">Portal URL</label>
                  <input
                    type="url"
                    id="portalUrl"
                    value={editForm.portalUrl}
                    onChange={(e) => setEditForm(prev => ({ ...prev, portalUrl: e.target.value }))}
                    className="input"
                    placeholder="https://..."
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="notes" className="label">Notes</label>
                  <textarea
                    id="notes"
                    value={editForm.notes}
                    onChange={(e) => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                    rows={2}
                    className="input"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Drive Schedule</h3>
                {calendarConnected !== true && (
                  <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                    <p className="text-sm text-amber-900 dark:text-amber-200">
                      {checkingCalendarAccess
                        ? 'Checking Google Calendar access...'
                        : 'Connect Google Calendar before adding or changing a drive date.'}
                    </p>
                    {!checkingCalendarAccess && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <a href={googleAuthUrl} className="btn-primary">Connect Google Calendar</a>
                        <button type="button" onClick={() => refreshCalendarAccess()} className="btn-secondary">
                          Check again
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="driveDate" className="label">Date (Optional)</label>
                    <input
                      type="date"
                      id="driveDate"
                      value={editForm.driveDate}
                      onChange={(e) => setEditForm(prev => ({ ...prev, driveDate: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label htmlFor="driveTime" className="label">Time (Optional)</label>
                    <input
                      type="time"
                      id="driveTime"
                      value={editForm.driveTime}
                      onChange={(e) => setEditForm(prev => ({ ...prev, driveTime: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div className="flex items-end">
                    <button type="submit" className="btn-primary w-full gap-2">
                      <ArrowPathIcon className="h-4 w-4" />
                      Update
                    </button>
                  </div>
                </div>
              </div>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900 dark:text-white">Status</h3>
                <div className="flex gap-2">
                  {statusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleStatusChange(opt.value)}
                      disabled={selectedCompany.status === opt.value}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                        selectedCompany.status === opt.value
                          ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {selectedCompany.status === 'rejected' && 'Drive rejected - removed from calendar, minimal data retained'}
                {selectedCompany.status === 'selected' && 'Congratulations! Drive selected - removed from calendar'}
                {selectedCompany.status === 'active' && 'Drive is active - rounds and calendar sync enabled'}
              </p>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <InformationCircleIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                Rounds
              </h2>
              <button
                onClick={() => setShowAddRound(true)}
                className="btn-primary gap-2 text-sm"
              >
                <PlusIcon className="h-4 w-4" />
                Add Round
              </button>
            </div>

            {selectedCompany.rounds?.length === 0 ? (
              <div className="text-center py-8">
                <InformationCircleIcon className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No rounds added yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  Click "Add Round" to track tests, interviews, GDs, etc.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeRounds.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Pending Rounds</h4>
                    {activeRounds.map((round) => (
                      <RoundCard
                        key={round._id}
                        round={round}
                        onStatusChange={handleRoundStatusChange}
                        onEdit={() => setEditingRoundId(round._id)}
                        onDelete={() => handleDeleteRound(round._id)}
                        isEditing={editingRoundId === round._id}
                        editForm={roundForm}
                        setEditForm={setRoundForm}
                        handleUpdate={handleUpdateRound}
                        cancelEdit={() => setEditingRoundId(null)}
                      />
                    ))}
                  </div>
                )}
                {completedRounds.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Completed Rounds</h4>
                    {completedRounds.map((round) => (
                      <RoundCard
                        key={round._id}
                        round={round}
                        onStatusChange={handleRoundStatusChange}
                        isCompleted
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Info</h3>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Created</dt>
                <dd className="text-gray-900 dark:text-white">{formatDate(selectedCompany.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Last Updated</dt>
                <dd className="text-gray-900 dark:text-white">{formatDate(selectedCompany.updatedAt)}</dd>
              </div>
              {selectedCompany.driveDate && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Drive Date</dt>
                  <dd className="text-gray-900 dark:text-white flex items-center gap-1">
                    <CalendarDaysIcon className="h-4 w-4" />
                    {formatDate(selectedCompany.driveDate)}
                    {selectedCompany.driveTime && (
                      <>
                        <ClockIcon className="h-4 w-4" />
                        {formatTime(selectedCompany.driveTime)}
                      </>
                    )}
                  </dd>
                </div>
              )}
              {selectedCompany.calendarEventId && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Calendar</dt>
                  <dd className="text-green-600 dark:text-green-400 flex items-center gap-1">
                    <CheckCircleIcon className="h-4 w-4" />
                    Synced
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Total Rounds</dt>
                <dd className="text-gray-900 dark:text-white">{selectedCompany.rounds?.length || 0}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Cleared</dt>
                <dd className="text-gray-900 dark:text-white">
                  {selectedCompany.rounds?.filter(r => r.status === 'cleared').length || 0}
                </dd>
              </div>
            </dl>
          </div>

          <div className="card p-6">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full btn-danger gap-2"
            >
              <TrashIcon className="h-5 w-5" />
              Delete Company
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
              This action cannot be undone
            </p>
          </div>
        </div>
      </div>

      <Transition.Root show={showAddRound} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowAddRound(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" />
          </Transition.Child>
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add New Round</h3>
                  <form onSubmit={handleAddRound} className="space-y-4">
                    <div>
                      <label htmlFor="roundType" className="label">Round Type</label>
                      <select
                        id="roundType"
                        value={roundForm.type}
                        onChange={(e) => setRoundForm(prev => ({ ...prev, type: e.target.value }))}
                        className="input"
                      >
                        {roundTypes.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="roundName" className="label">Round Name <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        id="roundName"
                        value={roundForm.name}
                        onChange={(e) => setRoundForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Round 1 - Online Test"
                        className="input"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="roundDate" className="label">Date (Optional)</label>
                        <input
                          type="date"
                          id="roundDate"
                          value={roundForm.date}
                          onChange={(e) => setRoundForm(prev => ({ ...prev, date: e.target.value }))}
                          className="input"
                        />
                      </div>
                      <div>
                        <label htmlFor="roundTime" className="label">Time (Optional)</label>
                        <input
                          type="time"
                          id="roundTime"
                          value={roundForm.time}
                          onChange={(e) => setRoundForm(prev => ({ ...prev, time: e.target.value }))}
                          className="input"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="roundNotes" className="label">Notes</label>
                      <textarea
                        id="roundNotes"
                        value={roundForm.notes}
                        onChange={(e) => setRoundForm(prev => ({ ...prev, notes: e.target.value }))}
                        rows={2}
                        className="input"
                      />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                      <button type="button" onClick={() => setShowAddRound(false)} className="btn-secondary">
                        Cancel
                      </button>
                      <button type="submit" className="btn-primary gap-2">
                        <PlusIcon className="h-4 w-4" />
                        Add Round
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <Transition.Root show={showDeleteConfirm} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowDeleteConfirm(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" />
          </Transition.Child>
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-800">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Delete Company</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Are you sure you want to delete "{selectedCompany.name}"? This action cannot be undone.
                  </p>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary">
                      Cancel
                    </button>
                    <button onClick={handleDelete} className="btn-danger">
                      Delete
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}

function RoundCard({ round, onStatusChange, onEdit, onDelete, isEditing, editForm, setEditForm, handleUpdate, cancelEdit, isCompleted }) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    cleared: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  };

  if (isEditing) {
    return (
      <div className="p-4 border border-primary-200 dark:border-primary-800 rounded-lg bg-primary-50 dark:bg-primary-900/20">
        <form onSubmit={(e) => { e.preventDefault(); handleUpdate(round._id); }} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label text-xs">Type</label>
              <select
                value={editForm.type}
                onChange={(e) => setEditForm(prev => ({ ...prev, type: e.target.value }))}
                className="input text-sm py-2"
              >
                <option value="test">Test</option>
                <option value="technical">Technical</option>
                <option value="hr">HR</option>
                <option value="gd">GD</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Name</label>
              <input
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                className="input text-sm py-2"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm flex-1">Save</button>
            <button type="button" onClick={cancelEdit} className="btn-secondary text-sm">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('badge text-xs', statusColors[round.status])}>
              {round.status === 'pending' ? 'Pending' : round.status === 'cleared' ? 'Cleared' : 'Failed'}
            </span>
            <span className="font-medium text-gray-900 dark:text-white">{round.name}</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">({round.type})</span>
          </div>
          {(round.date || round.time) && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              {round.date && (
                <>
                  <CalendarDaysIcon className="h-3.5 w-3.5" />
                  {formatDate(round.date)}
                </>
              )}
              {round.time && (
                <>
                  <ClockIcon className="h-3.5 w-3.5" />
                  {formatTime(round.time)}
                </>
              )}
            </p>
          )}
          {round.notes && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 italic">{round.notes}</p>
          )}
          {round.clearedAt && (
            <p className="mt-1 text-xs text-green-600 dark:text-green-400">
              Cleared on {formatDate(round.clearedAt)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {!isCompleted && round.status === 'pending' && (
            <>
              <button
                onClick={() => onStatusChange(round._id, 'cleared')}
                className="btn-ghost p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30"
                title="Mark as cleared"
              >
                <CheckCircleIcon className="h-5 w-5" />
              </button>
              <button
                onClick={() => onStatusChange(round._id, 'failed')}
                className="btn-ghost p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                title="Mark as failed"
              >
                <XCircleIcon className="h-5 w-5" />
              </button>
            </>
          )}
          {onEdit && !isCompleted && (
            <button
              onClick={onEdit}
              className="btn-ghost p-1.5 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
              title="Edit"
            >
              <PencilIcon className="h-5 w-5" />
            </button>
          )}
          {onDelete && !isCompleted && (
            <button
              onClick={onDelete}
              className="btn-ghost p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
              title="Delete"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}