import { ArrowRight, CalendarClock, CircleCheck, CircleDot, Wrench } from 'lucide-react'
import { useOperations } from '../store/OperationsContext'

export default function ActivityPanel({ onNavigate }: { onNavigate: (section: string) => void }) {
  const { assets: allAssets, workOrders: allOrders, activeSiteId } = useOperations()
  const assets = allAssets.filter(asset => asset.siteId === activeSiteId)
  const workOrders = allOrders.filter(order => assets.some(asset => asset.id === order.assetId))
  const dueAssets = assets.filter(asset => asset.status === 'Due soon')
  const repairAssets = assets.filter(asset => asset.status === 'In repair')
  const operationalCount = assets.filter(asset => asset.status === 'Operational').length
  const healthPercent = Math.round((operationalCount / Math.max(assets.length, 1)) * 100)

  return <section className="panel operations-panel">
    <div className="panel-head operations-head"><div><h2>Asset health</h2><p>Maintenance and condition summary</p></div><span className="health-score">{healthPercent}%</span></div>
    <div className="health-meter"><i style={{ width: `${healthPercent}%` }} /></div>
    <div className="health-legend"><span><i className="legend-good" /> Operational <strong>{operationalCount}</strong></span><span><i className="legend-attention" /> Needs attention <strong>{dueAssets.length + repairAssets.length}</strong></span></div>

    <div className="ops-divider" />
    <div className="ops-section-title"><span>UPCOMING MAINTENANCE</span><button onClick={() => onNavigate('Maintenance')}>View schedule <ArrowRight size={13} /></button></div>
    {dueAssets.slice(0, 2).map(asset => <button className="ops-record" key={asset.id} onClick={() => onNavigate('Maintenance')}><span className="ops-record-icon due-icon"><CalendarClock size={17} /></span><span className="ops-record-copy"><strong>{asset.name}</strong><small>{asset.location} · {asset.id}</small></span><span className="ops-record-date">{asset.nextService}</span></button>)}

    <div className="ops-section-title repair-title"><span>OPEN REPAIRS</span><span className="repair-count">{repairAssets.length}</span></div>
    {repairAssets.length ? repairAssets.slice(0, 2).map(asset => <button className="ops-record" key={asset.id} onClick={() => onNavigate('Work orders')}><span className="ops-record-icon repair-icon"><Wrench size={17} /></span><span className="ops-record-copy"><strong>{asset.name}</strong><small>{asset.location} · {asset.id}</small></span><span className="repair-status"><CircleDot size={11} /> {workOrders.find(order => order.assetId === asset.id)?.status ?? 'Open'}</span></button>) : <div className="ops-clear"><CircleCheck size={16} /> No open repairs</div>}
  </section>
}
