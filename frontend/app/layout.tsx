import type { Metadata } from "next";
import { Geist, Geist_Mono, Lato } from "next/font/google";
import "./globals.css";
import Providers from "@/components/custom/Providers";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const lato = Lato({
    subsets: ["latin"],
    variable: "--font-lato",
    weight: ["300", "400", "700", "900"],
});

export const metadata: Metadata = {
    title: "NNCH | MRI Referral Platform",
    description: "NNCH | MRI Referral Platform",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            {/* <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col font-sans`}
            > */}
            <body className={`${lato.variable} font-sans antialiased min-h-screen flex flex-col`}>
                <Providers>{children}</Providers>
            </body>
        </html >
    );
}
