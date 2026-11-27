import "./globals.css";
import structuredData from "./structured-data.json";

export const metadata = {
  title: "Canvas Layer AI workforce",
  description:
    "Canvas Layer puts an AI assistant on your WhatsApp and website chat. It answers from facts you approved, qualifies leads and proposes bookings. A person confirms every action.",
  applicationName: "Canvas Layer",
  openGraph: {
    title: "Canvas Layer",
    description:
      "An AI assistant for customer chats that answers from facts you approved. A person confirms every action.",
    type: "website",
    siteName: "Canvas Layer",
  },
  twitter: {
    card: "summary_large_image",
    title: "Canvas Layer",
    description:
      "An AI assistant for customer chats that answers from facts you approved. A person confirms every action.",
  },
  themeColor: "#1F4BE0",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'%3E%3Crect x='2' y='10' width='16' height='16' rx='4' fill='%23C9D6FB'/%3E%3Crect x='6' y='6' width='16' height='16' rx='4' fill='%237E9AF2'/%3E%3Crect x='10' y='2' width='16' height='16' rx='4' fill='%231F4BE0'/%3E%3C/svg%3E",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
