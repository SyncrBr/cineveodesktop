// ARQUIVO: src/types/electron.d.ts
export interface User {
  user_id: number;
  username: string;
  full_name: string;
  profile_pic_url: string;
  is_vip?: boolean;
  role?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface AuthAPI {
  login: (token: string) => Promise<AuthResponse>;
  check: () => Promise<User | null>;
  logout: () => Promise<void>;
  getNetworkStatus: () => Promise<boolean>;
}

declare global {
  interface Window {
    auth: AuthAPI;
  }
}
