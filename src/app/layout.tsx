
/* eslint-disable @next/next/no-page-custom-font */
import type { Metadata } from "next";
/* @ts-ignore */
import "./globals.css";
import {Geist_Mono, Outfit} from "next/font/google";
import { Navbar } from "./components/Navbar";
import Footer from "./components/Footer";
import { Analytics } from "@vercel/analytics/next";
import { ReactLenis } from "@/lib/lenis";

// import { KoiPond } from "./components/KoiPond";
// Step 1: Add name, about me, and summary to server-rendered HTML
// Using data from llms.txt and existing site content
export const metadata: Metadata = {
    metadataBase: new URL("https://swayamrajput.vercel.app"),
    title: "Swayam Rajput",
    description: "AI Engineer | SWE | Product Design",
    openGraph:{
        title: "Swayam Rajput",
        description: "AI Engineer · Software Engineer · Product Design",
        url: "https://swayamrajput.vercel.app",
        siteName: "Portfolio",
        images: [
            {
                url: '/og-image.png', // refers to /public/og.png
                width: 1200,
                height: 630,
            },
        ],
        type: 'website',

    },
    twitter: {
        card: "summary_large_image",
        title: "Swayam Rajput",
        description: "AI Engineer · Software Engineer",
        images: ["/og-image.png"],
    },

    icons: {
        icon: './favicon.ico',
        shortcut: "/favicon-v2.ico",
        apple: "/favicon-v2.ico",
    },
};
import { ThemeProvider } from "@/components/theme-provider";
const geistmono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-geistmono",
    weight: "400",
});
// const geist = Geist({
//     variable: "--font-geist",
//     weight: ["400","500"]
// })
const outfit = Outfit({
    weight:"400",
    variable: "--font-outfit"
})
const aboutInfo = {
    name: "Swayam Rajput",
    about: "AI Engineer and Designer specializing in local-first AI tools, product design, full-stack web development.",
    summary: "",
};

// Step 2: schema.org Person block in JSON-LD
const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: aboutInfo.name,
    url: "https://swayamrajput.vercel.app",
    description: aboutInfo.about,
    sameAs: [
        "https://github.com/swayam-rajput",
        "https://cal.com/samrajput",
    ],
};

export default function RootLayout({
    children,
    }: Readonly<{
    children: React.ReactNode;
}>)
{

    return (
        <ReactLenis root>
        <html lang="en" suppressHydrationWarning>


        <head>
            <link rel="preconnect" href="https://fonts.googleapis.com"/>
            <link rel="preconnect" href="https://fonts.gstatic.com" />
            <link href="https://fonts.googleapis.com/css2?family=Manrope&display=swap" rel="stylesheet"></link>
            <link href="https://fonts.googleapis.com/css2?family=Geist+Pixel&display=swap" rel="stylesheet"/>

            {/* Step 2: Add schema.org Person block in JSON-LD */}
            <script type="application/ld+json">
                {JSON.stringify(personJsonLd, null, 2)}
            </script>

        </head>

            <body
            className={` antialiased mx-auto flex min-h-screen max-w-3xl flex-col justify-items-center  cursor-default px-4 pb-8 sm:px-6 ${geistmono.variable} ${outfit.variable} font-outfit text-[16px] tracking-[-0.02em] leading-[1.62] font-medium `}>
            <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                enableSystem
                disableTransitionOnChange
            >
              <Navbar />
              {/*<KoiPond contentWidth={960} />*/}
              {/* Step 1: Add name, about me, and summary to server-rendered HTML */}
              {/*<div className="mb-8">
                  <h1 className="text-3xl font-bold">{aboutInfo.name}</h1>
                  <p className="text-gray-400 text-lg mt-2">{aboutInfo.about}</p>
              </div>*/}

                        {children}

                    <Analytics/>
                <Footer/>
            </ThemeProvider>
            <div className="fixed sm:flex hidden bottom-0 left-0 right-0 z-[101] h-20 w-full pointer-events-none opacity-100">
                <div className="relative w-full h-full">

                    <div
                    className="absolute inset-0 opacity-100
                    [mask-image:linear-gradient(transparent_0%,black_25%,black_50%,transparent_60%)]
                    backdrop-blur-[0.25rem]">
                    </div>

                    <div
                    className="absolute inset-0 opacity-100
                    [mask-image:linear-gradient(transparent_20%,black_50%,black_75%,transparent_80%)]
                    backdrop-blur-[0.375rem]">
                    </div>

                    <div
                    className="absolute inset-0 opacity-100
                    [mask-image:linear-gradient(transparent_40%,black_75%,black_100%,transparent_100%)]
                    backdrop-blur-[0.5rem]">
                    </div>


                    <div
                    className="absolute inset-0 opacity-100
                    [mask-image:linear-gradient(transparent_60%,black_100%,black_100%)]
                    backdrop-blur-[0.625rem]">
                    </div>


                </div>
            </div>
        </body>
        </html>
        </ReactLenis>

    );
}