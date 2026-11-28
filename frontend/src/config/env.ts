export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  gatewayTarget: import.meta.env.VITE_API_GATEWAY_TARGET || 'http://localhost:8080',
} as const;

