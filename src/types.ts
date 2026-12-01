export type AssetStatus = 'Operational' | 'Due soon' | 'In repair'
export type AssetCategory = 'Kitchen' | 'Dining' | 'Facilities' | 'Technology'

export interface Asset {
  id: string
  name: string
  category: AssetCategory
  location: string
  value: number
  status: AssetStatus
  lastService: string
  nextService: string
  icon: string
  siteId: string
  serialNumber: string
  purchaseDate: string
  vendor: string
  condition: 'Excellent' | 'Good' | 'Fair' | 'Poor'
}

export interface Activity {
  title: string
  detail: string
  time: string
  kind: 'service' | 'stock' | 'asset' | 'alert'
}

export interface Site { id: string; name: string; address: string; kind: string }
export interface InventoryItem { id: string; name: string; category: string; quantity: number; unit: string; reorderLevel: number; unitCost: number; siteId: string; vendor: string }
export interface WorkOrder { id: string; assetId: string; title: string; description: string; priority: 'Low' | 'Medium' | 'High' | 'Urgent'; assignedTo: string; dueDate: string; status: 'Open' | 'Scheduled' | 'In progress' | 'Completed'; cost: number }
export interface OperationData { sites: Site[]; assets: Asset[]; inventory: InventoryItem[]; workOrders: WorkOrder[]; activity: (Activity & { id: string; createdAt: string })[] }
