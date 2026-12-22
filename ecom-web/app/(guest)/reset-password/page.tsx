import { Suspense } from 'react';
import { ResetPasswordForm } from '@/src/components/authentication';
import { PageLoader } from '@/src/components/common';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading reset form..." />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
