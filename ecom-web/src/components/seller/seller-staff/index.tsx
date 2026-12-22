'use client';

import { Alert } from '@/src/components/common';
import { CheckAccess } from '@/src/components/hoc';
import CreateSellerStaffForm from './create-seller-staff-form';

export default function SellerStaffPanel() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Seller Staff Management
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Create staff accounts scoped to your store operations (products,
          inventory, and orders).
        </p>
      </div>

      <CheckAccess
        action="create"
        subject="seller_staff"
        fallback={
          <Alert variant="error">
            You do not have permission to create seller staff accounts.
          </Alert>
        }
      >
        <CreateSellerStaffForm />
      </CheckAccess>
    </div>
  );
}
