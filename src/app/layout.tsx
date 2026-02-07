import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'ML Pipeline Automation | No-Code Machine Learning',
    description: 'Build, train, and deploy machine learning models without writing code. Upload your data and let AI guide you through the entire ML pipeline.',
    keywords: 'machine learning, AI, no-code, data science, automation',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <div className="min-h-screen">
                    {children}
                </div>
            </body>
        </html>
    );
}
