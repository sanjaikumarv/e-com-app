import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis | null;
  private readonly enabled: boolean;
  private readonly keyPrefix: string;
  private readonly defaultTtlSeconds: number;

  constructor(configService: ConfigService) {
    const rawEnabled = configService.get<boolean | string>('REDIS_ENABLED');
    this.enabled = rawEnabled === true || rawEnabled === 'true';
    this.keyPrefix = configService.get<string>('REDIS_KEY_PREFIX') ?? '';
    this.defaultTtlSeconds = Number(
      configService.get<number | string>('REDIS_DEFAULT_TTL_SECONDS') ?? 300,
    );

    if (!this.enabled) {
      this.client = null;
      return;
    }

    const redisUrl =
      configService.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
    this.client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (times) => Math.min(times * 200, 3_000),
    });

    this.client.on('error', (error: Error) => {
      this.logger.warn(`Redis connection error: ${error.message}`);
    });
  }

  async onModuleInit(): Promise<void> {
    if (!this.client) {
      this.logger.log('Redis cache is disabled via REDIS_ENABLED=false');
      return;
    }

    try {
      await this.client.connect();
      this.logger.log('Connected to Redis cache');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Redis unavailable at startup (${message}); continuing without cache until connection recovers`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.client) {
      return;
    }

    try {
      if (this.client.status === 'ready' || this.client.status === 'connect') {
        await this.client.quit();
      } else {
        this.client.disconnect();
      }
    } catch {
      this.client.disconnect();
    }
  }

  isReady(): boolean {
    return this.client !== null && this.client.status === 'ready';
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.isReady() || !this.client) {
      return null;
    }

    try {
      const raw = await this.client.get(this.formatKey(key));
      if (raw === null) {
        return null;
      }
      return JSON.parse(raw) as T;
    } catch (error) {
      this.logOpWarning('get', key, error);
      return null;
    }
  }

  async set<T>(
    key: string,
    value: T,
    ttlSeconds = this.defaultTtlSeconds,
  ): Promise<void> {
    if (!this.isReady() || !this.client || ttlSeconds <= 0) {
      return;
    }

    try {
      const serialized = JSON.stringify(value);
      await this.client.set(
        this.formatKey(key),
        serialized,
        'EX',
        Math.floor(ttlSeconds),
      );
    } catch (error) {
      this.logOpWarning('set', key, error);
    }
  }

  async del(...keys: string[]): Promise<void> {
    if (!this.isReady() || !this.client || keys.length === 0) {
      return;
    }

    try {
      await this.client.del(...keys.map((key) => this.formatKey(key)));
    } catch (error) {
      this.logOpWarning('del', keys.join(','), error);
    }
  }

  async delByPattern(pattern: string): Promise<void> {
    if (!this.isReady() || !this.client) {
      return;
    }

    try {
      const match = this.formatKey(pattern);
      let cursor = '0';

      do {
        const [nextCursor, keys] = await this.client.scan(
          cursor,
          'MATCH',
          match,
          'COUNT',
          100,
        );
        cursor = nextCursor;

        if (keys.length > 0) {
          await this.client.unlink(...keys);
        }
      } while (cursor !== '0');
    } catch (error) {
      this.logOpWarning('delByPattern', pattern, error);
    }
  }

  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttlSeconds = this.defaultTtlSeconds,
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await factory();
    if (value !== null && value !== undefined) {
      await this.set(key, value, ttlSeconds);
    }
    return value;
  }

  private formatKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  private logOpWarning(op: string, key: string, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.logger.warn(`Redis ${op} failed for "${key}": ${message}`);
  }
}
