'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore, UserRole } from '@/stores/useAppStore';
import { getAuthToken, verifyAuthSession } from '@/services/api';

export default function RootHomePage() {
  const router = useRouter();
  const { setAuthenticatedUser, setRole } = useAppStore();

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      const token = getAuthToken();
      if (!token) {
        if (isMounted) router.replace('/login');
        return;
      }

      const { valid, user } = await verifyAuthSession();
      if (!isMounted) return;

      if (!valid || !user) {
        router.replace('/login');
        return;
      }

      const role = user.role.toUpperCase() as UserRole;
      setAuthenticatedUser({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role,
      });
      setRole(role);

      if (role === 'CLIENT') {
        router.replace('/client/dashboard');
      } else if (role === 'BUILDER') {
        router.replace('/builder/dashboard');
      } else if (role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'OWNER') {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/client/dashboard');
      }
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [router, setAuthenticatedUser, setRole]);

  return (
    <div className="min-h-screen bg-ivory-50 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-9 h-9 border-3 border-forest-700 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold text-charcoal-600">Directing to secure portal...</p>
      </div>
    </div>
  );
}
