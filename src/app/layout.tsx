import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ReduxProvider } from '@/components/ReduxProvider';
import { Toaster } from 'react-hot-toast';
import Sidebar from '@/components/Sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'HRMS Lite',
    description: 'Human Resource Management System',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <ReduxProvider>
                    <div className="flex h-screen bg-gray-50">
                        <Sidebar />
                        <main className="flex-1 overflow-auto">
                            <div className="p-6">{children}</div>
                        </main>
                    </div>
                    <Toaster position="top-right" />
                </ReduxProvider>
            </body>
        </html>
    );
}
