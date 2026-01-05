// src/utils/security.ts

export const SecurityLayer = {
  getHardwareId: () => {
    let hwId = localStorage.getItem('sys_hw_fingerprint');
    if (!hwId) {
      hwId = 'HW-' + Math.random().toString(36).substr(2, 9).toUpperCase() + '-MB-' + Date.now();
      localStorage.setItem('sys_hw_fingerprint', hwId);
    }
    return hwId;
  },
  
  encrypt: (data: unknown) => {
    return btoa(JSON.stringify(data));
  },

  decrypt: (cipher: string) => {
    try {
      return JSON.parse(atob(cipher));
    } catch {
      return null;
    }
  },

  hashPassword: (pwd: string) => {
    return btoa(pwd).split('').reverse().join('');
  }
};