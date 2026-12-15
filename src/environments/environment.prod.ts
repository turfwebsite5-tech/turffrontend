function resolveProdApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const custom = (window as unknown as { __UNLEASH_API_BASE_URL__?: string })
      .__UNLEASH_API_BASE_URL__;
    if (custom) {
      return custom.replace(/\/+$/, '');
    }
  }
  return 'https://turfbackend-production-4569318b.up.railway.app';
}

export const environment = {
  production: true,
  apiBaseUrl: resolveProdApiBaseUrl(),
};
