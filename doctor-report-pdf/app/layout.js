import "./globals.css";

export const metadata = {
  title: "Doctor Report PDF",
  description: "Create lab-style PDFs from a simple form"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
