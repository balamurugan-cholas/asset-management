import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, CalendarClock, CheckCircle2, CircleDot, ClipboardList, Package, Plus, Search, Wrench } from 'lucide-react'
import { useOperations } from '../store/OperationsContext'
import type { Asset } from '../types'
import AssetTable from './AssetTable'
import StatCard from './StatCard'
import { exportCsv } from '../utils/exportCsv'

export default function SectionWorkspace({ section, onSelectAsset, onNavigate, onAction }: { section: string; onSelectAsset: (asset: Asset) => void; onNavigate: (section: string) => void; onAction: (message: string) => void }) {
  if (section === 'Assets') return <AssetsWorkspace onSelectAsset={onSelectAsset} onAction={onAction} />
  if (section === 'Inventory') return <InventoryWorkspace onAction={onAction} />
  if (section === 'Maintenance') return <MaintenanceWorkspace onSelectAsset={onSelectAsset} onNavigate={onNavigate} onAction={onAction} />
  if (section === 'Work orders') return <WorkOrdersWorkspace onAction={onAction} />
  if (section === 'Activity log') return <ActivityWorkspace />
  if (section === 'Settings') return <SettingsWorkspace onAction={onAction} />
  return null
}

function SectionHeader({ eyebrow, title, description, action, onAction }: { eyebrow: string; title: string; description: string; action: string; onAction: () => void }) {
  return <div className="section-page-head"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div><button className="primary-btn" onClick={onAction}><Plus size={16} />{action}</button></div>
}

function AssetsWorkspace({ onSelectAsset, onAction }: { onSelectAsset: (asset: Asset) => void; onAction: (message: string) => void }) {
  const { assets: allAssets, activeSiteId } = useOperations()
  const assets = allAssets.filter(asset => asset.siteId === activeSiteId)
  const operational = assets.filter(asset => asset.status === 'Operational').length
  const attention = assets.filter(asset => asset.status !== 'Operational').length
  return <>
    <SectionHeader eyebrow="REGISTER" title="Asset register" description="Track equipment, ownership, value and service status." action="Add asset" onAction={() => onAction('create:asset')} />
    <div className="stats-grid section-stats"><StatCard label="ASSETS TRACKED" value={String(assets.length)} note="Across all locations" icon={Package} tone="sage" /><StatCard label="OPERATIONAL" value={String(operational)} note="Available for use" icon={CheckCircle2} tone="blue" /><StatCard label="NEEDS ATTENTION" value={String(attention)} note="Due or under repair" icon={Wrench} tone="rose" /><StatCard label="REGISTERED VALUE" value={`₹${(assets.reduce((sum, asset) => sum + asset.value, 0) / 100000).toFixed(2)}L`} note="Book value" icon={ArrowUpRight} tone="sand" /></div>
    <AssetTable onSelect={onSelectAsset} />
  </>
}

function InventoryWorkspace({ onAction }: { onAction: (message: string) => void }) {
  const { inventory: allInventory, sites, activeSiteId, adjustInventory } = useOperations()
  const inventory = allInventory.filter(item => item.siteId === activeSiteId)
  const [query, setQuery] = useState('')
  const rows = inventory.filter(item => `${item.name} ${item.category} ${item.vendor}`.toLowerCase().includes(query.toLowerCase()))
  const low = inventory.filter(item => item.quantity <= item.reorderLevel).length
  return <>
    <SectionHeader eyebrow="STOCK CONTROL" title="Inventory" description="Monitor quantities and replenish items before they run out." action="Add stock item" onAction={() => onAction('create:stock')} />
    <div className="stats-grid section-stats"><StatCard label="STOCK RECORDS" value={String(inventory.length)} note="Across locations" icon={Package} tone="sage" /><StatCard label="LOW STOCK" value={String(low)} note="At or below reorder point" icon={ArrowDownToLine} tone="rose" /><StatCard label="CATEGORIES" value={String(new Set(inventory.map(item => item.category)).size)} note="Tracked groups" icon={ClipboardList} tone="sand" /><StatCard label="STOCK VALUE" value={`₹${(inventory.reduce((sum, item) => sum + item.quantity * item.unitCost, 0) / 100000).toFixed(2)}L`} note="Current on-hand value" icon={CheckCircle2} tone="blue" /></div>
    <section className="panel section-table-panel"><div className="section-table-head"><h3>Stock items</h3><label className="searchbox"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search inventory..." /></label></div><div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>ITEM</th><th>LOCATION</th><th>CATEGORY</th><th>ON HAND</th><th>REORDER AT</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(item => { const site = sites.find(entry => entry.id === item.siteId); const lowItem = item.quantity <= item.reorderLevel; return <tr key={item.id}><td><div className="table-primary">{item.name}<small>{item.id}</small></div></td><td>{site?.name}</td><td>{item.category}</td><td className="money">{item.quantity} {item.unit}</td><td>{item.reorderLevel} {item.unit}</td><td><span className={`inventory-status ${lowItem ? 'stock-low' : 'stock-healthy'}`}>{lowItem ? 'Reorder' : 'In stock'}</span></td><td><button className="text-action" onClick={() => adjustInventory(item.id, Math.max(item.reorderLevel, 10))}>Receive stock <ArrowUpRight size={14} /></button></td></tr> })}</tbody></table></div></section>
  </>
}

