import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, Bars3Icon, HomeIcon, BriefcaseIcon, CalendarDaysIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon, BuildingOfficeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { logout } from '../store/features/auth/authSlice';
import { toggleSidebar, closeMobileMenu, toggleMobileMenu } from '../store/features/ui/uiSlice';
import { cn, getRelativeTime } from '../utils/format';
import toast from 'react-hot-toast';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Active Drives', href: '/companies', icon: BriefcaseIcon },
  { name: 'Calendar', href: '/calendar', icon: CalendarDaysIcon },
  { name: 'College Portal', href: '/settings', icon: BuildingOfficeIcon, external: true },
];

export default function Layout() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen, mobileMenuOpen } = useAppSelector((state) => state.ui);
  const { collegePortalUrl } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
      dispatch(logout());
      navigate('/login');
      toast.success('Logged out successfully');
    } catch (err) {
      toast.error('Failed to logout');
    }
  };

  const DEFAULT_PORTAL_URL = 'https://tpo.vierp.in/';

  const handlePortalClick = (e) => {
    const url = collegePortalUrl || DEFAULT_PORTAL_URL;
    e.preventDefault();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Transition.Root show={mobileMenuOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={closeMobileMenu}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button type="button" className="-m-2.5 p-2.5" onClick={closeMobileMenu}>
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                <SidebarContent />
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      <div className={cn('lg:pl-64', sidebarOpen ? 'pl-64' : 'pl-20')}>
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            className={cn(
              'lg:hidden p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700',
              sidebarOpen && 'hidden'
            )}
            onClick={() => dispatch(toggleMobileMenu())}
            aria-label="Open sidebar"
          >
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            className={cn(
              'p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700',
              !sidebarOpen && 'lg:block'
            )}
            onClick={() => dispatch(toggleSidebar())}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            <ArrowPathIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
              <CalendarDaysIcon className="h-4 w-4" />
              <span className="text-sm font-medium">Placement Tracker</span>
            </div>

            <div className="flex items-center gap-3">
              {user?.picture && (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700"
                />
              )}
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                aria-label="Logout"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out lg:translate-x-0 dark:border-gray-700 dark:bg-gray-800',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Sidebar"
      >
        <SidebarContent />
      </aside>
    </div>
  );
}

function SidebarContent() {
  const navigate = useNavigate();
  const { collegePortalUrl } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const DEFAULT_PORTAL_URL = 'https://tpo.vierp.in/';

  const handlePortalClick = (e) => {
    const url = collegePortalUrl || DEFAULT_PORTAL_URL;
    e.preventDefault();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-gray-200 px-4 dark:border-gray-700">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600">
          <BuildingOfficeIcon className="h-6 w-6 text-white" />
        </div>
        <span className="text-xl font-bold text-gray-900 dark:text-white">Placement Tracker</span>
      </div>

      <nav className="flex-1 space-y-1 p-4 overflow-y-auto" aria-label="Main navigation">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={(e) => {
              dispatch(closeMobileMenu());
              if (item.external) {
                e.preventDefault();
                handlePortalClick(e);
              }
            }}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
              }`
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
            {sidebarOpen && <span>{item.name}</span>}
          </NavLink>
        ))}

        <NavLink
          to="/settings"
          onClick={() => dispatch(closeMobileMenu())}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
            }`
          }
        >
          <Cog6ToothIcon className="h-5 w-5 flex-shrink-0" />
          {sidebarOpen && <span>Settings</span>}
        </NavLink>
      </nav>

      <div className="border-t border-gray-200 p-4 dark:border-gray-700">
        {sidebarOpen && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            <p className="font-medium">Quick Actions</p>
            <p className="mt-1">Click "Add Company" to track a new application</p>
          </div>
        )}
      </div>
    </div>
  );
}