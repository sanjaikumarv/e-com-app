'use client';

import type { ComponentType } from 'react';
import { withRedirectGuard } from './redirection-guard';

export function withAuth<P extends object>(WrappedComponent: ComponentType<P>) {
  return withRedirectGuard(WrappedComponent);
}
