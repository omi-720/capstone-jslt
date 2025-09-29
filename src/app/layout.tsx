import "./globals.css";
import { ReactNode } from "react";
import ReduxProvider from "@/components/component/ReduxProvider";

export const metadata = {
  title: "Capstone Project",
  description: "HDFC Life Insurance Co. Ltd.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