function MaintenanceWorkspace({ onSelectAsset, onNavigate, onAction }: { onSelectAsset: (asset: Asset) => void; onNavigate: (section: string) => void; onAction: (message: string) => void }) {
  const { assets: allAssets, workOrders: allOrders, activeSiteId } = useOperations()
  const assets = allAssets.filter(asset => asset.siteId === activeSiteId)
  const workOrders = allOrders.filter(order => assets.some(asset => asset.id === order.assetId))
  const due = assets.filter(asset => asset.status === 'Due soon')
  const repair = assets.filter(asset => asset.status === 'In repair')
  const completedThisMonth = workOrders.filter(order => order.status === 'Completed' && order.dueDate.slice(0, 7) === new Date().toISOString().slice(0, 7)).length
  const maintenanceCost = workOrders.reduce((sum, order) => sum + order.cost, 0)
  return <>
    <SectionHeader eyebrow="PREVENTIVE CARE" title="Maintenance" description="Plan service, prevent downtime and keep equipment reliable." action="Schedule service" onAction={() => onAction('create:work-order')} />
    <div className="stats-grid section-stats"><StatCard label="DUE IN 14 DAYS" value={String(due.length).padStart(2, '0')} note="Preventive service" icon={CalendarClock} tone="sand" /><StatCard label="IN REPAIR" value={String(repair.length).padStart(2, '0')} note="Open repair jobs" icon={Wrench} tone="rose" /><StatCard label="COMPLETED THIS MONTH" value={String(completedThisMonth)} note="Service records" icon={CheckCircle2} tone="sage" /><StatCard label="MAINTENANCE SPEND" value={`₹${maintenanceCost.toLocaleString('en-IN')}`} note="Estimated work order cost" icon={ArrowUpRight} tone="blue" /></div>
    <div className="maintenance-grid"><section className="panel section-table-panel"><div className="section-table-head"><h3>Upcoming service</h3><button className="text-action" onClick={() => onNavigate('Work orders')}>Work orders <ArrowUpRight size={14} /></button></div><div className="maintenance-list">{due.map(asset => { const date = new Date(`${asset.nextService}T00:00:00`); return <button className="maintenance-row" key={asset.id} onClick={() => onSelectAsset(asset)}><span className="maintenance-date"><strong>{date.toLocaleDateString('en-GB', { day: '2-digit' })}</strong><small>{date.toLocaleDateString('en', { month: 'short' })}</small></span><span className="maintenance-copy"><strong>{asset.name}</strong><small>{asset.location} · {asset.id}</small></span><span className="inventory-status stock-low">{workOrders.some(order => order.assetId === asset.id && order.status !== 'Completed') ? 'Scheduled' : 'Plan service'}</span><ArrowUpRight size={15} /></button> })}</div></section><section className="panel maintenance-summary"><h3>Service condition</h3><p>Equipment requiring attention</p>{assets.filter(asset => asset.status !== 'Operational').map(asset => <button key={asset.id} className="condition-row" onClick={() => onSelectAsset(asset)}><span className={`condition-dot ${asset.status === 'In repair' ? 'condition-repair' : ''}`} /><span><strong>{asset.name}</strong><small>{asset.location}</small></span><em>{asset.status}</em></button>)}</section></div>
  </>
}

