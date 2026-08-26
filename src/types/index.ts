export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  emailVerified: boolean;
  createdAt: Date;
}

export interface Team {
  id: string;
  name: string;
  schoolName: string;
  logo?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
  ownerId: string;
  owner?: User;
  _count?: {
    members: number;
    matches: number;
  };
}

export interface Member {
  id: string;
  name: string;
  position: string;
  number: number;
  photo?: string | null;
  description?: string | null;
  teamId: string;
  team?: Team;
  createdAt: Date;
  updatedAt: Date;
}

export interface Match {
  id: string;
  title: string;
  content: string;
  matchDate?: Date | null;
  opponent?: string | null;
  homeScore?: number | null;
  awayScore?: number | null;
  images?: string | null;
  videoUrl?: string | null;
  teamId: string;
  team?: Team;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamWithDetails extends Team {
  members: Member[];
  matches: Match[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
