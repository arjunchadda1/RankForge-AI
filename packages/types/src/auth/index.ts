export interface JwtUser {
  userId: string;
  organizationId: string;
  role: "ADMIN" | "OWNER" | "EDITOR";
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
