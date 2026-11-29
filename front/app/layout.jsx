import "./globals.css";

export const metadata = {
  title: "Nativa Energía",
  description: "Equipos eficientes para reducir el consumo eléctrico en el hogar."
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
