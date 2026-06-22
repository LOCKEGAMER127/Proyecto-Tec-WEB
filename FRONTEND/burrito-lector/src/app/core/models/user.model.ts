export enum Role {
  READER = 'reader',
  ADMIN = 'admin',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}
