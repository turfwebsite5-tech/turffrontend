function resolveProdApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const custom = (window as unknown as { __UNLEASH_API_BASE_URL__?: string })
      .__UNLEASH_API_BASE_URL__;
    if (custom) {
      return custom.replace(/\/+$/, '');
    }
  }
  // Empty string uses same-origin relative paths (/api/..., /admin/...) behind a reverse proxy.
  return '';
}

export const environment = {
  production: true,
  apiBaseUrl: resolveProdApiBaseUrl(),
};
