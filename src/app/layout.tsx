"use client";

import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import dynamic from "next/dynamic";
import { useRouter, usePathname } from "next/navigation";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { Toaster } from "@/components/ui/toaster";
import LoginPage1 from "@/components/login/login-page";
import { SidebarComponent } from "@/components/sidebar-menu";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/theme-provider";

const inter = Inter({ subsets: ["latin"] });

const ProviderComponent = dynamic(
  () => import("react-redux").then((mod) => mod.Provider),
  { ssr: false }
);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isClient, setIsClient] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [cookies] = useCookies(["token"]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsClient(true);
    const token = cookies.token;
    if (token) {
      setIsAuthenticated(true);
      if (pathname === "/") {
        router.push("/dashboard");
      }
    } else {
      setIsAuthenticated(false);
    }
  }, [cookies.token, pathname, router]);

  if (pathname === "/") {
    return (
      <html lang="en">
        <body className={inter.className}>
          <Provider store={store}>
            <LoginPage1 />
          </Provider>
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body className={inter.className}>
        <Provider store={store}>
          {isAuthenticated ? (
            <>
              <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
              >
                <SidebarComponent>{children}</SidebarComponent>
              </ThemeProvider>
              <Toaster />
            </>
          ) : (
            <LoginPage1 />
          )}
        </Provider>
      </body>
    </html>
  );
}
