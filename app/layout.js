import './globals.css';

export const metadata = {
  title: 'Tchatchibara IA',
  description: 'Assistant intelligent propulsé par Gemini',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
