export type AuthUser = {
  id: string;
  first_name: string;
  father_name: string;
  email: string;
  phone: string;
  status?: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
};

export type AuthResponse = {
  token: string;
  user: AuthUser;
};

export function displayName(user: AuthUser | null | undefined): string {
  if (!user) {
    return 'Guest';
  }
  const name = `${user.first_name ?? ''} ${user.father_name ?? ''}`.trim();
  return name || user.email || 'User';
}

export function displayInitial(user: AuthUser | null | undefined): string {
  const name = displayName(user);
  return name.charAt(0).toUpperCase();
}
