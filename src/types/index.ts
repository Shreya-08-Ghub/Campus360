export type Role = 'STUDENT' | 'FACULTY' | 'HOD' | 'MAINTENANCE';

export interface User {
  id: string;
  name: string;
  collegeEmail: string;
  role: Role;
  department: string | null;
  year: number | null;
  bio: string | null;
  skills: string | null;
  lookingForTeam: boolean;
  isAvailableMentor?: boolean;
  mentorTopics?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterInput {
  name: string;
  collegeEmail: string;
  role: Role;
  department?: string;
  year?: number;
  skills?: string;
  bio?: string;
  lookingForTeam?: boolean;
  isAvailableMentor?: boolean;
  mentorTopics?: string;
}
