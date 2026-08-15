import './globals.css'

export const metadata = {
  title: 'Navbat MVP',
  description: 'Минимальная электронная очередь'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
