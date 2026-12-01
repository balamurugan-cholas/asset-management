import type { LucideIcon } from 'lucide-react'

export default function StatCard({ label, value, note, icon: Icon, tone, trend }: { label: string; value: string; note: string; icon: LucideIcon; tone: string; trend?: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18} strokeWidth={1.8} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{trend && <span className="trend">↗ {trend}</span>} {note}</div></div>
}
