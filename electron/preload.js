require('@sentry/electron/preload');

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  openBankStatementFiles: () => ipcRenderer.invoke('dialog:open-bank-statement-files'),
  openOrderDocument: () => ipcRenderer.invoke('dialog:open-order-document'),
  openPosTransactionBill: () => ipcRenderer.invoke('dialog:open-pos-transaction-bill'),
  openAccountsStatementBill: () => ipcRenderer.invoke('dialog:open-accounts-statement-bill'),
  checkForUpdates: () => ipcRenderer.invoke('updates:check'),
  auth: {
    login: () => ipcRenderer.invoke('auth:login'),
    logout: () => ipcRenderer.invoke('auth:logout'),
    getToken: () => ipcRenderer.invoke('auth:get-token'),
    getTenantId: () => ipcRenderer.invoke('auth:get-tenant-id'),
    onSessionExpired: (callback) => {
      const listener = () => callback();
      ipcRenderer.on('auth:session-expired', listener);
      return () => ipcRenderer.removeListener('auth:session-expired', listener);
    },
  },
});