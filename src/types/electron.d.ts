export {};

declare global {
  interface Window {
    electron: {
      platform: string;
      openBankStatementFiles: () => Promise<{ name: string; data: Uint8Array<ArrayBuffer> }[]>;
      openOrderDocument: () => Promise<{ name: string; data: Uint8Array<ArrayBuffer> } | null>;
      openPosTransactionBill: () => Promise<{ name: string; data: Uint8Array<ArrayBuffer> } | null>;
      openAccountsStatementBill: () => Promise<{ name: string; data: Uint8Array<ArrayBuffer> } | null>;
      checkForUpdates: () => Promise<{
        supported: boolean;
        currentVersion: string;
        updateAvailable: boolean;
        availableVersion?: string | null;
        updateDownloaded: boolean;
      }>;
      auth: {
        login: () => Promise<{ name?: string; email?: string; picture?: string; tenantId?: string; roles?: string[] }>;
        logout: () => Promise<void>;
        getToken: () => Promise<string>;
        getTenantId: () => Promise<string | null>;
        onSessionExpired: (callback: () => void) => () => void;
      };
    };
  }
}