import { apiRequest } from './api';
import type { AuthResponse, User } from '../types/auth';

export function signup(input: { name: string; email: string; password: string }) {
  return apiRequest<AuthResponse>('/auth/signup', { method: 'POST', body: input });
}

export function login(input: { email: string; password: string }) {
  return apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: input });
}

export async function getProfile(token: string): Promise<User> {
  const data = await apiRequest<{ user: User }>('/auth/me', { token });
  return data.user;
}