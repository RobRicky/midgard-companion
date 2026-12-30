import React from 'react';

export const metadata = {
  title: 'Champions of Midgard: Solo Companion',
  description: 'In-Box Automa Engine and Rules Adjudicator for Champions of Midgard',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, backgroundColor: '#0b1120' }}>
        {children}
      </body>
    </html>
  );
}
