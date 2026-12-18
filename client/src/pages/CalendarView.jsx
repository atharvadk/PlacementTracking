import { useEffect, useState, useMemo } from 'react';
import { Fragment } from 'react';
import { CalendarDaysIcon, ClockIcon, BuildingOfficeIcon, ArrowTopRightOnSquareIcon, InformationCircleIcon, ArrowPathIcon, PlusIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { Dialog, Transition } from '@headlessui/react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchCompanies } from '../store/features/companies/companiesSlice';
import { cn, formatDate, formatTime, getStatusBadge, getStatusLabel } from '../utils/format';
import toast from 'react-hot-toast';

const parseSafeDate = (date) => {
  if (!date) return null;
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
};

const formatDateKey = (date) => {
  const d = parseSafeDate(date);
  if (!d) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function CalendarView() {
  const dispatch = useAppDispatch();
  const { items, isLoading, error } = useAppSelector((state) => state.companies);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  // All hooks at the top - no conditional hooks
  const companiesWithDates = useMemo(() => {
    const filtered = items.filter(c => c.status === 'active' && parseSafeDate(c.driveDate));
    console.log('[CalendarView] companiesWithDates:', filtered.length);
    return filtered;
  }, [items]);

  const eventsByDate = useMemo(() => {
    const map = {};
    companiesWithDates.forEach(company => {
      const dateKey = formatDateKey(company.driveDate);
      if (dateKey) {
        if (!map[dateKey]) map[dateKey] = [];
        map[dateKey].push(company);
      }
    });
    return map;
  }, [companiesWithDates]);

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return { firstDay, daysInMonth, year, month };
  };

  const { firstDay, daysInMonth, year, month } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isToday = (day) => {
    const d = new Date(year, month, day);
    return d.getTime() === today.getTime();
  };

  const getEventsForDay = (day) => {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return eventsByDate[dateKey] || [];
  };

  const sortedCompanies = useMemo(() => {
    return [...companiesWithDates].sort((a, b) => {
      const da = parseSafeDate(a.driveDate);
      const db = parseSafeDate(b.driveDate);
      if (!da || !db) return 0;
      return da - db;
    });
  }, [companiesWithDates]);

  const prevMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  useEffect(() => {
    setMounted(true);
    setFetchError(null);
    console.log('[CalendarView] Mounted, dispatching fetchCompanies');
    
    const promise = dispatch(fetchCompanies({ status: 'active', limit: 100 }));
    
    promise.then((result) => {
      console.log('[CalendarView] fetchCompanies result:', result);
      if (result.error) {
        console.error('[CalendarView] Fetch error:', result.error);
        setFetchError(result.error);
        toast.error('Failed to load calendar: ' + result.error);
      }
    }).catch((err) => {
      console.error('[CalendarView] Fetch exception:', err);
      setFetchError(err.message);
      toast.error('Failed to load calendar: ' + err.message);
    });
  }, [dispatch]);

  console.log('[CalendarView] Render:', { itemsCount: items.length, isLoading, error, fetchError, companiesWithDates: companiesWithDates.length });

  // Early return for loading state - no hooks after this
  if (!mounted || (isLoading && items.length === 0)) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        <p className="ml-4 text-gray-500">Loading calendar...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar View</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View your upcoming placement drives
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={goToToday} className="btn-secondary text-sm">Today</button>
        </div>
      </div>

      {fetchError && (
        <div className="card p-6 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <div className="flex items-center gap-3">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-500 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-800 dark:text-red-200">Failed to load calendar</h3>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">{fetchError}</p>
            </div>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 btn-primary"
          >
            Retry
          </button>
        </div>
      )}

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <button onClick={prevMonth} className="btn-ghost p-2" aria-label="Previous month">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{monthName}</h2>
          <button onClick={nextMonth} className="btn-ghost p-2" aria-label="Next month">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-7 gap-0.5 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {[...Array(firstDay)].map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}

            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const events = getEventsForDay(day);
              const isCurrentDay = isToday(day);
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

              return (
                <button
                  key={day}
                  onClick={() => events.length > 0 && setSelectedEvent({ date: dateKey, events })}
                  className={cn(
                    'relative aspect-square p-1 rounded-lg transition-colors text-left',
                    isCurrentDay ? 'bg-primary-100 dark:bg-primary-900/30' : 'hover:bg-gray-100 dark:hover:bg-gray-800',
                    events.length > 0 && 'cursor-pointer'
                  )}
                >
                  <span className={cn(
                    'text-sm font-medium',
                    isCurrentDay ? 'text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-white'
                  )}>
                    {day}
                  </span>
                  {events.length > 0 && (
                    <div className="mt-1 space-y-1 max-h-[120px] overflow-y-auto">
                      {events.slice(0, 3).map((event) => (
                        <div
                          key={event._id}
                          className="text-xs p-1 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 truncate"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {event.name}
                        </div>
                      ))}
                      {events.length > 3 && (
                        <div className="text-xs text-center text-gray-500 dark:text-gray-400">
                          +{events.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {companiesWithDates.length === 0 && !isLoading && !fetchError && (
        <div className="card p-12 text-center">
          <CalendarDaysIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No scheduled drives</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            Add companies with drive dates to see them on the calendar
          </p>
          <a href="/companies/new" className="btn-primary inline-flex gap-2">
            <PlusIcon className="h-5 w-5" />
            Add Company
          </a>
        </div>
      )}

      {companiesWithDates.length > 0 && (
        <div className="card">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Drives List</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {companiesWithDates.length} drive{companiesWithDates.length !== 1 ? 's' : ''} scheduled
            </span>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedCompanies.map((company) => (
              <div key={company._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className={cn(
                      'p-2 rounded-lg flex-shrink-0',
                      company.type === 'oncampus' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-purple-100 dark:bg-purple-900/30'
                    )}>
                      <BuildingOfficeIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <a href={`/companies/${company._id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 truncate block">
                        {company.name}
                      </a>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1">
                          <CalendarDaysIcon className="h-3.5 w-3.5" />
                          {formatDate(company.driveDate)}
                        </span>
                        {company.driveTime && (
                          <span className="flex items-center gap-1">
                            <ClockIcon className="h-3.5 w-3.5" />
                            {formatTime(company.driveTime)}
                          </span>
                        )}
                        <span className={cn(getStatusBadge(company.status), 'text-xs')}>
                          {getStatusLabel(company.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {company.portalUrl && (
                    <a
                      href={company.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost p-2 flex-shrink-0"
                      title="Open portal"
                    >
                      <ArrowTopRightOnSquareIcon className="h-5 w-5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Transition.Root show={!!selectedEvent} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setSelectedEvent(null)}>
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
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    {selectedEvent.events.length} drive{selectedEvent.events.length !== 1 ? 's' : ''} on {formatDate(selectedEvent.date)}
                  </h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {selectedEvent.events.map((event) => (
                      <a
                        key={event._id}
                        href={`/companies/${event._id}`}
                        className="block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{event.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{getStatusLabel(event.type)}</p>
                          </div>
                          {event.driveTime && (
                            <span className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400">
                              <ClockIcon className="h-4 w-4" />
                              {formatTime(event.driveTime)}
                            </span>
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                  <button onClick={() => setSelectedEvent(null)} className="mt-4 w-full btn-secondary">Close</button>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}