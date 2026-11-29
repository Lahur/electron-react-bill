export function getAccessTokenSilently(): Promise<string> {
  return window.electron.auth.getToken();
}

export function getTenantId(): Promise<string | null> {
  return window.electron.auth.getTenantId();
}
