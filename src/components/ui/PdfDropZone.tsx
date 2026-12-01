import React, { useRef, useState } from 'react'
import { FileText, Sparkles, Upload, X } from 'lucide-react'
import type { UploadedPdfDoc } from '../../types/thesis'
import { Badge, Button } from './Primitives'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function deriveKeywordsFromPdf(fileName: string, rawText: string): string {
  const base = fileName.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ')
  const combined = `${base} ${rawText}`.toLowerCase()
  const knownTerms = [
    'llm',
    'llms',
    'medical',
    'clinical',
    'health',
    'sustainability',
    'esg',
    'digital business',
    'ai',
    'nlp',
    'hci',
    'ux',
    'software',
    'visualization',
    'communication',
    'fairness',
    'multimodal',
    'rag',
    'energy',
    'privacy',
  ]
  const found = knownTerms.filter((term) => combined.includes(term))
  if (found.length > 0) return found.slice(0, 4).join(' ')
  return base.trim() || 'LLMs and medical data'
}

export function PdfDropZone({
  docs,
  onAddDoc,
  onRemoveDoc,
  onMatchFromPdf,
  compact = false,
}: {
  docs: UploadedPdfDoc[]
  onAddDoc: (doc: UploadedPdfDoc) => void
  onRemoveDoc: (id: string) => void
  onMatchFromPdf?: (query: string) => void
  compact?: boolean
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setError(null)

    for (const file of Array.from(fileList)) {
      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      if (!isPdf) {
        setError(`"${file.name}" is not a PDF. Drop or choose .pdf files only.`)
        continue
      }

      let snippet = ''
      try {
        const buf = await file.slice(0, 12000).text()
        snippet = buf.replace(/[^\x20-\x7E]/g, ' ').slice(0, 600)
      } catch {
        snippet = ''
      }

      const extractedQuery = deriveKeywordsFromPdf(file.name, snippet)
      const doc: UploadedPdfDoc = {
        id: `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeLabel: formatBytes(file.size),
        extractedQuery,
        addedAt: 'Today',
      }
      onAddDoc(doc)
    }
  }

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void handleFiles(event.dataTransfer.files)
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-md border border-dashed px-3 ${
          compact ? 'py-2' : 'py-2.5'
        } ${
          dragging
            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
            : 'border-[var(--border-default)] bg-[var(--surface-subtle)]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs text-[var(--text-subtle)] min-w-0">
          <Upload className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="truncate">
            {dragging
              ? 'Release to drop PDF'
              : compact
                ? 'Drop PDF (CV, transcript, or draft)'
                : 'Drop a PDF (CV, paper, or thesis draft) to match labs & attach to outreach'}
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          aria-label="Upload PDF file"
          className="sr-only"
          onChange={(e) => {
            void handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          Choose PDF
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-[var(--status-danger)]">
          {error}
        </p>
      )}

      {docs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] px-2.5 py-1 text-xs"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="max-w-[180px] truncate font-medium text-[var(--text-default)]">
                {doc.name}
              </span>
              <Badge tone="neutral">{doc.sizeLabel}</Badge>
              {onMatchFromPdf && (
                <button
                  type="button"
                  onClick={() => onMatchFromPdf(doc.extractedQuery)}
                  className="notion-link inline-flex items-center gap-1 text-[11px] font-medium"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Match</span>
                </button>
              )}
              <button
                type="button"
                aria-label={`Remove ${doc.name}`}
                onClick={() => onRemoveDoc(doc.id)}
                className="rounded p-0.5 text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
