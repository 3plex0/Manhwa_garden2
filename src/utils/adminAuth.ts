const STORAGE_KEY_ADMIN_TOKEN = 'manhwaverse_admin_session';
const STORAGE_KEY_ADMIN_PASSCODE = 'manhwaverse_admin_passcode';
const DEFAULT_PASSCODE = 'admin1234';

export function getAdminPasscode(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_ADMIN_PASSCODE) || DEFAULT_PASSCODE;
  } catch {
    return DEFAULT_PASSCODE;
  }
}

export function setCustomAdminPasscode(newPasscode: string): boolean {
  if (!newPasscode || newPasscode.trim().length < 4) return false;
  try {
    localStorage.setItem(STORAGE_KEY_ADMIN_PASSCODE, newPasscode.trim());
    return true;
  } catch {
    return false;
  }
}

export function isAdminAuthenticated(): boolean {
  try {
    const token = sessionStorage.getItem(STORAGE_KEY_ADMIN_TOKEN);
    return token === 'authenticated_admin_active';
  } catch {
    return false;
  }
}

export function authenticateAdmin(passcodeAttempt: string): boolean {
  const currentPasscode = getAdminPasscode();
  if (passcodeAttempt.trim() === currentPasscode) {
    try {
      sessionStorage.setItem(STORAGE_KEY_ADMIN_TOKEN, 'authenticated_admin_active');
    } catch {
      // Fallback
    }
    return true;
  }
  return false;
}

export function logoutAdmin(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY_ADMIN_TOKEN);
  } catch {
    // Fallback
  }
}
