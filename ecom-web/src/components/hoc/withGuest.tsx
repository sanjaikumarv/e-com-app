'use client';

import type { ComponentType } from 'react';
import { withRedirectGuard } from './RedirectionGuard';

export function withGuest<P extends object>(WrappedComponent: ComponentType<P>) {
  return withRedirectGuard(WrappedComponent);
}
