const isDevelopment = import.meta.env.DEV;
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

function resolveApiBaseUrl() {
  if (!configuredApiUrl) {
    if (isDevelopment) return 'http://localhost:4000';

    throw new Error(
      'VITE_API_URL must be set to the deployed API URL before building for production.',
    );
  }

  if (configuredApiUrl.includes('your-production-api')) {
    throw new Error(
      'VITE_API_URL still contains the example Railway hostname. Set it to the real API URL.',
    );
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(configuredApiUrl);
  } catch {
    throw new Error('VITE_API_URL must be a valid absolute URL.');
  }

  if (!isDevelopment && parsedUrl.protocol !== 'https:') {
    throw new Error('VITE_API_URL must use HTTPS in production builds.');
  }

  return configuredApiUrl.replace(/\/+$/, '');
}

export const API_BASE_URL = resolveApiBaseUrl();
