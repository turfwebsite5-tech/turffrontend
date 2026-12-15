function resolveProdApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const custom = (window as unknown as { __UNLEASH_API_BASE_URL__?: string })
      .__UNLEASH_API_BASE_URL__;
    if (custom) {
      return custom.replace(/\/+$/, '');
    }
  }
  // Empty string routes API traffic via same-origin Vercel rewrites (/api/*, /admin/*)
  return '';
}

export const environment = {
  production: true,
  apiBaseUrl: resolveProdApiBaseUrl(),
  // Large video/multi-image uploads bypass Vercel's 4.5 MB serverless payload cap
  uploadBaseUrl: 'https://turfbackend-production-4569318b.up.railway.app',
};
