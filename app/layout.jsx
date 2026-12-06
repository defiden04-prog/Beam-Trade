import './globals.css';
import './app-light.css';
import './site-light.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SiteBackdrop from '@/components/SiteBackdrop';
import { SITE } from '@/lib/site';

export const metadata = {
  title: `${SITE.name} | Tokenized Stocks & Instant Swap`,
  description: SITE.description,
  metadataBase: new URL('https://beam.trade'),
  icons: {
    icon: '/beam-logo.webp',
    apple: '/beam-logo.webp',
  },
  openGraph: {
    title: `${SITE.name} | Tokenized Stocks & Instant Swap`,
    description: SITE.description,
    type: 'website',
  },
};

export const viewport = {
  themeColor: '#f1f0ee',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteBackdrop />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
