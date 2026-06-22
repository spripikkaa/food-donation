import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/AuthContext";
import { ToastProvider } from "@/lib/ToastContext";
import Navbar from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "FoodShare – Smart Food Donation Ecosystem",
  description: "Connecting restaurants, donors, NGOs, and volunteers to reduce food waste and deliver surplus food in real-time.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <main className="flex-grow flex flex-col">{children}</main>
            <footer className="bg-gray-900 text-gray-400 py-6 border-t border-gray-800 text-center text-sm">
              <p>© {new Date().getFullYear()} FoodShare. All rights reserved. Reducing waste, nourishing communities.</p>
            </footer>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