function WorkOrdersWorkspace({ onAction }: { onAction: (message: string) => void }) {
  const [filter, setFilter] = useState('All orders')
  const { workOrders: allOrders, assets: allAssets, activeSiteId, updateWorkOrder } = useOperations()
  const assets = allAssets.filter(asset => asset.siteId === activeSiteId)
  const workOrders = allOrders.filter(order => assets.some(asset => asset.id === order.assetId))
  const rows = useMemo(() => workOrders.filter(order => filter === 'All orders' || order.status === filter), [filter, workOrders])
  const setStatus = (order: typeof workOrders[number], status: typeof workOrders[number]['status']) => updateWorkOrder({ ...order, status })
  return <>
    <SectionHeader eyebrow="SERVICE TASKS" title="Work orders" description="Assign, prioritize and follow every maintenance job." action="Create work order" onAction={() => onAction('create:work-order')} />
    <div className="stats-grid section-stats"><StatCard label="OPEN ORDERS" value={String(workOrders.filter(order => order.status !== 'Completed').length)} note="Needs follow-up" icon={ClipboardList} tone="sand" /><StatCard label="IN PROGRESS" value={String(workOrders.filter(order => order.status === 'In progress').length)} note="Being worked on" icon={Wrench} tone="blue" /><StatCard label="SCHEDULED" value={String(workOrders.filter(order => order.status === 'Scheduled').length)} note="Upcoming visits" icon={CalendarClock} tone="sage" /><StatCard label="HIGH PRIORITY" value={String(workOrders.filter(order => order.priority === 'High' || order.priority === 'Urgent').length)} note="Review today" icon={CircleDot} tone="rose" /></div>
    <section className="panel section-table-panel"><div className="section-table-head"><h3>All work orders</h3><select className="section-filter" value={filter} onChange={event => setFilter(event.target.value)}><option>All orders</option><option>In progress</option><option>Scheduled</option><option>Open</option><option>Completed</option></select></div><div className="inventory-table-wrap"><table className="inventory-table workorder-table"><thead><tr><th>ORDER</th><th>ASSET</th><th>PRIORITY</th><th>ASSIGNED TO</th><th>DUE</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{rows.map(order => <tr key={order.id}><td className="order-id">{order.id}</td><td><div className="table-primary">{order.title}<small>{assets.find(asset => asset.id === order.assetId)?.location ?? 'Unassigned'}</small></div></td><td><span className={`priority priority-${order.priority.toLowerCase()}`}>{order.priority}</span></td><td>{order.assignedTo}</td><td>{order.dueDate}</td><td><span className={`inventory-status ${order.status === 'Completed' ? 'stock-healthy' : order.status === 'In progress' ? 'stock-low' : 'stock-healthy'}`}>{order.status}</span></td><td><select className="row-status" value={order.status} onChange={event => setStatus(order, event.target.value as typeof order.status)}><option>Open</option><option>Scheduled</option><option>In progress</option><option>Completed</option></select></td></tr>)}</tbody></table></div></section>
  </>
}

function ActivityWorkspace() {
  const [filter, setFilter] = useState('All activity')
  const { activity } = useOperations()
  const filtered = activity.filter(item => filter === 'All activity' || item.kind === filter)
  return <>
    <SectionHeader eyebrow="AUDIT TRAIL" title="Activity log" description="A chronological record of asset, stock and service updates." action="Export log" onAction={() => exportCsv('mathuram-activity.csv', filtered.map(item => ({ date: item.createdAt, event: item.title, details: item.detail, type: item.kind })))} />
    <section className="panel section-table-panel activity-workspace"><div className="section-table-head"><h3>Recent updates</h3><select className="section-filter" value={filter} onChange={event => setFilter(event.target.value)}><option>All activity</option><option value="service">Maintenance</option><option value="stock">Inventory</option><option value="asset">Assets</option><option value="alert">Alerts</option></select></div><div className="full-activity-list">{filtered.map(item => <div className="full-activity-row" key={item.id}><span className={`activity-icon activity-${item.kind}`}><CircleDot size={15} /></span><span className="full-activity-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><time>{item.time}</time></div>)}</div></section>
  </>
}

function SettingsWorkspace({ onAction }: { onAction: (message: string) => void }) {
  const { sites, resetData } = useOperations()
  return <>
    <SectionHeader eyebrow="CONFIGURATION" title="Settings" description="Manage asset locations and local data." action="Add location" onAction={() => onAction('create:location')} />
    <div className="settings-grid"><section className="panel settings-card"><div className="settings-card-icon"><Package size={19} /></div><div><h3>Asset categories</h3><p>Categories used by the asset register.</p><div className="settings-chips"><span>Kitchen</span><span>Dining</span><span>Facilities</span><span>Technology</span></div></div></section><section className="panel settings-card"><div className="settings-card-icon"><CalendarClock size={19} /></div><div><h3>Maintenance rules</h3><p>Service reminders are generated from each asset’s next service date.</p><div className="settings-meta">Data storage <strong>This browser</strong></div></div></section><section className="panel settings-card"><div className="settings-card-icon"><ClipboardList size={19} /></div><div><h3>Locations</h3><p>Assets and inventory are scoped to the selected location.</p><div className="settings-chips">{sites.map(site => <span key={site.id}>{site.name}</span>)}</div></div></section><section className="panel settings-card"><div className="settings-card-icon"><Wrench size={19} /></div><div><h3>Restore sample dataset</h3><p>Reset local edits and restore the original fictional records.</p></div><button className="secondary-btn" onClick={() => { if (window.confirm('Restore the initial sample records? This removes local changes.')) resetData() }}>Reset data</button></section></div>
  </>
}
