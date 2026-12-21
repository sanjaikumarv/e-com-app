import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { AuthEnv } from '../../config/env.schema.js';
import type {
  AccessTokenPayload,
  AuthenticatedUser,
} from '../../common/interfaces/jwt-payload.interface.js';
import { UserStatus } from '../../generated/prisma/client.js';
import {
  AuthSessionRepository,
  AuthUserRepository,
} from '../../repositories/abstract/index.js';

@Injectable()
export class JwtAccessStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService<AuthEnv, true>,
    private readonly authUserRepo: AuthUserRepository,
    private readonly authSessionRepo: AuthSessionRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_ACCESS_SECRET', { infer: true }),
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AuthenticatedUser> {
    if (payload.type !== 'access' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException('Invalid access token payload');
    }

    const session = await this.authSessionRepo.findActiveById(payload.sid);
    if (!session || session.userId !== payload.sub) {
      throw new UnauthorizedException('Session has expired or been revoked');
    }

    const user = await this.authUserRepo.findById(payload.sub);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    return {
      sub: payload.sub,
      email: user.email,
      sid: session.id,
      deviceId: session.deviceId,
      roles: payload.roles ?? [],
    };
  }
}
