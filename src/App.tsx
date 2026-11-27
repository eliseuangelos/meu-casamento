import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Calendar, Camera, ChevronDown, ChevronLeft, ChevronRight, Heart, MapPin, MessageCircle, Moon, Music, Navigation, Play, Users, Utensils, X } from 'lucide-react'
import { wedding as w } from './config/wedding'

const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\/+/, '')
const names = `${w.couple.a} e ${w.couple.b}`
const fmt = (o: Intl.DateTimeFormatOptions, d = w.date) => new Date(d).toLocaleDateString('pt-BR', { timeZone: w.timeZone, ...o })
const longDate = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = fmt({ day: '2-digit', month: '2-digit', year: 'numeric' })
const deadline = fmt({ day: 'numeric', month: 'long', timeZone: 'UTC' }, w.rsvpDeadline)
const icons = { users: Users, heart: Heart, camera: Camera, dinner: Utensils, music: Music, moon: Moon }

// Personalização por link: ?para=Família%20Oliveira&ref=ABC12345 (só saudação visual; "ref" é ignorado aqui)
const guest = new URLSearchParams(location.search).get('para')?.trim().slice(0, 60) ?? ''
const greeting = !guest ? 'Queridos amigos e familiares' : `${/^fam[ií]lia\b/i.test(guest) ? 'Querida' : 'Querido(a)'} ${guest}`
const fill = (t: string) => t.replace('{noivos}', () => names).replace('{convidado}', () => (guest ? ` em nome de ${guest}` : '')).replace('{data}', () => shortDate)
const wa = (t: string) => `https://wa.me/${w.whatsapp.number}?text=${encodeURIComponent(fill(t))}`
const nav = (a: string) => ({ maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a)}`, waze: `https://waze.com/ul?q=${encodeURIComponent(a)}&navigate=yes` })

