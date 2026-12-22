'use client';

import type { ComponentType } from 'react';
import { withRedirectGuard } from './redirection-guard';

export function withGuest<P extends object>(WrappedComponent: ComponentType<P>) {
  return withRedirectGuard(WrappedComponent);
}
