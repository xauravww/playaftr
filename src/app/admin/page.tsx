import type { Metadata } from 'next';
import { AdminWorkspace } from '@/components/admin/AdminWorkspace';

export const metadata: Metadata = { title: 'Staff console | PlayAftr', robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminWorkspace />;
}
