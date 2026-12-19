import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  addDays,
  format,
  isSameDay,
  isToday,
  isValid,
  parseISO,
  startOfDay,
  startOfWeek,
} from 'date-fns';
import { ArrowRightIcon, CalendarDaysIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchDashboardStats } from '../store/features/dashboard/dashboardSlice';
import { fetchUpcomingDrives } from '../store/features/companies/companiesSlice';
import { cn, formatTime, getRelativeTime, getStatusBadge, getStatusLabel } from '../utils/format';

const metrics = [
  { label: 'Applications', key: 'totalCompanies' },
  { label: 'Active drives', key: 'activeDrives' },
  { label: 'Next 7 days', key: 'upcomingThisWeek' },
  { label: 'Selected', key: 'selectedDrives' },
  { label: 'Rounds cleared', key: 'clearedRounds' },
  { label: 'Rejected', key: 'rejectedDrives' },
];

const asDate = (value) => {
  if (!value) return null;
  const date = typeof value === 'string' ? parseISO(value) : new Date(value);
  return isValid(date) ? date : null;
};

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { stats, isLoading: statsLoading, error: statsError } = useAppSelector((state) => state.dashboard);
  const {
    upcoming = [],
    upcomingLoading,
    upcomingError,
  } = useAppSelector((state) => state.companies);
  const { user } = useAppSelector((state) => state.auth);
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchUpcomingDrives());
  }, [dispatch]);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const scheduledDrives = Array.isArray(upcoming)
    ? upcoming.map((company) => ({ company, date: asDate(company.driveDate) }))
      .filter((entry) => entry.date)
    : [];
  const selectedDrives = scheduledDrives.filter((entry) => isSameDay(entry.date, selectedDay));
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const recentCompanies = Array.isArray(stats?.recentCompanies) ? stats.recentCompanies : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-5 rounded-lg border border-gray-200 bg-surface p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6 dark:border-gray-800">
        <div>
          <p className="text-sm font-medium text-primary-700 dark:text-primary-300">
            {format(new Date(), 'EEEE, MMMM d')}
          </p>
          <h1 className="mt-1 font-display text-4xl leading-tight text-ink dark:text-white sm:text-5xl">
            {greeting}, {firstName}
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Your applications and upcoming drives, in one place.
          </p>
        </div>
        <Link to="/companies/new" className="btn-accent min-h-11 shrink-0 gap-2 self-start sm:self-auto">
          <PlusIcon className="h-5 w-5" aria-hidden="true" />
          Add company
        </Link>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.75fr)]">
        <section className="card p-4 sm:p-5" aria-labelledby="week-calendar-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="week-calendar-heading" className="flex items-center gap-2 text-lg font-semibold text-ink dark:text-white">
                <CalendarDaysIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                This week
              </h2>
              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                {format(weekDays[0], 'MMM d')} to {format(weekDays[6], 'MMM d')}
              </p>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:text-primary-300 dark:hover:bg-primary-900/30"
            >
              Open calendar <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
            {weekDays.map((day) => {
              const dayDrives = scheduledDrives.filter((entry) => isSameDay(entry.date, day));
              const isSelected = isSameDay(day, selectedDay);

              return (
                <button
                  key={format(day, 'yyyy-MM-dd')}
                  type="button"
                  aria-label={`${format(day, 'EEEE, MMMM d')}, ${dayDrives.length} scheduled ${dayDrives.length === 1 ? 'drive' : 'drives'}`}
                  aria-pressed={isSelected}
                  aria-current={isToday(day) ? 'date' : undefined}
                  onClick={() => setSelectedDay(day)}
                  className={cn(
                    'flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-md border text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
                    isSelected
                      ? 'border-accent bg-accent text-accent-text'
                      : isToday(day)
                        ? 'border-primary-400 bg-primary-50 text-primary-800 hover:border-primary-600 dark:border-primary-600 dark:bg-primary-900/30 dark:text-primary-200'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-primary-400 hover:bg-primary-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-primary-900/30'
                  )}
                >
                  <span>{format(day, 'EEE')}</span>
                  <span className="text-base font-semibold leading-5">{format(day, 'd')}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1 w-1 rounded-full',
                      dayDrives.length ? (isSelected ? 'bg-accent-text' : 'bg-gray-400 dark:bg-gray-500') : 'invisible'
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h3 className="font-medium text-ink dark:text-white">{format(selectedDay, 'EEEE, MMM d')}</h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {selectedDrives.length} {selectedDrives.length === 1 ? 'drive' : 'drives'}
              </span>
            </div>

            {upcomingLoading ? (
              <p className="py-2 text-sm text-gray-500 dark:text-gray-400">Loading scheduled drives...</p>
            ) : upcomingError ? (
              <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                <p role="alert" className="text-sm text-red-700 dark:text-red-300">{upcomingError}</p>
                <button
                  type="button"
                  onClick={() => dispatch(fetchUpcomingDrives())}
                  className="text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
                >
                  Try again
                </button>
              </div>
            ) : selectedDrives.length ? (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {selectedDrives.map(({ company }) => (
                  <Link
                    key={company._id}
                    to={`/companies/${company._id}`}
                    className="flex items-center justify-between gap-3 rounded-sm py-2.5 transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:hover:bg-gray-800"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink dark:text-white">{company.name}</span>
                      <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                        {company.driveTime ? formatTime(company.driveTime) : 'Time not set'}
                      </span>
                    </span>
                    <ArrowRightIcon className="h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 py-2">
                <p className="text-sm text-gray-500 dark:text-gray-400">No drives scheduled for this day.</p>
                <Link
                  to="/companies/new"
                  className="text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
                >
                  Add a company
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="card p-4 sm:p-5" aria-labelledby="summary-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="summary-heading" className="text-lg font-semibold text-ink dark:text-white">Placement summary</h2>
            <Link
              to="/companies"
              aria-label="View all companies"
              className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-canvas hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:hover:bg-gray-800 dark:hover:text-primary-300"
            >
              <ArrowRightIcon className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          {statsError && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <p role="alert" className="text-sm text-red-700 dark:text-red-300">{statsError}</p>
              <button
                type="button"
                onClick={() => dispatch(fetchDashboardStats())}
                className="text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
              >
                Retry
              </button>
            </div>
          )}
          <dl className="mt-3 divide-y divide-gray-100 dark:divide-gray-800">
            {metrics.map((metric) => (
              <div key={metric.key} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</dt>
                <dd className="font-display text-xl tabular-nums text-ink dark:text-white">
                  {statsLoading ? '...' : statsError ? '-' : (stats?.[metric.key] ?? 0)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="card" aria-labelledby="recent-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-4 sm:px-5 dark:border-gray-800">
          <div>
            <h2 id="recent-heading" className="text-lg font-semibold text-ink dark:text-white">Recent applications</h2>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Your latest company updates</p>
          </div>
          <Link
            to="/companies"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:text-primary-300 dark:hover:bg-primary-900/30"
          >
            All applications <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {statsLoading ? (
          <p className="px-5 py-6 text-sm text-gray-500 dark:text-gray-400">Loading applications...</p>
        ) : statsError ? (
          <p className="px-5 py-6 text-sm text-red-700 dark:text-red-300">
            Recent applications could not be loaded.
          </p>
        ) : recentCompanies.length ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {recentCompanies.slice(0, 5).map((company) => (
              <Link
                key={company._id}
                to={`/companies/${company._id}`}
                className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600 sm:px-5 dark:hover:bg-gray-800"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink dark:text-white">{company.name}</span>
                  <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">
                    {getStatusLabel(company.type)} · {getRelativeTime(company.createdAt)}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={cn(getStatusBadge(company.status), 'text-xs')}>
                    {getStatusLabel(company.status)}
                  </span>
                  <ArrowRightIcon className="hidden h-4 w-4 text-gray-400 sm:block" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-3 px-5 py-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-ink dark:text-white">No applications yet</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Add a company to start tracking its rounds and drive dates.
              </p>
            </div>
            <Link to="/companies/new" className="btn-accent gap-2">
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Add company
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
