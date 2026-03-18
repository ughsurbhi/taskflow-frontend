// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'TaskFlow — Task Manager',
  description: 'A modern, full-stack task management application.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a24',
              color: '#f0f0ff',
              border: '1px solid #2a2a3d',
              borderRadius: '10px',
              fontSize: '14px',
              fontFamily: 'var(--font-sans)',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#1a1a24' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1a1a24' } },
          }}
        />
      </body>
    </html>
  );
}
