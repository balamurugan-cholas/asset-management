import { useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, Bell, Plus, Search, Sparkles, Wrench, Boxes, IndianRupee, CalendarCheck2, X } from 'lucide-react'
import Sidebar from './components/Sidebar'
import StatCard from './components/StatCard'
import AssetTable from './components/AssetTable'
import ActivityPanel from './components/ActivityPanel'
import StockPanel from './components/StockPanel'
import SpendPanel from './components/SpendPanel'
import DetailModal from './components/DetailModal'
import SectionWorkspace from './components/SectionWorkspace'
import RecordModal, { type RecordKind } from './components/RecordModal'
import type { Asset } from './types'
import { useOperations } from './store/OperationsContext'
import { exportCsv } from './utils/exportCsv'

export default function App() {
  const [active, setActive] = useState('Overview')
  const [selected, setSelected] = useState<Asset | null>(null)
  const [notice, setNotice] = useState('')
  const [globalQuery, setGlobalQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [recordKind, setRecordKind] = useState<RecordKind | null>(null)
  const operations = useOperations()
  const { assets, inventory, activity, workOrders, sites, activeSiteId, setActiveSiteId } = operations
  const siteAssets = assets.filter(asset => asset.siteId === activeSiteId)
  const siteInventory = inventory.filter(item => item.siteId === activeSiteId)
  const selectedSite = sites.find(site => site.id === activeSiteId)
  const title = active === 'Overview' ? 'Operations overview' : active
  const query = globalQuery.trim().toLowerCase()
  const searchResults = query ? [
    ...assets.filter(item => `${item.name} ${item.id} ${item.location} ${item.category}`.toLowerCase().includes(query)).map(item => ({ title: item.name, detail: `${item.id} · ${item.location}`, type: 'Asset', onClick: () => { setActiveSiteId(item.siteId); setSelected(item); setGlobalQuery(''); setSearchOpen(false) } })),
    ...inventory.filter(item => `${item.name} ${item.category}`.toLowerCase().includes(query)).map(item => ({ title: item.name, detail: `${item.quantity} ${item.unit} · ${item.category}`, type: 'Stock', onClick: () => { setActiveSiteId(item.siteId); setActive('Inventory'); setGlobalQuery(''); setSearchOpen(false) } })),
    ...workOrders.filter(item => `${item.id} ${item.title} ${item.description}`.toLowerCase().includes(query)).map(item => ({ title: item.title, detail: `${item.id} · ${item.status} · ${item.dueDate}`, type: 'Work order', onClick: () => { const linked = assets.find(asset => asset.id === item.assetId); if (linked) setActiveSiteId(linked.siteId); setActive('Work orders'); setGlobalQuery(''); setSearchOpen(false) } })),
    ...activity.filter(item => `${item.title} ${item.detail}`.toLowerCase().includes(query)).map(item => ({ title: item.title, detail: item.detail, type: 'Activity', onClick: () => { setActive('Activity log'); setGlobalQuery(''); setSearchOpen(false) } })),
  ].slice(0, 6) : []
  const alertItems = [
    ...siteAssets.filter(item => item.status === 'Due soon' || item.status === 'In repair').map(item => ({ title: item.name, detail: `${item.status} · ${item.location}`, type: item.status })),
    ...siteInventory.filter(item => item.quantity <= item.reorderLevel).map(item => ({ title: item.name, detail: `${item.quantity} ${item.unit} remaining`, type: 'Low stock' })),
    ...workOrders.filter(item => siteAssets.some(asset => asset.id === item.assetId) && item.status !== 'Completed').map(item => ({ title: item.title, detail: `${item.priority} priority · ${item.dueDate}`, type: 'Work order' })),
  ]
  const handleAction = (message: string) => {
    if (message.startsWith('create:')) { setRecordKind(message.slice(7) as RecordKind); return }
    if (message === 'reset-data') { if (window.confirm('Reset all local changes and restore the original sample records?')) operations.resetData(); return }
    setNotice(message)
  }
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
        setAlertsOpen(false)
        document.querySelector<HTMLInputElement>('.global-search input')?.focus()
      }
      if (event.key === 'Escape') { setSearchOpen(false); setAlertsOpen(false) }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Element
      if (!target.closest('.global-search-wrap')) setSearchOpen(false)
      if (!target.closest('.alerts-wrap')) setAlertsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])
  return <div className="app-shell"><Sidebar active={active} onNavigate={setActive} /><main className="main-area"><header className="topbar"><div className="breadcrumb">Mathuram Ops <span>/</span> <strong>{active}</strong></div><div className="top-actions"><div className="global-search-wrap"><label className="global-search"><Search size={16} /><input value={globalQuery} onFocus={() => { setSearchOpen(true); setAlertsOpen(false) }} onChange={event => { setGlobalQuery(event.target.value); setSearchOpen(true) }} onKeyDown={event => { if (event.key === 'Escape') setSearchOpen(false) }} placeholder="Search assets, stock..." />{globalQuery && <button className="search-clear" onClick={() => setGlobalQuery('')} aria-label="Clear search"><X size={14} /></button>}</label>{searchOpen && <><button className="popover-scrim" aria-label="Close search" onClick={() => setSearchOpen(false)} /><div className="search-popover">{query ? searchResults.length ? searchResults.map((item, index) => <button className="search-result" key={`${item.type}-${item.title}-${index}`} onClick={item.onClick}><span className="result-type">{item.type}</span><span className="result-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUpRight size={14} /></button>) : <div className="search-empty">No matching assets, stock or activity.</div> : <div className="search-hint">Search by asset name, ID, location, stock item or activity.</div>}</div></>}</div><div className="alerts-wrap"><button className={`alerts-button ${alertsOpen ? 'open' : ''}`} onClick={() => { setAlertsOpen(value => !value); setSearchOpen(false) }} aria-expanded={alertsOpen} aria-label={`${alertItems.length} alerts`}><Bell size={17} /><span>Alerts</span><i>{alertItems.length}</i></button>{alertsOpen && <><button className="popover-scrim" aria-label="Close alerts" onClick={() => setAlertsOpen(false)} /><div className="alerts-popover"><div className="alerts-head"><div><strong>Action needed</strong><small>{alertItems.length} items to review</small></div><span className="alert-count">{alertItems.length}</span></div>{alertItems.map((item, index) => <button className="alert-item" key={`${item.title}-${index}`} onClick={() => { setActive(item.type === 'Low stock' ? 'Inventory' : item.type === 'Work order' ? 'Work orders' : 'Maintenance'); setAlertsOpen(false) }}><span className="alert-content"><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUpRight size={13} /></button>)}<button className="all-alerts" onClick={() => { setActive('Maintenance'); setAlertsOpen(false) }}>View maintenance <ArrowUpRight size={13} /></button></div></>}</div><span className="today-label">{selectedSite?.name ?? 'Operations'} · {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></div></header>
    <div className="page-content">{active === 'Overview' ? <><div className="welcome-row"><div><div className="date-line"><span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}</span></div><h1>{title}</h1></div><div className="welcome-actions"><button className="secondary-btn" onClick={() => exportCsv('mathuram-assets.csv', siteAssets.map(asset => ({ id: asset.id, name: asset.name, category: asset.category, location: asset.location, status: asset.status, condition: asset.condition, valueINR: asset.value, serialNumber: asset.serialNumber, vendor: asset.vendor, nextService: asset.nextService })))}><ArrowDownToLine size={15} /> Export CSV</button><button className="primary-btn" onClick={() => setRecordKind('asset')}><Plus size={16} /> Add asset</button></div></div>
      <section className="stats-grid"><StatCard label="REGISTERED ASSETS" value={String(siteAssets.length)} note={selectedSite?.name ?? 'Current location'} icon={Boxes} tone="sage" /><StatCard label="TOTAL BOOK VALUE" value={`₹${(siteAssets.reduce((sum, asset) => sum + asset.value, 0) / 100000).toFixed(2)}L`} note="Acquisition value" icon={IndianRupee} tone="sand" /><StatCard label="SERVICE DUE SOON" value={String(siteAssets.filter(asset => asset.status === 'Due soon').length).padStart(2, '0')} note="Preventive service" icon={Wrench} tone="rose" /><StatCard label="UPTIME" value={`${Math.round(siteAssets.filter(asset => asset.status === 'Operational').length / Math.max(siteAssets.length, 1) * 100)}%`} note="Operational assets" icon={CalendarCheck2} tone="blue" /></section>
      <div className="content-grid"><AssetTable onSelect={setSelected} /><ActivityPanel onNavigate={setActive} /></div><div className="lower-grid"><StockPanel onAdd={() => setRecordKind('stock')} onView={() => setActive('Inventory')} /><SpendPanel /><section className="insight-card"><div className="insight-icon"><Sparkles size={17} /></div><h2>Prevent downtime</h2><p>Review service due dates and repair work before equipment interrupts operations.</p><button onClick={() => setActive('Maintenance')}>Open maintenance <ArrowUpRight size={14} /></button></section></div>
      </> : <SectionWorkspace section={active} onSelectAsset={setSelected} onNavigate={setActive} onAction={handleAction} />}
      <footer className="page-footer"><span>Mathuram Ops <i>·</i> Asset operations</span><span>Sample figures shown for product preview</span></footer>
    </div>{notice && <div className="toast"><span>✓</span>{notice}<button onClick={() => setNotice('')}>×</button></div>}{selected && <DetailModal asset={selected} onClose={() => setSelected(null)} />}{recordKind && <RecordModal kind={recordKind} onClose={() => setRecordKind(null)} />}</main></div>
}
