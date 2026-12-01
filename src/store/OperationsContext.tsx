import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialOperationData } from '../data/demoData'
import type { Asset, InventoryItem, OperationData, Site, WorkOrder } from '../types'

interface OperationsApi extends OperationData {
  activeSiteId: string
  setActiveSiteId: (id: string) => void
  addAsset: (asset: Omit<Asset, 'id'>) => Asset
  updateAsset: (asset: Asset) => void
  deleteAsset: (id: string) => void
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void
  adjustInventory: (id: string, delta: number) => void
  addWorkOrder: (order: Omit<WorkOrder, 'id'>) => void
  addSite: (site: Omit<Site, 'id'>) => void
  updateWorkOrder: (order: WorkOrder) => void
  addActivity: (title: string, detail: string, kind: 'service' | 'stock' | 'asset' | 'alert') => void
  resetData: () => void
}

const STORAGE_KEY = 'mathuram-ops-v1'
const OperationsContext = createContext<OperationsApi | null>(null)
function readStored(): OperationData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialOperationData
    const saved = JSON.parse(raw) as OperationData
    if (saved.assets?.length && saved.sites?.length && saved.inventory && saved.workOrders) return saved
  } catch { /* recover with the built-in seed */ }
  return initialOperationData
}

export function OperationsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OperationData>(readStored)
  const [activeSiteId, setActiveSiteId] = useState(() => {
    const storedData = readStored()
    const savedSite = localStorage.getItem('mathuram-active-site')
    return storedData.sites.some(site => site.id === savedSite) ? savedSite! : storedData.sites[0]?.id ?? ''
  })
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }, [data])
  useEffect(() => { localStorage.setItem('mathuram-active-site', activeSiteId) }, [activeSiteId])
  const api = useMemo<OperationsApi>(() => {
    const patch = (updater: (current: OperationData) => OperationData) => setData(current => updater(current))
    const addActivity = (title: string, detail: string, kind: 'service' | 'stock' | 'asset' | 'alert') => patch(current => ({ ...current, activity: [{ id: crypto.randomUUID(), title, detail, kind, time: 'Just now', createdAt: new Date().toISOString() }, ...current.activity] }))
    return {
      ...data,
      activeSiteId,
      setActiveSiteId,
      addActivity,
      addAsset: input => { const item = { ...input, id: `AST-${String(Date.now()).slice(-6)}` }; patch(current => ({ ...current, assets: [item, ...current.assets] })); addActivity('Asset registered', `${item.name} · ${item.id}`, 'asset'); return item },
      updateAsset: item => {
        patch(current => {
          let linked = current.workOrders
          if (item.status === 'Operational') linked = linked.map(order => order.assetId === item.id && order.status !== 'Completed' ? { ...order, status: 'Completed' as const } : order)
          if (item.status === 'In repair' && !linked.some(order => order.assetId === item.id && order.status !== 'Completed')) linked = [{ id: `WO-${String(Date.now()).slice(-6)}`, assetId: item.id, title: `Repair · ${item.name}`, description: 'Repair created from asset status update', priority: 'High', assignedTo: 'Unassigned', dueDate: new Date().toISOString().slice(0, 10), status: 'Open', cost: 0 }, ...linked]
          return { ...current, assets: current.assets.map(existing => existing.id === item.id ? item : existing), workOrders: linked }
        })
        addActivity('Asset updated', `${item.name} · ${item.status}`, item.status === 'In repair' ? 'service' : 'asset')
      },
      deleteAsset: id => { const item = data.assets.find(asset => asset.id === id); patch(current => ({ ...current, assets: current.assets.filter(asset => asset.id !== id), workOrders: current.workOrders.filter(order => order.assetId !== id) })); if (item) addActivity('Asset retired', `${item.name} · ${item.id}`, 'asset') },
      addInventoryItem: input => { const item = { ...input, id: `STK-${String(Date.now()).slice(-6)}` }; patch(current => ({ ...current, inventory: [item, ...current.inventory] })); addActivity('Stock item added', `${item.name} · ${item.quantity} ${item.unit}`, 'stock') },
      adjustInventory: (id, delta) => { const item = data.inventory.find(entry => entry.id === id); if (!item || item.quantity + delta < 0) return; patch(current => ({ ...current, inventory: current.inventory.map(entry => entry.id === id ? { ...entry, quantity: entry.quantity + delta } : entry) })); addActivity(delta >= 0 ? 'Stock received' : 'Stock issued', `${item.name} · ${Math.abs(delta)} ${item.unit}`, 'stock') },
      addWorkOrder: input => { const item = { ...input, id: `WO-${String(Date.now()).slice(-6)}` }; patch(current => ({ ...current, workOrders: [item, ...current.workOrders] })); addActivity('Work order created', `${item.title} · ${item.id}`, 'service') },
      addSite: input => { const item = { ...input, id: `site-${crypto.randomUUID().slice(0, 8)}` }; patch(current => ({ ...current, sites: [...current.sites, item] })); addActivity('Location added', item.name, 'asset') },
      updateWorkOrder: item => {
        patch(current => ({ ...current, workOrders: current.workOrders.map(existing => existing.id === item.id ? item : existing), assets: current.assets.map(asset => asset.id !== item.assetId ? asset : item.status === 'Completed' ? { ...asset, status: 'Operational', condition: asset.condition === 'Poor' ? 'Fair' : asset.condition, lastService: new Date().toISOString().slice(0, 10) } : item.status === 'In progress' && item.priority === 'Urgent' ? { ...asset, status: 'In repair' } : asset) }))
        addActivity('Work order updated', `${item.title} · ${item.status}`, 'service')
      },
      resetData: () => { localStorage.removeItem(STORAGE_KEY); setData(initialOperationData) },
    }
  }, [data, activeSiteId])
  return <OperationsContext.Provider value={api}>{children}</OperationsContext.Provider>
}

export function useOperations() {
  const value = useContext(OperationsContext)
  if (!value) throw new Error('useOperations must be used inside OperationsProvider')
  return value
}
