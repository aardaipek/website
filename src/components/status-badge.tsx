import type { ProjectStatus } from '@/lib/projects'

const dotColor: Record<ProjectStatus, string> = {
  live: 'bg-emerald-500',
  earlyAccess: 'bg-amber-500',
  soon: 'bg-amber-500',
  building: 'bg-sky-500',
  paused: 'bg-stone-400',
}

const textColor: Record<ProjectStatus, string> = {
  live: 'text-emerald-700 dark:text-emerald-400',
  earlyAccess: 'text-amber-800 dark:text-amber-400',
  soon: 'text-amber-700 dark:text-amber-500',
  building: 'text-sky-700 dark:text-sky-400',
  paused: 'text-stone-500 dark:text-stone-400',
}

export function StatusBadge({
  status,
  label,
}: {
  status: ProjectStatus
  label: string
}) {
  return (
    <span className={`flex items-center gap-1.5 text-xs shrink-0 ${textColor[status]}`}>
      <span aria-hidden="true" className={`size-2 rounded-full ${dotColor[status]}`} />
      {label}
    </span>
  )
}
