import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import argon2 from 'argon2';
import { buildScopeKey, SYSTEM_ROLE_CODES } from '../../common/index';
import type {
  AuthTokensResponseDto,
  CreatedStaffResponseDto,
  CreateSellerStaffDto,
  LoginDto,
  RegisterCustomerDto,
  RegisterSellerDto,
} from '../../dto/index';
import {
  AuthProvider,
  RoleScopeType,
  UserStatus,
} from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  AuthCredentialRepository,
  AuthUserRepository,
  RoleRepository,
  UserIdentityRepository,
  UserProfileRepository,
  UserRoleRepository,
} from '../../repositories/index';
import {
  AuthTokenService,
  type RequestMeta,
} from './services/auth-token.service';
import { ClientGrpcProxy } from '@nestjs/microservices';

export type { RequestMeta } from './services/auth-token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authTokenService: AuthTokenService,
    private readonly authUserRepo: AuthUserRepository,
    private readonly userProfileRepo: UserProfileRepository,
    private readonly userIdentityRepo: UserIdentityRepository,
    private readonly authCredentialRepo: AuthCredentialRepository,
    private readonly roleRepo: RoleRepository,
    private readonly userRoleRepo: UserRoleRepository,
  ) {}

  registerCustomer(
    dto: RegisterCustomerDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    return this.registerWithRole(dto, SYSTEM_ROLE_CODES.CUSTOMER, meta);
  }

  registerSeller(
    dto: RegisterSellerDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    return this.registerWithRole(dto, SYSTEM_ROLE_CODES.SELLER, meta);
  }

  async createSellerStaff(
    dto: CreateSellerStaffDto,
    assignedByUserId: string,
  ): Promise<CreatedStaffResponseDto> {
    const existingEmail = await this.authUserRepo.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }

    if (dto.phone) {
      const existingPhone = await this.authUserRepo.findByPhone(dto.phone);
      if (existingPhone) {
        throw new ConflictException('Phone number is already registered');
      }
    }

    const passwordHash = await argon2.hash(dto.password);
    const scopeType = dto.storeId ? RoleScopeType.STORE : RoleScopeType.GLOBAL;
    const scopeKey = buildScopeKey(scopeType, dto.storeId ?? null);

    return this.prisma.runInTransaction(async (tx) => {
      const user = await this.authUserRepo.create(
        {
          email: dto.email,
          phone: dto.phone ?? null,
          status: UserStatus.ACTIVE,
        },
        tx,
      );

      await this.userProfileRepo.create(
        {
          user: { connect: { id: user.id } },
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
        },
        tx,
      );

      await this.authCredentialRepo.create(
        {
          user: { connect: { id: user.id } },
          passwordHash,
          passwordChangedAt: new Date(),
        },
        tx,
      );

      await this.userIdentityRepo.create(
        {
          user: { connect: { id: user.id } },
          provider: AuthProvider.LOCAL,
          providerSubject: user.id,
        },
        tx,
      );

      const role = await this.roleRepo.findByCode(
        SYSTEM_ROLE_CODES.SELLER_STAFF,
        tx,
      );
      if (!role || !role.isActive) {
        throw new InternalServerErrorException(
          `Default role "${SYSTEM_ROLE_CODES.SELLER_STAFF}" is not configured. Please run the auth seeder.`,
        );
      }

      await this.userRoleRepo.assignRole(
        {
          userId: user.id,
          roleId: role.id,
          scopeType,
          scopeId: dto.storeId ?? null,
          scopeKey,
          assignedBy: assignedByUserId,
        },
        tx,
      );

      return {
        success: true,
        message: 'Login successful',
        data: {
          assignedBy: assignedByUserId,
          storeId: dto.storeId ?? null,
          id: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
          roles: [role.code],
        },
      };
    });
  }

  async login(
    dto: LoginDto,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    const user = dto.email
      ? await this.authUserRepo.findByEmailWithCredentialsAndRoles(dto.email)
      : dto.phone
        ? await this.authUserRepo.findByPhoneWithCredentialsAndRoles(dto.phone)
        : null;

    if (!user || !user.credentials) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException(`Account is ${user.status.toLowerCase()}`);
    }

    const passwordValid = await argon2.verify(
      user.credentials.passwordHash,
      dto.password,
    );
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const roleCodes = user.userRoles
      .filter((ur) => ur.role.isActive)
      .map((ur) => ur.role.code);

    const data = await this.prisma.runInTransaction((tx) =>
      this.authTokenService.createSessionAndIssueTokens(
        {
          userId: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          firstName: user.profile?.firstName ?? null,
          lastName: user.profile?.lastName ?? null,
          roles: [...new Set(roleCodes)],
          deviceName: dto.deviceName ?? null,
          deviceId: dto.deviceId ?? null,
          meta,
        },
        tx,
      ),
    );
    return data;
  }

  private async registerWithRole(
    dto: RegisterCustomerDto,
    roleCode: string,
    meta: RequestMeta,
  ): Promise<AuthTokensResponseDto> {
    const existingEmail = await this.authUserRepo.findByEmail(dto.email);
    if (existingEmail) {
      throw new ConflictException('Email is already registered');
    }

    if (dto.phone) {
      const existingPhone = await this.authUserRepo.findByPhone(dto.phone);
      if (existingPhone) {
        throw new ConflictException('Phone number is already registered');
      }
    }

    const passwordHash = await argon2.hash(dto.password);

    return this.prisma.runInTransaction(async (tx) => {
      const user = await this.authUserRepo.create(
        {
          email: dto.email,
          phone: dto.phone ?? null,
          status: UserStatus.ACTIVE,
        },
        tx,
      );

      await this.userProfileRepo.create(
        {
          user: { connect: { id: user.id } },
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
        },
        tx,
      );

      await this.authCredentialRepo.create(
        {
          user: { connect: { id: user.id } },
          passwordHash,
          passwordChangedAt: new Date(),
        },
        tx,
      );

      await this.userIdentityRepo.create(
        {
          user: { connect: { id: user.id } },
          provider: AuthProvider.LOCAL,
          providerSubject: user.id,
        },
        tx,
      );

      const role = await this.roleRepo.findByCode(roleCode, tx);
      if (!role || !role.isActive) {
        throw new InternalServerErrorException(
          `Default role "${roleCode}" is not configured. Please run the auth seeder.`,
        );
      }

      await this.userRoleRepo.assignRole(
        {
          userId: user.id,
          roleId: role.id,
          scopeType: 'GLOBAL',
          scopeKey: 'GLOBAL',
        },
        tx,
      );

      return this.authTokenService.createSessionAndIssueTokens(
        {
          userId: user.id,
          email: user.email,
          phone: user.phone,
          status: user.status,
          firstName: dto.firstName ?? null,
          lastName: dto.lastName ?? null,
          roles: [role.code],
          deviceName: dto.deviceName ?? null,
          deviceId: dto.deviceId ?? null,
          meta,
        },
        tx,
      );
    });
  }
}
