import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useOperations } from '../store/OperationsContext'

export default function SpendPanel() {
  const { workOrders, activeSiteId, assets } = useOperations()
  const siteAssetIds = new Set(assets.filter(asset => asset.siteId === activeSiteId).map(asset => asset.id))
  const orders = workOrders.filter(order => siteAssetIds.has(order.assetId))
  const total = orders.reduce((sum, order) => sum + order.cost, 0)
  const monthly = Array.from({ length: 12 }, (_, month) => orders.filter(order => new Date(`${order.dueDate}T00:00:00`).getMonth() === month).reduce((sum, order) => sum + order.cost, 0))
  const peak = Math.max(...monthly, 1)
  return <section className="panel spend-panel"><div className="panel-head compact"><div><div className="eyebrow">COST CONTROL</div><h2>Maintenance spend</h2></div><span className="period-select">This year</span></div><div className="spend-total"><strong>₹{total.toLocaleString('en-IN')}</strong><span className="spend-change"><ArrowDownRight size={14} /> {orders.length} orders</span></div><div className="spend-caption">Estimated cost across linked work orders</div><div className="bar-chart" role="img" aria-label="Monthly estimated maintenance spend">{monthly.map((value, i) => { const height = value === 0 ? 5 : Math.max(8, Math.round(value / peak * 100)); return <div className="bar-col" key={i}><i style={{ height: `${height}%` }} className={i === new Date().getMonth() ? 'bar-current' : ''} />{i % 2 === 0 && <small>{['Jan','Mar','May','Jul','Sep','Nov'][i / 2]}</small>}</div> })}</div><div className="chart-foot"><span><i /> Estimated cost</span><span><ArrowUpRight size={13} /> From work orders</span></div></section>
}
