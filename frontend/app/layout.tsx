import type { Metadata } from "next";
import { DynaPuff, Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import "./capy-theme.css";
import "./capy-characters.css";
import "./theme.css";

const dynapuff = DynaPuff({
  subsets: ["latin"],
  variable: "--font-dynapuff",
});

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "CapyLingo",
  description: "Learn a little. Speak a lot.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: "try{if(localStorage.getItem('capy-theme')==='dark') document.documentElement.dataset.theme='dark'}catch{}"}} />
      </head>
      <body className={`${dynapuff.variable} ${fredoka.variable} ${nunito.variable}`}>
        {children}
      </body>
    </html>
  );
}
