import { useState } from 'react'
import { X } from 'lucide-react'
import { useOperations } from '../store/OperationsContext'
import type { FormEvent } from 'react'
import type { Asset, InventoryItem, WorkOrder } from '../types'

export type RecordKind = 'asset' | 'stock' | 'work-order' | 'location'
export default function RecordModal({ kind, onClose }: { kind: RecordKind; onClose: () => void }) {
  const { sites, assets, activeSiteId, addAsset, addInventoryItem, addWorkOrder, addSite } = useOperations()
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', category: 'Kitchen', location: '', siteId: activeSiteId || sites[0]?.id || '', value: '', serialNumber: '', purchaseDate: '', vendor: '', condition: 'Good', nextService: '', quantity: '', unit: 'each', reorderLevel: '', unitCost: '', assetId: assets.find(asset => asset.siteId === activeSiteId)?.id ?? assets[0]?.id ?? '', title: '', description: '', priority: 'Medium', assignedTo: '', dueDate: '', siteAddress: '', siteKind: 'Restaurant' })
  const field = (key: keyof typeof form, value: string) => setForm(current => ({ ...current, [key]: value }))
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError('')
    if (kind === 'asset') {
      if (!form.name.trim() || !form.location.trim() || !form.value) return setError('Enter an asset name, area and purchase value.')
      const asset: Omit<Asset, 'id'> = { name: form.name.trim(), category: form.category as Asset['category'], location: form.location.trim(), siteId: form.siteId, value: Number(form.value), status: 'Operational', lastService: new Date().toISOString().slice(0, 10), nextService: form.nextService, icon: 'settings', serialNumber: form.serialNumber, purchaseDate: form.purchaseDate, vendor: form.vendor, condition: form.condition as Asset['condition'] }
      addAsset(asset)
    } else if (kind === 'stock') {
      if (!form.name.trim() || !form.quantity || !form.reorderLevel) return setError('Enter the item name, quantity and reorder level.')
      const item: Omit<InventoryItem, 'id'> = { name: form.name.trim(), category: form.category, quantity: Number(form.quantity), unit: form.unit, reorderLevel: Number(form.reorderLevel), unitCost: Number(form.unitCost || 0), siteId: form.siteId, vendor: form.vendor }
      addInventoryItem(item)
    } else if (kind === 'work-order') {
      if (!form.title.trim() || !form.assetId || !form.dueDate) return setError('Choose an asset, title and due date.')
      const asset = assets.find(item => item.id === form.assetId)!
      const order: Omit<WorkOrder, 'id'> = { assetId: asset.id, title: form.title.trim(), description: form.description, priority: form.priority as WorkOrder['priority'], assignedTo: form.assignedTo || 'Unassigned', dueDate: form.dueDate, status: 'Open', cost: 0 }
      addWorkOrder(order)
    } else {
      if (!form.name.trim() || !form.siteAddress.trim()) return setError('Enter a location name and address.')
      addSite({ name: form.name.trim(), address: form.siteAddress.trim(), kind: form.siteKind })
    }
    onClose()
  }
  const title = kind === 'asset' ? 'Register asset' : kind === 'stock' ? 'Add inventory item' : kind === 'work-order' ? 'Create work order' : 'Add location'
  return <div className="modal-backdrop" onMouseDown={onClose}><form className="record-modal" onSubmit={submit} onMouseDown={event => event.stopPropagation()}><div className="record-modal-head"><div><h2>{title}</h2><p>Enter the operational record details.</p></div><button type="button" className="modal-close" onClick={onClose}><X size={18} /></button></div>
    {kind === 'asset' && <><label>Asset name<input autoFocus value={form.name} onChange={event => field('name', event.target.value)} placeholder="e.g. Commercial mixer" /></label><div className="form-row"><label>Category<select value={form.category} onChange={event => field('category', event.target.value)}>{['Kitchen','Dining','Facilities','Technology'].map(value => <option key={value}>{value}</option>)}</select></label><label>Location<select value={form.siteId} onChange={event => field('siteId', event.target.value)}>{sites.map(site => <option value={site.id} key={site.id}>{site.name}</option>)}</select></label></div><div className="form-row"><label>Area<input value={form.location} onChange={event => field('location', event.target.value)} placeholder="e.g. Prep area" /></label><label>Purchase value (₹)<input type="number" min="0" value={form.value} onChange={event => field('value', event.target.value)} /></label></div><div className="form-row"><label>Serial number<input value={form.serialNumber} onChange={event => field('serialNumber', event.target.value)} /></label><label>Vendor<input value={form.vendor} onChange={event => field('vendor', event.target.value)} /></label></div><div className="form-row"><label>Purchase date<input type="date" value={form.purchaseDate} onChange={event => field('purchaseDate', event.target.value)} /></label><label>Next service<input type="date" value={form.nextService} onChange={event => field('nextService', event.target.value)} /></label></div></>}
    {kind === 'stock' && <><label>Item name<input autoFocus value={form.name} onChange={event => field('name', event.target.value)} /></label><div className="form-row"><label>Category<input value={form.category} onChange={event => field('category', event.target.value)} /></label><label>Location<select value={form.siteId} onChange={event => field('siteId', event.target.value)}>{sites.map(site => <option value={site.id} key={site.id}>{site.name}</option>)}</select></label></div><div className="form-row"><label>Quantity<input type="number" min="0" value={form.quantity} onChange={event => field('quantity', event.target.value)} /></label><label>Unit<input value={form.unit} onChange={event => field('unit', event.target.value)} placeholder="kg, L, each" /></label></div><div className="form-row"><label>Reorder level<input type="number" min="0" value={form.reorderLevel} onChange={event => field('reorderLevel', event.target.value)} /></label><label>Unit cost (₹)<input type="number" min="0" value={form.unitCost} onChange={event => field('unitCost', event.target.value)} /></label></div><label>Supplier<input value={form.vendor} onChange={event => field('vendor', event.target.value)} /></label></>}
    {kind === 'work-order' && <><label>Linked asset<select value={form.assetId} onChange={event => field('assetId', event.target.value)}>{assets.filter(asset => asset.siteId === activeSiteId).map(asset => <option value={asset.id} key={asset.id}>{asset.id} · {asset.name}</option>)}</select></label><label>Work order title<input autoFocus value={form.title} onChange={event => field('title', event.target.value)} placeholder="e.g. Quarterly service" /></label><label>Description<textarea value={form.description} onChange={event => field('description', event.target.value)} rows={3} /></label><div className="form-row"><label>Priority<select value={form.priority} onChange={event => field('priority', event.target.value)}>{['Low','Medium','High','Urgent'].map(value => <option key={value}>{value}</option>)}</select></label><label>Due date<input type="date" value={form.dueDate} onChange={event => field('dueDate', event.target.value)} /></label></div><label>Assigned to<input value={form.assignedTo} onChange={event => field('assignedTo', event.target.value)} /></label></>}
    {kind === 'location' && <><label>Location name<input autoFocus value={form.name} onChange={event => field('name', event.target.value)} placeholder="e.g. New restaurant" /></label><label>Address or area<input value={form.siteAddress} onChange={event => field('siteAddress', event.target.value)} placeholder="City · area" /></label><label>Location type<select value={form.siteKind} onChange={event => field('siteKind', event.target.value)}>{['Restaurant','Office','Catering','Warehouse'].map(value => <option key={value}>{value}</option>)}</select></label></>}
    {error && <div className="form-error">{error}</div>}<div className="record-modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit">Save record</button></div>
  </form></div>
}
