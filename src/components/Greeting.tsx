'use client'
import { useEffect, useState } from 'react'
import { useHub } from './HubProvider'

export function Greeting() {
  const { me, member } = useHub()
  const [part, setPart] = useState('Olá')
  useEffect(() => {
    const h = new Date().getHours()
    setPart(h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite')
  }, [])
  const name = member(me ?? undefined)?.name.split(' ')[0]
  const date = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <span suppressHydrationWarning>
      {part}
      {name ? `, ${name}` : ''} · {date}
    </span>
  )
}
