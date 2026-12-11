'use client'
import { useEffect, useId, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

let mermaidReady: Promise<typeof import('mermaid').default> | null = null
function loadMermaid() {
  if (!mermaidReady)
    mermaidReady = import('mermaid').then((m) => {
      const light = document.documentElement.dataset.theme === 'light'
      m.default.initialize({
        startOnLoad: false,
        theme: light ? 'default' : 'dark',
        fontFamily: 'Inter, sans-serif',
        themeVariables: light
          ? {}
          : { primaryColor: '#1f1c3a', primaryBorderColor: '#8b7cff', lineColor: '#7a7a96', primaryTextColor: '#eeeef4', background: 'transparent' },
      })
      return m.default
    })
  return mermaidReady
}

function Mermaid({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const ref = useRef<HTMLDivElement>(null)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    loadMermaid()
      .then((m) => m.render(`mmd${id}${Date.now()}`, code))
      .then(({ svg }) => {
        if (alive && ref.current) ref.current.innerHTML = svg
      })
      .catch((e) => alive && setErr(String(e?.message ?? e)))
    return () => {
      alive = false
    }
  }, [code, id])
  if (err)
    return (
      <pre>
        <code>{code}</code>
      </pre>
    )
  return <div className="mermaid-box" ref={ref} />
}

export function Markdown({ children, className = '' }: { children: string; className?: string }) {
  return (
    <div className={`prose ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const lang = /language-(\w+)/.exec(className ?? '')?.[1]
            if (lang === 'mermaid') return <Mermaid code={String(children).trim()} />
            return <code className={className}>{children}</code>
          },
          pre: ({ children, node }) => {
            const first = node?.children?.[0] as { properties?: { className?: string[] } } | undefined
            if (first?.properties?.className?.includes('language-mermaid')) return <>{children}</>
            return <pre>{children}</pre>
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
