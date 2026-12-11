import { useNavigate } from 'react-router-dom';
import { storage } from '@/lib/storage';

export function SignOutButton({ className }: { className: string }) {
  const navigate = useNavigate();

  function signOut() {
    storage.clearAuth();
    navigate('/', { replace: true });
  }

  return <button type="button" className={className} onClick={signOut}>Sign out</button>;
}
