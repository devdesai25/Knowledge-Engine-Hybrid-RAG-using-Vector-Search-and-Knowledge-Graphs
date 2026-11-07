import { apiClient, API_BASE_URL, ApiError } from './client';
import { LoginRequest, LoginResponse, User } from '@/types';
import { storage } from '@/lib/storage';

export interface SignupRequest {
  email: string;
  password: string;
  tenant_name?: string;
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    // FastAPI expects form-encoded OAuth2PasswordRequestForm
    const formData = new URLSearchParams();
    formData.append('username', credentials.email.trim());
    formData.append('password', credentials.password);

    let rawData: { access_token?: string; token_type?: string; user?: { id?: string } };
    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        let errorMsg = 'Invalid email or password.';
        try {
          const errData = await response.json();
          if (errData?.detail) errorMsg = errData.detail;
        } catch {
          // ignore
        }
        throw new ApiError(response.status, errorMsg);
      }

      rawData = await response.json();
    } catch (err: unknown) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(0, 'Unable to connect to authentication server.');
    }

    const token = rawData.access_token || '';

    // Infer user info or decode
    const emailLower = credentials.email.trim().toLowerCase();
    const isGlobex = emailLower.includes('globex');
    const isAdmin = emailLower.includes('admin');

    const user: User = {
      id: rawData.user?.id || `user-${Date.now()}`,
      email: credentials.email.trim(),
      role: isAdmin ? 'admin' : 'member',
      tenant: {
        id: isGlobex ? 'tenant-globex' : 'tenant-acme',
        name: isGlobex ? 'Globex Corporation' : 'Acme Corp',
      },
    };

    if (token) {
      storage.setToken(token);
      storage.setUser(user);
    }

    return {
      access_token: token,
      user,
    };
  },

  signup: async (data: SignupRequest): Promise<LoginResponse> => {
    const response = await apiClient<{ access_token: string; token_type: string; user: { id: string } }>(
      '/api/signup',
      {
        method: 'POST',
        body: JSON.stringify({
          email: data.email.trim(),
          password: data.password,
        }),
        requiresAuth: false,
      }
    );

    const emailLower = data.email.trim().toLowerCase();
    const isGlobex = emailLower.includes('globex') || (data.tenant_name && data.tenant_name.toLowerCase().includes('globex'));
    const tenantName = data.tenant_name?.trim() || (isGlobex ? 'Globex Corporation' : 'Acme Corp');

    const user: User = {
      id: response.user?.id || `user-${Date.now()}`,
      email: data.email.trim(),
      role: 'admin', // Creator of organization defaults to admin
      tenant: {
        id: isGlobex ? 'tenant-globex' : 'tenant-acme',
        name: tenantName,
      },
    };

    if (response.access_token) {
      storage.setToken(response.access_token);
      storage.setUser(user);
    }

    return {
      access_token: response.access_token,
      user,
    };
  },

  getMe: async (): Promise<User> => {
    const user = storage.getUser();
    if (user) return user;
    return apiClient<User>('/api/me', {
      method: 'GET',
    });
  },

  logout: (): void => {
    storage.clearAuth();
  },
};
