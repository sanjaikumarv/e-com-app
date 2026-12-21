import type { CallHandler, ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { firstValueFrom, of } from 'rxjs';
import { vi } from 'vitest';
import { ResponseTransformInterceptor } from './response-transform.interceptor';

describe('ResponseTransformInterceptor', () => {
  function createContext(): ExecutionContext {
    return {
      getHandler: vi.fn(),
      getClass: vi.fn(),
    } as unknown as ExecutionContext;
  }

  it('wraps raw data with message from @ResponseMessage()', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('Profile loaded'),
    } as unknown as Reflector;
    const interceptor = new ResponseTransformInterceptor(reflector);
    const next: CallHandler = { handle: () => of({ id: 'u1' }) };

    const result = await firstValueFrom(
      interceptor.intercept(createContext(), next),
    );

    expect(result).toEqual({
      message: 'Profile loaded',
      data: { id: 'u1' },
    });
  });

  it('normalizes { message, ...rest } into { message, data: rest } without nesting message', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('Fallback'),
    } as unknown as Reflector;
    const interceptor = new ResponseTransformInterceptor(reflector);
    const next: CallHandler = {
      handle: () =>
        of({ message: 'Logged out from all devices', revokedSessions: 3 }),
    };

    const result = await firstValueFrom(
      interceptor.intercept(createContext(), next),
    );

    expect(result).toEqual({
      message: 'Logged out from all devices',
      data: { revokedSessions: 3 },
    });
  });

  it('normalizes message-only objects into { message, data: null }', async () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue('Fallback'),
    } as unknown as Reflector;
    const interceptor = new ResponseTransformInterceptor(reflector);
    const next: CallHandler = {
      handle: () => of({ message: 'Logged out successfully' }),
    };

    const result = await firstValueFrom(
      interceptor.intercept(createContext(), next),
    );

    expect(result).toEqual({
      message: 'Logged out successfully',
      data: null,
    });
  });
});
