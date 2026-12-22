import type { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';

const DEFAULT_RPC_TIMEOUT_MS = Number(process.env.RPC_TIMEOUT_MS ?? 10_000);

export function sendRpc<TResponse, TPayload = unknown>(
  client: ClientProxy,
  pattern: { cmd: string },
  payload: TPayload = {} as TPayload,
  timeoutMs = DEFAULT_RPC_TIMEOUT_MS,
): Promise<TResponse> {
  return firstValueFrom(
    client.send<TResponse, TPayload>(pattern, payload).pipe(timeout(timeoutMs)),
  );
}
