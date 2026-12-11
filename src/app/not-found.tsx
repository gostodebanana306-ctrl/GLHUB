import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="empty" style={{ minHeight: '60vh', justifyContent: 'center' }}>
      <div className="display" style={{ fontSize: 96 }}>
        <span className="italic-serif grad-text">404</span>
      </div>
      <p className="lead">Essa página ainda é só uma ideia.</p>
      <Link href="/" className="btn btn-primary">
        Voltar ao hub
      </Link>
    </div>
  )
}
