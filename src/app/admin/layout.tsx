import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { getAdminSession } from '@/lib/auth';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  const headerList = await headers();
  const pathname = headerList.get('x-pathname') || '';
  const isLoginPage = pathname.includes('/admin/login');

  if (!session && !isLoginPage) {
    redirect('/admin/login');
  }

  if (session && isLoginPage) {
    redirect('/admin/dashboard');
  }

  if (isLoginPage || !session) {
    return <>{children}</>;
  }

  return <AdminShell username={session.username}>{children}</AdminShell>;
}
