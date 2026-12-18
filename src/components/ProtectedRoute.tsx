
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type Props = {
  children: React.ReactNode;
  allowedRole: 'admin' | 'member';
};

export default function ProtectedRoute({ children, allowedRole }: Props) {
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      if (!supabase) {
        if (active) setStatus('denied');
        return;
      }

      const { data: auth } = await supabase.auth.getUser();

      if (!auth.user) {
        if (active) setStatus('denied');
        return;
      }

      const { data: member, error } = await supabase
        .from('guild_members')
        .select('role, status')
        .eq('user_id', auth.user.id)
        .maybeSingle();

      if (!active) return;

      if (
        error ||
        !member ||
        member.status !== 'active' ||
        member.role?.toLowerCase() !== allowedRole
      ) {
        setStatus('denied');
      } else {
        setStatus('allowed');
      }
    }

    checkAccess();

    return () => {
      active = false;
    };
  }, [allowedRole]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-black p-10 text-white">
        Checking account access...
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
