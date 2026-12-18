import { useState } from 'react';
import {
  BuildingOfficeIcon,
  GlobeAltIcon,
  CalendarDaysIcon,
  ClockIcon,
  BellIcon,
  ShieldCheckIcon,
  InformationCircleIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { updateProfile } from '../store/features/auth/authSlice';
import { googleAuthUrl, useCalendarAccess } from '../hooks/useCalendarAccess';
import UserAvatar from '../components/UserAvatar';
import api from '../services/api';
import { cn } from '../utils/format';
import toast from 'react-hot-toast';

const DEFAULT_PORTAL_URL = 'https://tpo.vierp.in/';

export default function Settings() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const {
    connected: calendarConnected,
    isLoading: checkingCalendarAccess,
    error: calendarAccessError,
    refresh: refreshCalendarAccess,
  } = useCalendarAccess();
  const [portalUrl, setPortalUrl] = useState(user?.collegePortalUrl || DEFAULT_PORTAL_URL);
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const [revokingCalendarAccess, setRevokingCalendarAccess] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await dispatch(updateProfile({ collegePortalUrl: portalUrl, timezone })).unwrap();
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeCalendarAccess = async () => {
    if (!window.confirm("Revoke this app's Google authorization, including Calendar access? Your Placement Tracker session will remain active, but drive dates will not sync until you reconnect.")) {
      return;
    }

    setRevokingCalendarAccess(true);
    try {
      await api.delete('/calendar/access');
      await refreshCalendarAccess();
      toast.success('Google Calendar access revoked');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to revoke Google Calendar access');
    } finally {
      setRevokingCalendarAccess(false);
    }
  };

  const timezones = [
    { value: 'Asia/Kolkata', label: 'IST - India Standard Time (UTC+5:30)' },
    { value: 'UTC', label: 'UTC - Coordinated Universal Time' },
    { value: 'America/New_York', label: 'EST - US Eastern Time (UTC-5/-4)' },
    { value: 'America/Chicago', label: 'CST - US Central Time (UTC-6/-5)' },
    { value: 'America/Denver', label: 'MST - US Mountain Time (UTC-7/-6)' },
    { value: 'America/Los_Angeles', label: 'PST - US Pacific Time (UTC-8/-7)' },
    { value: 'Europe/London', label: 'GMT - UK Time (UTC+0/+1)' },
    { value: 'Europe/Berlin', label: 'CET - Central European Time (UTC+1/+2)' },
    { value: 'Asia/Singapore', label: 'SGT - Singapore Time (UTC+8)' },
    { value: 'Asia/Tokyo', label: 'JST - Japan Standard Time (UTC+9)' },
    { value: 'Australia/Sydney', label: 'AEST - Australia Eastern Time (UTC+10/+11)' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">About & Integrations</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Manage your account preferences and integrations
        </p>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <BuildingOfficeIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            Profile
          </h2>
        </div>
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <UserAvatar user={user} className="h-20 w-20 rounded-full bg-gray-100 dark:bg-gray-700" />
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">{user?.name || 'Google account'}</h3>
              <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <label htmlFor="collegePortalUrl" className="label">College Placement Portal URL</label>
              <div className="relative mt-1">
                <GlobeAltIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="url"
                  id="collegePortalUrl"
                  value={portalUrl}
                  onChange={(e) => setPortalUrl(e.target.value)}
                  placeholder="https://placement.yourcollege.edu"
                  className="input pl-10"
                />
              </div>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Quick access link from the sidebar. Opens in new tab.
              </p>
            </div>

            <div>
              <label htmlFor="timezone" className="label">Timezone</label>
              <select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="input mt-1"
              >
                {timezones.map((tz) => (
                  <option key={tz.value} value={tz.value}>{tz.label}</option>
                ))}
              </select>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Used for calendar events and reminders
              </p>
            </div>

            <button type="submit" className="btn-primary gap-2" disabled={saving}>
              {saving ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <ArrowPathIcon className="h-5 w-5" />
                  Save Settings
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <CalendarDaysIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            Google Calendar Integration
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <div className={cn(
            'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border',
            calendarConnected
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              : checkingCalendarAccess
                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                : 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800'
          )}>
            <div className="flex items-center gap-3">
              <div className={cn(
                'p-2 rounded-lg',
                calendarConnected
                  ? 'bg-green-100 dark:bg-green-900/30'
                  : checkingCalendarAccess
                    ? 'bg-blue-100 dark:bg-blue-900/30'
                    : 'bg-amber-100 dark:bg-amber-900/30'
              )}>
                {calendarConnected
                  ? <CheckCircleIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
                  : checkingCalendarAccess
                    ? <ArrowPathIcon className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
                    : <XCircleIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />}
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  {checkingCalendarAccess
                    ? 'Checking Google Calendar access'
                    : calendarConnected
                      ? 'Google Calendar connected'
                      : 'Google Calendar not connected'}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {checkingCalendarAccess
                    ? "Checking your account's Calendar connection"
                    : calendarConnected
                      ? 'Drive dates sync automatically to your Google Calendar'
                      : 'Reconnect Google Calendar to sync new drive dates'}
                </p>
                {calendarAccessError && (
                  <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">{calendarAccessError}</p>
                )}
              </div>
            </div>
            {checkingCalendarAccess ? (
              <span className="text-sm text-gray-500 dark:text-gray-400">Checking access...</span>
            ) : calendarConnected ? (
              <button
                type="button"
                onClick={handleRevokeCalendarAccess}
                disabled={revokingCalendarAccess}
                className="btn-danger whitespace-nowrap"
              >
                {revokingCalendarAccess ? 'Revoking...' : 'Revoke access'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => refreshCalendarAccess()}
                  disabled={checkingCalendarAccess}
                  className="btn-secondary"
                >
                  Check again
                </button>
                <a href={googleAuthUrl} className="btn-primary whitespace-nowrap">Connect Google Calendar</a>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-gray-900 dark:text-white">Sync Behavior</h4>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <InformationCircleIcon className="h-5 w-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                <span>Events created: "Placement Drive: &#123;Company Name&#125;"</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <BellIcon className="h-5 w-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                <span>Reminder: 1 day before drive date</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <ClockIcon className="h-5 w-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                <span>Additional reminder: 1 hour before (if time specified)</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <ArrowPathIcon className="h-5 w-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                <span>Auto-sync on date/time changes</span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <XCircleIcon className="h-5 w-5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                <span>Events removed when drive marked rejected/selected</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            Data & Privacy
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Minimal Data Retention</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Rejected drives only store: company name, final status, rejection date
              </p>
            </div>
            <ShieldCheckIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Encrypted Tokens</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Google OAuth tokens encrypted at rest with AES-256
              </p>
            </div>
            <ShieldCheckIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Local-First</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                All data stored in your MongoDB database, no third-party analytics
              </p>
            </div>
            <ShieldCheckIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <InformationCircleIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            About
          </h2>
        </div>
        <div className="p-6 space-y-4 text-sm text-gray-600 dark:text-gray-400">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Placement Tracker v1.0</h3>
            <p>A MERN stack application for tracking placement and internship applications.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">Tech Stack</h4>
              <ul className="space-y-1 text-xs">
                <li>React 18 + Vite</li>
                <li>Redux Toolkit</li>
                <li>Tailwind CSS + Headless UI</li>
                <li>Node.js + Express</li>
                <li>MongoDB + Mongoose</li>
                <li>Google OAuth 2.0</li>
                <li>Google Calendar API</li>
              </ul>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
              <h4 className="font-medium text-gray-900 dark:text-white mb-1">Features</h4>
              <ul className="space-y-1 text-xs">
                <li>Company & drive tracking</li>
                <li>Multi-round management</li>
                <li>Google Calendar sync</li>
                <li>Smart data archival</li>
                <li>Dark mode support</li>
                <li>Responsive design</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}