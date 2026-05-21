'use client';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh();
      }}
      className="text-xs px-2 py-1 rounded bg-brand-500 hover:bg-brand-400"
    >
      Sign out
    </button>
  );
}
