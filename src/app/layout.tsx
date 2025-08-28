import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Muebles Nico",
  description: "Tu tienda de muebles de confianza.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
