// Keep localhost in development, but never send it to Google on Render.
export const resolveGoogleCallbackUrl = (env = process.env) => {
  const configured = env.GOOGLE_CALLBACK_URL?.trim();
  const isLocal = (url) => ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const callback = configured ? new URL(configured) : null;

  if (env.RENDER_EXTERNAL_URL && (!callback || isLocal(callback))) {
    return new URL('/api/auth/google/callback', env.RENDER_EXTERNAL_URL).href;
  }

  if (!callback) throw new Error('GOOGLE_CALLBACK_URL is required');
  if (env.NODE_ENV === 'production' && (isLocal(callback) || callback.protocol !== 'https:')) {
    throw new Error('GOOGLE_CALLBACK_URL must be a public HTTPS URL in production');
  }
  return callback.href;
};
