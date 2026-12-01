import { Activity, Boxes, Building2, ChevronDown, ClipboardList, LayoutDashboard, MapPin, Package, Settings, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useOperations } from '../store/OperationsContext'

const links = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Assets', icon: Boxes, badge: '48' },
  { label: 'Inventory', icon: Package },
  { label: 'Maintenance', icon: Wrench, badge: '3', warm: true },
  { label: 'Work orders', icon: ClipboardList },
  { label: 'Activity log', icon: Activity },
]

export default function Sidebar({ active, onNavigate }: { active: string; onNavigate: (label: string) => void }) {
  const [locationOpen, setLocationOpen] = useState(false)
  const { sites, activeSiteId, setActiveSiteId, assets, workOrders } = useOperations()
  const siteAssets = assets.filter(asset => asset.siteId === activeSiteId)
  const openOrderCount = workOrders.filter(order => siteAssets.some(asset => asset.id === order.assetId) && order.status !== 'Completed').length
  const selectedLocation = sites.find(site => site.id === activeSiteId) ?? sites[0]
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark">m<span>.</span></div><div className="brand-copy"><strong>mathuram</strong><small>ASSET OPERATIONS</small></div></div>
    <div className="location-wrap"><button className="site-switch" onClick={() => setLocationOpen(value => !value)} aria-expanded={locationOpen} aria-label={`Selected location: ${selectedLocation?.name}`}><div className="site-icon"><Building2 size={17} strokeWidth={1.8} /></div><div className="site-copy"><span>LOCATION</span><strong>{selectedLocation?.name}</strong></div><ChevronDown className={`site-chevron ${locationOpen ? 'rotated' : ''}`} size={15} /></button>
      {locationOpen && <div className="location-menu">{sites.map(location => <button key={location.id} className={`location-option ${activeSiteId === location.id ? 'selected' : ''}`} onClick={() => { setActiveSiteId(location.id); setLocationOpen(false) }}><span className="location-pin"><MapPin size={14} /></span><span className="location-option-copy"><strong>{location.name}</strong><small>{location.address}</small></span><em>{location.kind}</em></button>)}</div>}</div>
    <div className="nav-label">OPERATIONS</div>
    <nav>{links.map(({ label, icon: Icon, badge, warm }) => { const count = label === 'Assets' ? siteAssets.length : label === 'Maintenance' ? siteAssets.filter(asset => asset.status === 'Due soon' || asset.status === 'In repair').length : badge; return <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => onNavigate(label)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{(label === 'Assets' || label === 'Maintenance' || label === 'Work orders') && <em className={warm ? 'warm' : ''}>{label === 'Assets' ? count : label === 'Maintenance' ? count : openOrderCount}</em>}</button> })}</nav>
    <div className="sidebar-bottom"><div className="nav-label">PREFERENCES</div><button className={`nav-item ${active === 'Settings' ? 'active' : ''}`} onClick={() => onNavigate('Settings')}><Settings size={17} strokeWidth={1.8} /><span>Settings</span></button></div>
  </aside>
}
