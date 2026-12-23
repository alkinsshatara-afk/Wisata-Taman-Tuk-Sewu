import type { ReactNode } from 'react';
import { TukSewuDataProvider } from '@/src/context/TukSewuDataContext';
import { Layout } from '@/src/components/Layout';

export const dynamic = 'force-dynamic';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <TukSewuDataProvider>
      <Layout>{children}</Layout>
    </TukSewuDataProvider>
  );
}
