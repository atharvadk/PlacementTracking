import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { googleAuthUrl } from '../hooks/useCalendarAccess';
import ThemeToggle from '../components/ThemeToggle';

function GoogleMark() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-text">
        PT
      </span>
      <span className="font-semibold tracking-tight text-ink">Placement Tracker</span>
    </div>
  );
}

export default function Login() {
  const handleGoogleLogin = () => {
    window.location.href = googleAuthUrl;
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <main className="order-1 flex min-h-[440px] items-center justify-center px-6 py-12 sm:px-10 lg:order-2 lg:min-h-screen lg:px-14">
          <div className="w-full max-w-md">
            <div className="mb-12 flex items-center justify-between lg:justify-end">
              <div className="lg:hidden">
                <BrandMark />
              </div>
              <ThemeToggle />
            </div>

            <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
              Sign in to continue
            </h1>
            <p className="mt-4 max-w-sm leading-7 text-gray-600 dark:text-gray-300">
              Use your Google account to keep your applications, interview rounds, and drive dates together.
            </p>

            <button
              onClick={handleGoogleLogin}
              className="mt-9 flex min-h-14 w-full items-center justify-between rounded-md border border-gray-300 bg-surface px-5 text-left font-semibold text-ink transition-colors hover:border-primary-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 dark:border-gray-700 dark:hover:bg-gray-800"
              type="button"
            >
              <span className="flex items-center gap-3">
                <GoogleMark />
                Continue with Google
              </span>
              <ArrowRightIcon className="h-5 w-5 text-gray-500" aria-hidden="true" />
            </button>

            <p className="mt-5 text-sm leading-6 text-gray-500 dark:text-gray-400">
              Calendar access can be managed later from About &amp; Integrations.
            </p>

            <div className="mt-10 border-t border-gray-200 pt-5 dark:border-gray-700">
              <p className="text-xs leading-5 text-gray-500 dark:text-gray-400">
                By continuing, Google will ask you to review the permissions this app needs.
              </p>
            </div>
          </div>
        </main>

        <section className="order-2 flex min-h-[360px] flex-col bg-gray-900 px-6 py-8 text-white sm:px-10 lg:order-1 lg:min-h-screen lg:px-16 lg:py-10">
          <div className="hidden lg:block">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-text">
                PT
              </span>
              <span className="font-semibold tracking-tight">Placement Tracker</span>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-12 lg:py-16">
            <h2 className="max-w-lg font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
              Keep every application in view.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-gray-300 sm:text-lg">
              Record company details, follow each interview round, and know what is coming up next.
            </p>

            <div className="mt-12 grid grid-cols-1 gap-5 border-t border-white/15 pt-6 sm:grid-cols-3 sm:gap-6">
              <div>
                <p className="font-medium text-white">Applications</p>
                <p className="mt-1 text-sm leading-5 text-gray-400">Track each company and its status.</p>
              </div>
              <div>
                <p className="font-medium text-white">Interview rounds</p>
                <p className="mt-1 text-sm leading-5 text-gray-400">Keep notes and progress together.</p>
              </div>
              <div>
                <p className="font-medium text-white">Drive dates</p>
                <p className="mt-1 text-sm leading-5 text-gray-400">See scheduled dates in one calendar.</p>
              </div>
            </div>
          </div>

          <p className="hidden text-xs text-gray-400 lg:block">
            A practical workspace for your placement season.
          </p>
        </section>
      </div>
    </div>
  );
}
