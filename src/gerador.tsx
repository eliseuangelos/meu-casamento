import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import QRCode from 'qrcode'
import { Copy, Download, ExternalLink, Printer } from 'lucide-react'
import './fonts'
import './styles.css'

type Guest = { name: string; ref: string; url: string }
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('')
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase()
const save = (href: string, name: string) => Object.assign(document.createElement('a'), { href, download: name }).click()
const saveText = (data: string, type: string, name: string) => { const u = URL.createObjectURL(new Blob([data], { type })); save(u, name); setTimeout(() => URL.revokeObjectURL(u), 2000) }

function Card({ g }: { g: Guest }) {
  const [svg, setSvg] = useState('')
  const [ok, setOk] = useState(false)
  useEffect(() => { QRCode.toString(g.url, { type: 'svg', margin: 1, color: { dark: '#292823', light: '#FFFEFA' } }).then(setSvg) }, [g.url])
  const file = `${slug(g.name)}-${g.ref}`
  const copy = () => navigator.clipboard.writeText(g.url).then(() => { setOk(true); setTimeout(() => setOk(false), 1500) }, () => { prompt('Copie o link:', g.url) })
  return (
    <li className="break-inside-avoid rounded-2xl border border-champagne bg-warm p-4 text-center">
      <div className="mx-auto w-40 [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="mt-3 font-display text-xl">{g.name}</p>
      <p className="text-xs text-graphite/70">{g.ref}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2 print:hidden">
        <button className="btn btn-sm" onClick={() => QRCode.toDataURL(g.url, { width: 1024, margin: 2 }).then((u) => save(u, `${file}.png`))}><Download size={14} /> PNG</button>
        <button className="btn btn-sm" onClick={() => saveText(svg, 'image/svg+xml', `${file}.svg`)}><Download size={14} /> SVG</button>
        <button className="btn btn-sm" onClick={copy}><Copy size={14} /> {ok ? 'Copiado' : 'Copiar'}</button>
        <a className="btn btn-sm" href={g.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Testar</a>
      </div>
    </li>
  )
}

function App() {
  const [base, setBase] = useState(() => new URL('../', location.href).href) // o convite fica um nível acima de /gerador/
  const [text, setText] = useState('Família Oliveira\nCarlos Silva\nAna Costa\nFamília Santos')
  const [list, setList] = useState<Guest[]>([])
  const [err, setErr] = useState('')

  const gen = () => {
    setErr('')
    let u: URL
    try { u = new URL(base) } catch { return setErr('Informe uma URL válida, começando com https://') }
    u.search = ''; u.hash = ''
    const ns = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    if (!ns.length) return setErr('Digite ao menos um nome.')
    if (ns.some((n) => /\d{5,}/.test(n) || n.includes('@'))) return setErr('Algum nome parece conter telefone, documento ou e-mail. Remova dados privados.')
    setList(ns.map((name) => { const ref = rid(); return { name, ref, url: `${u.href}?para=${encodeURIComponent(name)}&ref=${ref}` } }))
  }
  const imp = async (f?: File) => { if (f) setText((await f.text()).split(/\r?\n/).map((l) => l.split(/[;,\t]/)[0].replace(/^"|"$/g, '').trim()).filter((n) => n && !/^(nome|name|convidado)$/i.test(n)).join('\n')) }
  const csv = () => saveText('\uFEFF' + [['nome', 'ref', 'link'], ...list.map((g) => [g.name, g.ref, g.url])].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n'), 'text/csv;charset=utf-8', 'convites.csv')

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <div className="print:hidden">
        <p className="font-script text-4xl text-gold">JM</p>
        <h1 className="font-display text-4xl">Gerador de links e QR Codes</h1>
        <p className="mt-2 text-sm text-graphite/80">Tudo acontece neste navegador. Nenhuma lista é enviada a servidor algum.</p>
        <p className="mt-4 rounded-lg border border-gold/60 bg-warm p-3 text-sm">
          Esta página não tem senha: quem souber o endereço pode abri-la. O nome no link serve apenas para saudar o convidado, não para controlar acesso.{' '}
          <strong>Nunca use telefone, endereço, documentos ou outros dados privados.</strong>
        </p>
        <label className="mt-6 block text-sm">Endereço do convite
          <input className="mt-1 w-full rounded-lg border border-champagne bg-warm p-3" value={base} onChange={(e) => setBase(e.target.value)} inputMode="url" />
        </label>
        <label className="mt-4 block text-sm">Convidados (um por linha)
          <textarea className="mt-1 h-40 w-full rounded-lg border border-champagne bg-warm p-3" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn btn-fill" onClick={gen}>Gerar links e QR Codes</button>
          <label className="btn cursor-pointer focus-within:ring-2 focus-within:ring-gold">Importar CSV
            <input type="file" accept=".csv,.txt" className="sr-only" onChange={(e) => imp(e.target.files?.[0])} />
          </label>
          {list.length > 0 && <>
            <button className="btn" onClick={csv}><Download size={14} /> Exportar CSV</button>
            <button className="btn" onClick={() => window.print()}><Printer size={14} /> Imprimir cartões</button>
          </>}
        </div>
        {err && <p role="alert" className="mt-4 text-sm text-red-800">{err}</p>}
      </div>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-3">{list.map((g) => <Card key={g.ref} g={g} />)}</ul>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
