import './globals.css'
import Nav from '@/components/Nav'

export const metadata = {
  title: 'ContractShield — Smart Contract Security AI',
  description: 'Audit your Solidity smart contracts instantly with AI-powered vulnerability detection and auto-fix.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main style={{ position: 'relative', zIndex: 1 }}>
          {children}
        </main>
      </body>
    </html>
  )
}
