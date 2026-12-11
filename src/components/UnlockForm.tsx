'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'
import { useHub } from './HubProvider'
import { unlock } from '@/app/actions'

export function UnlockForm() {
  const { run, canEdit } = useHub()
  const router = useRouter()
  const [pass, setPass] = useState('')
  return (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <form
        className="card card-pad col glow-border"
        style={{ width: 380, gap: 14, padding: 30 }}
        onSubmit={async (e) => {
          e.preventDefault()
          const r = await run(unlock(pass), 'Edição liberada')
          if (r.ok) router.push('/')
        }}
      >
        <Lock size={22} className="muted" />
        <h1 className="h2">Desbloquear edição</h1>
        <p className="small muted" style={{ margin: 0 }}>
          {canEdit ? 'A edição já está liberada neste navegador.' : 'Qualquer pessoa pode ver o hub. Para editar, use a senha do grupo.'}
        </p>
        <input className="input" type="password" placeholder="Senha do hub" value={pass} autoFocus onChange={(e) => setPass(e.target.value)} />
        <button className="btn btn-primary">Entrar</button>
      </form>
    </div>
  )
}
