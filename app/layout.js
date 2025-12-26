import './globals.css'

export const metadata = {
  title: 'Key Validator Service',
  description: 'Central key validation service for asset reuploader applications',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
