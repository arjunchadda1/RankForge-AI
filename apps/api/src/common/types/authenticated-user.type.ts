import { Role } from "@prisma/client";

export interface AuthenticatedUser {
  userId: string;
  email: string;
  organizationId: string;
  role: Role;
}
