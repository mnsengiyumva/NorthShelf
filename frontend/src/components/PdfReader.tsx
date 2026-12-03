import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { btnSecondary } from '../ui'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const ZOOMS = [0.75, 1, 1.25, 1.5, 2]

function Page({ pdf, n, width, ratio }: { pdf: PDFDocumentProxy; n: number; width: number; ratio: number }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [near, setNear] = useState(n <= 2)
  const [height, setHeight] = useState(Math.round(width * ratio))

  useEffect(() => {
    const el = box.current
    if (!el || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])

  useEffect(() => {
    if (!near || width < 50) return
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null
    let dead = false
    pdf.getPage(n).then((page) => {
      const c = canvas.current
      if (dead || !c) return
      const base = page.getViewport({ scale: 1 })
      const scale = width / base.width
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const vp = page.getViewport({ scale: scale * dpr })
      c.width = Math.floor(vp.width)
      c.height = Math.floor(vp.height)
      c.style.width = `${width}px`
      c.style.height = `${Math.floor(vp.height / dpr)}px`
      setHeight(Math.floor(vp.height / dpr))
      const ctx = c.getContext('2d')
      if (!ctx) return
      task = page.render({ canvas: c, canvasContext: ctx, viewport: vp })
      task.promise.catch(() => undefined)
    })
    return () => {
      dead = true
      task?.cancel()
    }
  }, [near, pdf, n, width])

  return (
    <div ref={box} style={{ width, minHeight: height }} className="mx-auto mb-3 bg-white shadow-sm ring-1 ring-line">
      {near && <canvas ref={canvas} role="img" aria-label={`Page ${n} of ${pdf.numPages}`} className="block" />}
    </div>
  )
}

export default function PdfReader({ src }: { src: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [ratio, setRatio] = useState(1.3)
  const [error, setError] = useState(false)
  const [avail, setAvail] = useState(0)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    let dead = false
    const task = pdfjs.getDocument({ url: src, withCredentials: true })
    task.promise
      .then(async (doc) => {
        if (dead) return
        const first = await doc.getPage(1)
        const v = first.getViewport({ scale: 1 })
        setRatio(v.height / v.width)
        setPdf(doc)
      })
      .catch(() => !dead && setError(true))
    return () => {
      dead = true
      task.destroy()
    }
  }, [src])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const measure = () => setAvail(Math.floor(el.clientWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const width = Math.max(0, Math.min(Math.floor(avail * zoom), 2400))

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-soft">
        <span aria-live="polite">{pdf ? `${pdf.numPages} ${pdf.numPages === 1 ? 'page' : 'pages'}` : error ? '' : 'Loading…'}</span>
        <span className="ml-auto flex items-center gap-1" role="group" aria-label="Zoom">
          <button type="button" className={btnSecondary} disabled={zoom === ZOOMS[0]} onClick={() => setZoom(ZOOMS[Math.max(0, ZOOMS.indexOf(zoom) - 1)])} aria-label="Zoom out">−</button>
          <span className="w-12 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" className={btnSecondary} disabled={zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => setZoom(ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + 1)])} aria-label="Zoom in">+</button>
        </span>
      </div>
      <div ref={wrap} className="overflow-x-auto rounded-md bg-paper">
        {error && (
          <p role="alert" className="p-6 text-danger">
            This file could not be displayed in the browser. Use Download or Open in new tab instead.
          </p>
        )}
        {pdf && Array.from({ length: pdf.numPages }, (_, i) => <Page key={`${i}-${width}`} pdf={pdf} n={i + 1} width={width} ratio={ratio} />)}
      </div>
    </div>
  )
}
