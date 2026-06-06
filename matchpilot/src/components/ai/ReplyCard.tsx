import { CopyButton } from '../ui/CopyButton'

export function ReplyCard({
  label,
  accent,
  text,
}: {
  label: string
  accent: string
  text: string
}) {
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold uppercase tracking-wide ${accent}`}>{label}</span>
        <CopyButton text={text} className="!px-2.5 !py-1 text-xs" />
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{text}</p>
    </div>
  )
}
