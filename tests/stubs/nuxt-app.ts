export function useRuntimeConfig() {
  return {
    public: {
      apiUrl: 'http://localhost:8080/api',
      appUrl: 'http://localhost:3000',
      googleClientId: '',
    },
  }
}
