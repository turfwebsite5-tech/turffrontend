function resolveDevApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const custom = (window as unknown as { __UNLEASH_API_BASE_URL__?: string })
      .__UNLEASH_API_BASE_URL__;
    if (custom) {
      return custom.replace(/\/+$/, '');
    }
    const host = window.location.hostname || '127.0.0.1';
    return `http://${host === 'localhost' ? '127.0.0.1' : host}:8001`;
  }
  return 'http://127.0.0.1:8001';
}

const devUrl = resolveDevApiBaseUrl();

export const environment = {
  production: false,
  apiBaseUrl: devUrl,
  uploadBaseUrl: devUrl,
};
