import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';
import AppShell from '@/components/shared/AppShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}