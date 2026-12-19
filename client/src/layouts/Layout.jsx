import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon, Bars3Icon, HomeIcon, BriefcaseIcon, CalendarDaysIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon, BuildingOfficeIcon, ArchiveBoxIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon } from '@heroicons/react/24/outline';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import UserAvatar from '../components/UserAvatar';
import { logout } from '../store/features/auth/authSlice';
import { toggleSidebar, closeMobileMenu, toggleMobileMenu } from '../store/features/ui/uiSlice';
import { cn, getRelativeTime } from '../utils/format';
import toast from 'react-hot-toast';
import ThemeToggle from '../components/ThemeToggle';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Active Drives', href: '/companies', icon: BriefcaseIcon, end: true },
  { name: 'Previous Companies', href: '/companies/archive', icon: ArchiveBoxIcon },
  { name: 'Calendar', href: '/calendar', icon: CalendarDaysIcon },
  { name: 'College Portal', href: '/settings', icon: BuildingOfficeIcon, external: true },
];

export default function Layout() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen, mobileMenuOpen } = useAppSelector((state) => state.ui);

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

  return (
    <div className="min-h-screen bg-canvas text-ink dark:bg-gray-950">
      <Transition.Root show={mobileMenuOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={() => dispatch(closeMobileMenu())}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30 dark:bg-black/45" />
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
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1 bg-shell text-shell-text shadow-xl dark:bg-shell">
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
                    <button type="button" className="-m-2.5 p-2.5" onClick={() => dispatch(closeMobileMenu())}>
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

      <div className={cn(sidebarOpen ? 'lg:pl-64' : 'lg:pl-20')}>
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-gray-200 bg-surface px-4 dark:border-gray-800">
          <button
            type="button"
            className="lg:hidden p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
            onClick={() => dispatch(toggleMobileMenu())}
            aria-label="Open sidebar"
          >
            <Bars3Icon className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="hidden lg:block p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
            onClick={() => dispatch(toggleSidebar())}
            aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarOpen
              ? <ChevronDoubleLeftIcon className="h-5 w-5" aria-hidden="true" />
              : <ChevronDoubleRightIcon className="h-5 w-5" aria-hidden="true" />}
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 text-primary-800 dark:text-primary-200">
              <CalendarDaysIcon className="h-4 w-4" />
              <span className="text-sm font-semibold">Placement Tracker</span>
            </div>

            <div className="flex items-center gap-3">
              <UserAvatar user={user} className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700" />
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

        <main className="min-w-0 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <aside
        className={cn(
          'hidden lg:block fixed inset-y-0 left-0 z-30 border-r border-gray-200 bg-shell transition-[width] duration-300 ease-in-out dark:border-gray-800 dark:bg-shell',
          sidebarOpen ? 'w-64' : 'w-20'
        )}
        aria-label="Sidebar"
      >
        <SidebarContent collapsed={!sidebarOpen} />
      </aside>
    </div>
  );
}

function SidebarContent({ collapsed = false }) {
  const { collegePortalUrl } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const DEFAULT_PORTAL_URL = 'https://tpo.vierp.in/';

  const linkClass = (isActive) =>
    `flex items-center rounded-md py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 focus-visible:ring-offset-shell ${
      collapsed ? 'justify-center px-2' : 'gap-3 px-3'
    } ${
      isActive
        ? 'bg-accent text-accent-text'
        : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
    }`;

  return (
    <div className="flex h-full flex-col">
      <div className={cn(
        'flex h-16 items-center gap-3 border-b border-gray-200 px-4 dark:border-gray-800',
        collapsed && 'justify-center px-2'
      )}>
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-sm font-bold tracking-tight text-accent-text">
          PT
        </div>
        {!collapsed && <span className="whitespace-nowrap text-lg font-semibold text-ink dark:text-white">Placement Tracker</span>}
      </div>

      <nav className="flex-1 space-y-1 p-4 overflow-y-auto" aria-label="Main navigation">
        {navigation.map((item) => (
          item.external ? (
            <a
              key={item.name}
              href={collegePortalUrl || DEFAULT_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={collapsed ? item.name : undefined}
              onClick={() => dispatch(closeMobileMenu())}
              className={linkClass(false)}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'sr-only' : undefined}>{item.name}</span>
            </a>
          ) : (
            <NavLink
              key={item.name}
              to={item.href}
              end={item.end}
              title={collapsed ? item.name : undefined}
              onClick={() => dispatch(closeMobileMenu())}
              className={({ isActive }) => linkClass(isActive)}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'sr-only' : undefined}>{item.name}</span>
            </NavLink>
          )
        ))}

        <NavLink
          to="/settings"
          title={collapsed ? 'About & Integrations' : undefined}
          onClick={() => dispatch(closeMobileMenu())}
          className={({ isActive }) => linkClass(isActive)}
        >
          <Cog6ToothIcon className="h-5 w-5 flex-shrink-0" />
          <span className={collapsed ? 'sr-only' : undefined}>About & Integrations</span>
        </NavLink>
      </nav>

      <div className="border-t border-gray-200 p-4 dark:border-gray-700">
        {!collapsed && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            <p className="font-medium">Quick Actions</p>
            <p className="mt-1">Click "Add Company" to track a new application</p>
          </div>
        )}
      </div>
    </div>
  );
}