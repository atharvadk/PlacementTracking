import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchCompanies, setFilters } from '../store/features/companies/companiesSlice';
import { cn, formatDate, formatTime, getRelativeTime, getStatusBadge, getStatusLabel } from '../utils/format';
import toast from 'react-hot-toast';

const statusOptions = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'selected', label: 'Selected' },
];

const typeOptions = [
  { value: '', label: 'All Types' },
  { value: 'oncampus', label: 'On Campus' },
  { value: 'offcampus', label: 'Off Campus' },
];

const sortOptions = [
  { value: 'createdAt', label: 'Date Added' },
  { value: 'driveDate', label: 'Drive Date' },
  { value: 'name', label: 'Company Name' },
  { value: 'updatedAt', label: 'Last Updated' },
];

export default function Companies({ archivedOnly = false }) {
  const dispatch = useAppDispatch();
  const { items, pagination, filters, isLoading } = useAppSelector((state) => state.companies);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    dispatch(fetchCompanies({
      ...filters,
      ...(archivedOnly ? { status: 'inactive' } : {}),
      page,
    }));
  }, [dispatch, filters, page, archivedOnly]);

  const updateFilters = (updates) => {
    dispatch(setFilters(updates));
    setPage(1);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`/api/companies/${id}`, { method: 'DELETE', credentials: 'include' });
      dispatch(fetchCompanies({
        ...filters,
        ...(archivedOnly ? { status: 'inactive' } : {}),
        page,
      }));
      toast.success('Company deleted');
      setShowDeleteConfirm(false);
      setDeleteId(null);
    } catch (err) {
      toast.error('Failed to delete company');
    }
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {archivedOnly ? 'Previous Companies & Drives' : 'All Companies'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {archivedOnly
              ? 'Selected and rejected drives'
              : 'Manage your placement and internship applications'}
          </p>
        </div>
        <Link to="/companies/new" className="btn-primary gap-2">
          <PlusIcon className="h-5 w-5" />
          Add Company
        </Link>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {!archivedOnly && (
                <select
                  value={filters.status}
                  onChange={(e) => updateFilters({ status: e.target.value })}
                  className="input w-auto"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              )}
              <select
                value={filters.type}
                onChange={(e) => updateFilters({ type: e.target.value })}
                className="input w-auto"
              >
                {typeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <select
                value={`${filters.sort},${filters.order}`}
                onChange={(e) => {
                  const [sort, order] = e.target.value.split(',');
                  updateFilters({ sort, order });
                }}
                className="input w-auto"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={`${opt.value},desc`}>{opt.label} (Newest)</option>
                ))}
                {sortOptions.map((opt) => (
                  <option key={opt.value + '-asc'} value={`${opt.value},asc`}>{opt.label} (Oldest)</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-500 border-t-transparent mx-auto"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <BuildingOfficeIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No companies found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {archivedOnly
                ? 'No previous companies or drives found'
                : searchTerm || filters.status || filters.type
                ? 'Try adjusting your filters or search term'
                : 'Get started by adding your first company'}
            </p>
            <Link to="/companies/new" className="btn-primary inline-flex gap-2">
              <PlusIcon className="h-5 w-5" />
              Add Company
            </Link>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Company</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Package</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Drive Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Rounds</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {items.map((company) => (
                    <tr key={company._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-4 py-4">
                        <Link to={`/companies/${company._id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400">
                          {company.name}
                        </Link>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{getRelativeTime(company.createdAt)}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn(
                          'badge',
                          company.type === 'oncampus' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                          'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300'
                        )}>
                          {getStatusLabel(company.type)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                        {company.packageLpa != null ? `${company.packageLpa} LPA` : 'Not specified'}
                      </td>
                      <td className="px-4 py-4">
                        {company.driveDate ? (
                          <div className="flex items-center gap-1 text-sm text-gray-700 dark:text-gray-300">
                            <CalendarDaysIcon className="h-4 w-4" />
                            {formatDate(company.driveDate)}
                            {company.driveTime && (
                              <>
                                <ClockIcon className="h-4 w-4" />
                                {formatTime(company.driveTime)}
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 italic">Not scheduled</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <span className={cn(getStatusBadge(company.status), 'text-xs')}>
                          {getStatusLabel(company.status)}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {company.rounds?.length || 0} rounds
                          {company.rounds?.some(r => r.status === 'cleared') && (
                            <span className="ml-1 text-green-600 dark:text-green-400">✓</span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/companies/${company._id}`}
                            className="btn-ghost p-2"
                            title="View Details"
                          >
                            <ArrowDownTrayIcon className="h-5 w-5" />
                          </Link>
                          <button
                            onClick={() => { setDeleteId(company._id); setShowDeleteConfirm(true); }}
                            className="btn-ghost p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                            title="Delete"
                          >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="btn-secondary text-sm"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.pages}
                    className="btn-secondary text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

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
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all dark:bg-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Company</h3>
                    <button onClick={() => setShowDeleteConfirm(false)} className="text-gray-400 hover:text-gray-500">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mb-6">
                    Are you sure you want to delete this company? This action cannot be undone.
                  </p>
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(deleteId)}
                      className="btn-danger"
                    >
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