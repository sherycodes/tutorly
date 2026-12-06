import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Geist_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import './globals.css';

const fontSans = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

const fontHeading = Bricolage_Grotesque({
  variable: '--font-heading',
  subsets: ['latin'],
});

const fontMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Tutorly',
  description: 'Learn any topic by talking with your own AI tutor.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      className={`${fontSans.variable} ${fontHeading.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className='min-h-full flex flex-col'>
        {children}
      </body>
    </html>
  );
}
