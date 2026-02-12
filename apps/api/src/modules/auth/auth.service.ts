import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { OrganizationMemberStatus, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";

import { PrismaService } from "../../database/prisma.service";
import { UsersService } from "../users/users.service";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { RegisterDto } from "./dto/register.dto";
import { JwtPayload } from "./interfaces/jwt-payload.interface";

export interface AuthTokenSet {
  accessToken: string;
  refreshToken: string;
  organizationId: string;
}

export interface AuthenticatedIdentity {
  userId: string;
  email: string;
  organizationId: string;
  role: Role;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService
  ) {}

  async register(payload: RegisterDto): Promise<AuthTokenSet> {
    const existing = await this.usersService.findByEmail(payload.email.toLowerCase());
    if (existing) {
      throw new ForbiddenException("Email already exists");
    }

    const { user, organizationId } = await this.usersService.createWithOrganization(payload);

    const identity: AuthenticatedIdentity = {
      userId: user.id,
      email: user.email,
      organizationId,
      role: Role.OWNER
    };

    return this.issueTokens(identity);
  }

  async login(payload: LoginDto): Promise<AuthTokenSet> {
    const identity = await this.validateUserCredentials(payload.email, payload.password);
    if (!identity) {
      throw new UnauthorizedException("Invalid credentials");
    }

    return this.issueTokens(identity);
  }

  async refresh(payload: RefreshTokenDto): Promise<AuthTokenSet> {
    let decoded: JwtPayload;
    try {
      decoded = await this.jwtService.verifyAsync<JwtPayload>(payload.refreshToken, {
        secret: this.configService.getOrThrow<string>("JWT_REFRESH_SECRET")
      });
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }

    const activeTokens = await this.prisma.refreshToken.findMany({
      where: {
        userId: decoded.sub,
        organizationId: decoded.organizationId,
        revokedAt: null,
        expiresAt: {
          gt: new Date()
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    const matchingToken = await this.findMatchingRefreshToken(activeTokens, payload.refreshToken);
    if (!matchingToken) {
      throw new UnauthorizedException("Refresh token revoked");
    }

    await this.prisma.refreshToken.update({
      where: { id: matchingToken.id },
      data: { revokedAt: new Date() }
    });

    return this.issueTokens({
      userId: decoded.sub,
      email: decoded.email,
      organizationId: decoded.organizationId,
      role: decoded.role
    });
  }

  async logout(payload: RefreshTokenDto) {
    const tokens = await this.prisma.refreshToken.findMany({
      where: {
        revokedAt: null,
        expiresAt: { gt: new Date() }
      }
    });

    const matchingToken = await this.findMatchingRefreshToken(tokens, payload.refreshToken);
    if (matchingToken) {
      await this.prisma.refreshToken.update({
        where: { id: matchingToken.id },
        data: { revokedAt: new Date() }
      });
    }
    return { success: true };
  }

  async validateUserCredentials(email: string, password: string): Promise<AuthenticatedIdentity | null> {
    const user = await this.usersService.findByEmail(email.toLowerCase());
    if (!user) {
      return null;
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      return null;
    }

    const membership = await this.prisma.organizationMember.findFirst({
      where: {
        userId: user.id,
        status: OrganizationMemberStatus.ACTIVE,
        deletedAt: null,
        organization: {
          deletedAt: null
        }
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    if (!membership) {
      throw new ForbiddenException("No active organization membership found");
    }

    return {
      userId: user.id,
      email: user.email,
      organizationId: membership.organizationId,
      role: membership.role
    };
  }

  private async issueTokens(identity: AuthenticatedIdentity): Promise<AuthTokenSet> {
    const jwtPayload: JwtPayload = {
      sub: identity.userId,
      email: identity.email,
      organizationId: identity.organizationId,
      role: identity.role
    };

    const accessTtlMs = this.parseDurationMs(this.configService.getOrThrow<string>("JWT_ACCESS_TTL"));
    const refreshTtlMs = this.parseDurationMs(this.configService.getOrThrow<string>("JWT_REFRESH_TTL"));

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(jwtPayload, {
        secret: this.configService.getOrThrow<string>("JWT_ACCESS_SECRET"),
        expiresIn: Math.floor(accessTtlMs / 1000)
      }),
      this.jwtService.signAsync(jwtPayload, {
        secret: this.configService.getOrThrow<string>("JWT_REFRESH_SECRET"),
        expiresIn: Math.floor(refreshTtlMs / 1000)
      })
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 12);
    await this.prisma.refreshToken.create({
      data: {
        userId: identity.userId,
        organizationId: identity.organizationId,
        tokenHash: refreshTokenHash,
        expiresAt: new Date(Date.now() + refreshTtlMs)
      }
    });

    return {
      accessToken,
      refreshToken,
      organizationId: identity.organizationId
    };
  }

  private async findMatchingRefreshToken(
    tokens: Array<{ id: string; tokenHash: string }>,
    incomingToken: string
  ): Promise<{ id: string; tokenHash: string } | null> {
    for (const token of tokens) {
      const matches = await bcrypt.compare(incomingToken, token.tokenHash);
      if (matches) {
        return token;
      }
    }
    return null;
  }

  private parseDurationMs(value: string): number {
    const normalized = value.trim().toLowerCase();
    const match = normalized.match(/^(\d+)(ms|s|m|h|d)$/);
    if (!match) {
      throw new Error(`Invalid duration format: ${value}`);
    }

    const amount = Number(match[1]);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      ms: 1,
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000
    };

    return amount * multipliers[unit];
  }
}