function addToCalendar() {
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const s = new Date(w.date), e = new Date(+s + w.durationHours * 36e5)
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding//PT', 'BEGIN:VEVENT', `UID:${f(s)}@wedding`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`,
    `SUMMARY:Casamento de ${names}`, `LOCATION:${w.ceremony.address.replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  Object.assign(document.createElement('a'), { href: url, download: 'casamento.ics' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function useCountdown() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const d = Math.max(0, new Date(w.date).getTime() - now)
  return [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60]
}

function Reveal({ children, x = 0, y = 28, delay = 0, className }: { children: ReactNode; x?: number; y?: number; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, x, y }} whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.9, delay, ease: 'easeOut' }}>{children}</motion.div>
  )
}

// Se a imagem não existir, mostra um placeholder elegante em vez de um espaço quebrado.
function Photo({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [ok, setOk] = useState(true)
  if (!ok) return <div role="img" aria-label={alt} className={`grid place-items-center bg-linear-to-br from-champagne to-sage/50 font-script text-3xl text-warm ${className}`}>{w.couple.monogram}</div>
  return <img src={asset(src)} alt={alt} loading="lazy" decoding="async" onError={() => setOk(false)} className={`object-cover ${className}`} />
}

function Section({ id, title, tone = '', children }: { id: string; title: string; tone?: string; children: ReactNode }) {
  return (
    <section id={id} className={`px-6 py-24 ${tone}`}>
      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h2>
          <div className="mx-auto my-8 h-px w-24 bg-gold/60" />
        </Reveal>
        {children}
      </div>
    </section>
  )
}

function Envelope({ onOpen }: { onOpen: () => void }) {
  const [busy, setBusy] = useState(false)
  const reduce = useReducedMotion()
  const go = () => { if (reduce) return onOpen(); setBusy(true); setTimeout(onOpen, 1700) }
  return (
    <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.9 }} className="fixed inset-0 z-50 grid place-items-center bg-ivory px-6 text-center">
      <div>
        <div className="relative mx-auto mb-10 h-44 w-72 bg-champagne shadow-xl [perspective:800px]">
          <motion.div animate={{ rotateX: busy ? 180 : 0 }} transition={{ duration: 1 }} className="absolute inset-x-0 top-0 h-28 origin-top bg-gold/70 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <motion.div animate={busy ? { scale: [1, 1.3, 0.9], rotate: [0, -8, 0] } : {}} transition={{ duration: 0.9 }}
            className="absolute left-1/2 top-16 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-gold font-script text-2xl text-warm shadow-lg">{w.couple.monogram}</motion.div>
        </div>
        <p className="font-display text-2xl italic">Uma correspondência especial para você</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          <button className="btn btn-fill" onClick={go} disabled={busy}>Abrir convite</button>
          <button className="min-h-11 text-sm underline underline-offset-4" onClick={onOpen}>Pular animação</button>
        </div>
      </div>
    </motion.div>
  )
}

function Portrait({ name, src, x }: { name: string; src: string; x: number }) {
  return (
    <Reveal x={x}>
      <Photo src={src} alt={`Retrato de ${name}`} className="aspect-[3/4] w-full rounded-t-full" />
      <p className="mt-4 font-display text-2xl tracking-[.2em] sm:text-4xl">{name.toUpperCase()}</p>
    </Reveal>
  )
}

function Hero() {
  return (
    <header className="grid min-h-svh place-items-center px-5 py-20 text-center">
      <div className="w-full max-w-3xl">
        <Reveal><p className="font-display text-xl italic">{greeting}</p></Reveal>
        <h1 className="sr-only">{names}</h1>
        <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
          <Portrait name={w.couple.a} src={w.photos.jose} x={-90} />
          <Reveal delay={0.5}><span className="font-script text-5xl text-gold sm:text-7xl">&amp;</span></Reveal>
          <Portrait name={w.couple.b} src={w.photos.maria} x={90} />
        </div>
        <Reveal delay={0.7}>
          <p className="mx-auto mt-10 max-w-md font-display text-2xl italic">Convidam você para celebrar o início de uma nova história.</p>
          <p className="mt-6 font-display text-3xl text-gold">{longDate}</p>
          {w.demo && <p className="mt-6 text-xs text-graphite/70">Convite de demonstração, com dados fictícios.</p>}
        </Reveal>
      </div>
    </header>
  )
}

function Story() {
  const s = w.story
  return (
    <Section id="historia" title={s.title}>
      <div className="space-y-5 text-left font-display text-xl leading-relaxed sm:text-2xl">
        {s.text.map((t, i) => <Reveal key={i} delay={i * 0.06}><p>{t}</p></Reveal>)}
      </div>
      <div className="mt-14 grid gap-8 sm:grid-cols-3">
        {s.timeline.map(([year, cap, photo], i) => (
          <Reveal key={year} delay={i * 0.15}>
            <Photo src={photo} alt={cap} className="aspect-[4/5] w-full rounded-sm" />
            <p className="mt-3 font-display text-3xl text-gold">{year}</p>
            <p className="text-sm text-graphite/80">{cap}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function Day() {
  const [d, h, m, s] = useCountdown()
  return (
    <Section id="dia" title="Um dia para guardar na memória" tone="bg-warm/70">
      <p className="font-display text-2xl">{fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, às {w.ceremony.time}</p>
      <div role="timer" aria-label="Contagem regressiva" className="mx-auto my-10 grid max-w-md grid-cols-4 gap-2">
        {[[d, 'dias'], [h, 'horas'], [m, 'minutos'], [s, 'segundos']].map(([v, l]) => (
          <div key={l} className="border border-champagne py-4">
            <div className="font-display text-4xl tabular-nums">{String(v).padStart(2, '0')}</div>
            <div className="text-xs text-graphite/70">{l}</div>
          </div>
        ))}
      </div>
      <button className="btn" onClick={addToCalendar}><Calendar size={16} /> Adicionar à minha agenda</button>
    </Section>
  )
}

function Venue({ v, title, time }: { v: typeof w.ceremony; title: string; time: string }) {
  const n = nav(v.address)
  return (
    <Reveal className="text-center">
      <Photo src={v.photo} alt={v.name} className="aspect-[4/3] w-full rounded-t-[4rem]" />
      <h3 className="mt-6 font-display text-3xl">{title}</h3>
      <p className="mt-1 font-medium">{v.name}</p>
      <p className="text-sm text-graphite/80">{time}</p>
      <p className="mt-2 text-sm">{v.address}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <a className="btn btn-sm" href={n.maps} target="_blank" rel="noopener noreferrer"><MapPin size={14} /> Google Maps</a>
        <a className="btn btn-sm" href={n.waze} target="_blank" rel="noopener noreferrer"><Navigation size={14} /> Waze</a>
      </div>
    </Reveal>
  )
}

function Venues() {
  const same = w.ceremony.address === w.reception.address
  return (
    <Section id="celebracao" title="A celebração">
      {same
        ? <Venue v={w.ceremony} title="Cerimônia e recepção" time={`${longDate}. Cerimônia às ${w.ceremony.time}, recepção às ${w.reception.time}.`} />
        : <div className="grid gap-12 sm:grid-cols-2">
            <Venue v={w.ceremony} title="Cerimônia" time={`${longDate}, às ${w.ceremony.time}`} />
            <Venue v={w.reception} title="Recepção" time={`A partir das ${w.reception.time}`} />
          </div>}
    </Section>
  )
}

function Schedule() {
  return (
    <Section id="programacao" title="Programação" tone="bg-warm/70">
      <ol className="mx-auto max-w-md space-y-10 border-l border-gold/50 pl-8 text-left">
        {w.schedule.map((e, i) => {
          const Icon = icons[e.icon as keyof typeof icons] ?? Heart
          return (
            <li key={e.time} className="relative">
              <span className="absolute -left-11 top-1 grid size-6 place-items-center rounded-full bg-ivory text-gold"><Icon size={16} /></span>
              <Reveal x={30} delay={i * 0.05}>
                <p className="font-display text-2xl text-gold">{e.time}</p>
                <h3 className="font-medium">{e.title}</h3>
                <p className="text-sm text-graphite/80">{e.text}</p>
              </Reveal>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

function Dress() {
  const d = w.dress
  return (
    <Section id="traje" title={d.title}>
      <p className="font-script text-4xl text-gold">{d.code}</p>
      <dl className="mx-auto mt-10 grid max-w-xl gap-6 text-left sm:grid-cols-2">
        {d.items.map(([k, v], i) => (
          <Reveal key={k} delay={i * 0.08}>
            <dt className="font-display text-2xl">{k}</dt>
            <dd className="text-sm text-graphite/80">{v}</dd>
          </Reveal>
        ))}
      </dl>
    </Section>
  )
}

function VideoSection() {
  const v = w.video
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [err, setErr] = useState(false)
  return (
    <Section id="video" title={v.title} tone="bg-warm/70">
      <p className="mb-8">{v.description}</p>
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border-4 border-champagne bg-graphite shadow-2xl">
          {err
            ? <p className="grid aspect-video place-items-center p-6 text-warm">O vídeo não está disponível no momento.</p>
            : <video ref={ref} src={asset(v.src)} poster={asset(v.poster)} className="aspect-video w-full" controls={started} preload="metadata" playsInline onPlay={() => setStarted(true)} onError={() => setErr(true)} />}
          {!started && !err && (
            <button aria-label="Reproduzir vídeo" className="absolute inset-0 grid place-items-center" onClick={() => { setStarted(true); ref.current?.play().catch(() => {}) }}>
              <span className="grid size-20 place-items-center rounded-full border border-warm/80 bg-graphite/40 text-warm backdrop-blur"><Play fill="currentColor" /></span>
            </button>
          )}
        </div>
      </Reveal>
    </Section>
  )
}

function Lightbox({ i, set }: { i: number; set: (n: number | null) => void }) {
  const n = w.gallery.length
  const x0 = useRef(0)
  const go = (d: number) => set((i + d + n) % n)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') set(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  const g = w.gallery[i]
  return (
    <div role="dialog" aria-modal="true" aria-label="Galeria de fotos" className="fixed inset-0 z-40 grid place-items-center bg-graphite/95 p-4"
      onTouchStart={(e) => { x0.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - x0.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
      <button aria-label="Fechar" className="absolute right-3 top-3 p-3 text-warm" onClick={() => set(null)}><X /></button>
      <button aria-label="Foto anterior" className="absolute left-1 p-3 text-warm" onClick={() => go(-1)}><ChevronLeft size={32} /></button>
      <figure className="text-center text-warm">
        <Photo src={g.src} alt={g.caption} className="aspect-[4/5] h-[72svh] max-w-[90vw] rounded-sm" />
        <figcaption className="mt-3 font-display text-lg">{g.caption}</figcaption>
      </figure>
      <button aria-label="Próxima foto" className="absolute right-1 p-3 text-warm" onClick={() => go(1)}><ChevronRight size={32} /></button>
    </div>
  )
}

const tiles = [['row-span-2', 'h-full'], ['', 'aspect-square'], ['', 'aspect-square'], ['col-span-2', 'aspect-[2/1]']]
function Gallery() {
  const [i, setI] = useState<number | null>(null)
  return (
    <Section id="galeria" title="Galeria">
      <div className="grid grid-cols-2 gap-3">
        {w.gallery.map((g, k) => (
          <Reveal key={g.src} delay={k * 0.1} className={tiles[k % 4][0]}>
            <button className="group block h-full w-full overflow-hidden" aria-label={`Ampliar: ${g.caption}`} onClick={() => setI(k)}>
              <Photo src={g.src} alt={g.caption} className={`w-full transition duration-700 group-hover:scale-105 ${tiles[k % 4][1]}`} />
            </button>
          </Reveal>
        ))}
      </div>
      {i !== null && <Lightbox i={i} set={setI} />}
    </Section>
  )
}

function Gifts() {
  return (
    <Section id="presentes" title="Seu carinho já é o nosso maior presente." tone="bg-warm/70">
      <div className="grid gap-6 text-left sm:grid-cols-2">
        {w.gifts.map((g, i) => (
          <Reveal key={g.name} delay={i * 0.08} className="overflow-hidden rounded-2xl border border-champagne bg-warm">
            <Photo src={g.image} alt={g.name} className="aspect-[3/2] w-full" />
            <div className="p-5">
              <h3 className="font-display text-2xl">{g.name}</h3>
              <p className="mt-1 text-sm text-graphite/80">{g.text}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="font-display text-xl text-gold">{g.price}</span>
                {g.link && <a className="btn btn-sm" href={g.link} target="_blank" rel="noopener noreferrer">Ver presente</a>}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-xs text-graphite/70">Valores demonstrativos. Este site não processa pagamentos: o link leva à página escolhida pelos noivos.</p>
    </Section>
  )
}

function Presence() {
  const link = (t: string) => ({ href: wa(t), target: '_blank', rel: 'noopener noreferrer' })
  return (
    <Section id="presenca" title="Sua presença tornará este dia ainda mais especial.">
      <p className="mx-auto max-w-lg">Para que possamos preparar cada detalhe com carinho, pedimos que confirme sua presença até {deadline}.</p>
      <div className="mt-10 flex flex-col items-center gap-4">
        <a className="btn btn-fill" {...link(w.whatsapp.confirmationMessage)}><MessageCircle size={16} /> Confirmar presença pelo WhatsApp</a>
        <a className="btn" {...link(w.whatsapp.absenceMessage)}>Avisar que não poderei comparecer</a>
      </div>
      <p className="mx-auto mt-8 max-w-md text-sm text-graphite/80">O WhatsApp abrirá com a mensagem pronta. Sua resposta só será registrada depois que você enviar a mensagem.</p>
    </Section>
  )
}

function Faq() {
  return (
    <Section id="duvidas" title="Perguntas frequentes" tone="bg-warm/70">
      <div className="divide-y divide-champagne border-y border-champagne text-left">
        {w.faq.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-xl [&::-webkit-details-marker]:hidden">
              {q}<ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm text-graphite/80">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}

function Closing() {
  return (
    <footer className="px-6 py-24 text-center">
      <Reveal>
        <Photo src={w.photos.hero} alt={names} className="mx-auto mb-10 aspect-[4/5] w-64 rounded-t-full" />
        <p className="font-script text-6xl text-gold">{w.couple.monogram}</p>
        <p className="mx-auto mt-6 max-w-md font-display text-3xl italic">Mal podemos esperar para celebrar este momento com você.</p>
        <p className="mt-6 font-display text-2xl tracking-[.2em]">{w.couple.a.toUpperCase()} &amp; {w.couple.b.toUpperCase()}</p>
        <p className="mt-2 font-display text-xl text-gold">{longDate}</p>
        <button className="btn mt-10" onClick={() => window.scrollTo({ top: 0 })}>Voltar ao início</button>
      </Reveal>
    </footer>
  )
}

export default function App() {
  const [open, setOpen] = useState(false)
  const s = w.sections
  return (
    <>
      <AnimatePresence>{!open && <Envelope onOpen={() => setOpen(true)} />}</AnimatePresence>
      <main className="overflow-x-clip">
        <Hero />
        {s.story && <Story />}
        <Day />
        {s.venues && <Venues />}
        {s.schedule && <Schedule />}
        {s.dress && <Dress />}
        {s.video && w.video.enabled && <VideoSection />}
        {s.gallery && <Gallery />}
        {s.gifts && <Gifts />}
        <Presence />
        {s.faq && <Faq />}
        <Closing />
      </main>
    </>
  )
}
