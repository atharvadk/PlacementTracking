import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BuildingOfficeIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
  PlusIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { fetchDashboardStats, fetchRecentActivity } from '../store/features/dashboard/dashboardSlice';
import { fetchUpcomingDrives } from '../store/features/companies/companiesSlice';
import { cn, formatDate, formatTime, getRelativeTime, getStatusBadge, getStatusLabel } from '../utils/format';
import toast from 'react-hot-toast';

const statCards = [
  { name: 'Total Applications', key: 'totalCompanies', icon: BuildingOfficeIcon, color: 'bg-blue-500' },
  { name: 'Active Drives', key: 'activeDrives', icon: ClockIcon, color: 'bg-yellow-500' },
  { name: 'Selected', key: 'selectedDrives', icon: CheckCircleIcon, color: 'bg-green-500' },
  { name: 'Rejected', key: 'rejectedDrives', icon: XCircleIcon, color: 'bg-red-500' },
  { name: 'This Week', key: 'upcomingThisWeek', icon: CalendarDaysIcon, color: 'bg-purple-500' },
  { name: 'Rounds Cleared', key: 'clearedRounds', icon: ArrowTrendingUpIcon, color: 'bg-indigo-500' },
];

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { stats, isLoading: statsLoading } = useAppSelector((state) => state.dashboard);
  const { upcoming, isLoading: upcomingLoading } = useAppSelector((state) => state.companies);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchUpcomingDrives());
  }, [dispatch]);

  if (statsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
              <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </div>
        <div className="card p-6 animate-pulse">
          <div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Here's an overview of your placement applications
          </p>
        </div>
        <Link to="/companies/new" className="btn-primary gap-2">
          <PlusIcon className="h-5 w-5" />
          Add Company
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <Link
            key={stat.key}
            to={stat.key === 'activeDrives' || stat.key === 'upcomingThisWeek' ? '/companies' : '/companies'}
            className="card p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                  {stats[stat.key] || 0}
                </p>
              </div>
              <div className={cn('p-3 rounded-xl', stat.color, 'text-white')}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Drives</h2>
            <Link to="/companies" className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1">
              View all <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {upcoming.length === 0 ? (
              <div className="p-8 text-center">
                <CalendarDaysIcon className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No upcoming drives scheduled</p>
                <Link to="/companies/new" className="mt-3 inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 dark:text-primary-400">
                  <PlusIcon className="h-4 w-4" />
                  Add your first company
                </Link>
              </div>
            ) : (
              upcoming.slice(0, 5).map((company) => (
                <Link
                  key={company._id}
                  to={`/companies/${company._id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      company.status === 'active' ? 'bg-blue-100 dark:bg-blue-900/30' :
                      company.status === 'selected' ? 'bg-green-100 dark:bg-green-900/30' :
                      'bg-red-100 dark:bg-red-900/30'
                    )}>
                      <BuildingOfficeIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{company.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        {company.driveDate && (
                          <>
                            <CalendarDaysIcon className="h-3.5 w-3.5" />
                            {formatDate(company.driveDate)}
                            {company.driveTime && ` at ${formatTime(company.driveTime)}`}
                          </>
                        )}
                        {!company.driveDate && <span className="text-yellow-600 dark:text-yellow-400">Date not set</span>}
                      </p>
                    </div>
                  </div>
                  <span className={cn(getStatusBadge(company.status), 'text-xs')}>
                    {getStatusLabel(company.status)}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            <Link to="/companies" className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1">
              View all <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {stats.recentCompanies?.length === 0 ? (
              <div className="p-8 text-center">
                <BuildingOfficeIcon className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
              </div>
            ) : (
              stats.recentCompanies.slice(0, 5).map((company) => (
                <Link
                  key={company._id}
                  to={`/companies/${company._id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'p-2 rounded-lg',
                      company.status === 'active' ? 'bg-blue-100 dark:bg-blue-900/30' :
                      company.status === 'selected' ? 'bg-green-100 dark:bg-green-900/30' :
                      'bg-red-100 dark:bg-red-900/30'
                    )}>
                      <BuildingOfficeIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{company.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {getStatusLabel(company.type)} • {getRelativeTime(company.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span className={cn(getStatusBadge(company.status), 'text-xs')}>
                    {getStatusLabel(company.status)}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}