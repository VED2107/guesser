export interface Profile {
  id: string;
  username: string | null;
  avatarUrl: string | null;
  rating: number;
  wins: number;
  losses: number;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string | null;
  isAnonymous: boolean;
}
