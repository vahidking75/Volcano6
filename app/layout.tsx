import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Volcano: Prompt Alchemy',
  description: 'Intent-graph prompt engineering assistant for Image Gen 1.5 + Nano Banana Pro.',
  manifest: '/manifest.json',
  themeColor: '#0b0f16',
  icons: {
    apple: '/icons/icon-180.png',
    icon: '/icons/icon-192.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
