import type { Activity, Asset, InventoryItem, OperationData, Site, WorkOrder } from '../types'

// Fictional seed records for the standalone portfolio product. They are editable in-app.
export const sites: Site[] = [
  { id: 'palai', name: 'Palayamkottai Restaurant', address: 'North High Ground Road · Tirunelveli', kind: 'Restaurant' },
  { id: 'ktc', name: 'KTC Nagar Restaurant', address: 'Tuticorin Highway · Tirunelveli', kind: 'Restaurant' },
  { id: 'anbu', name: 'Anbu Nagar Office', address: 'Perumalpuram · Tirunelveli', kind: 'Office' },
  { id: 'catering', name: 'Catering Unit', address: 'Melagaram · Tenkasi', kind: 'Catering' },
]

const equipment = [
  ['Commercial dosa griddle', 'Kitchen', 'Hot line', 68500, 'flame'], ['Three-door refrigerator', 'Kitchen', 'Cold prep', 124000, 'snowflake'],
  ['Wet grinder · 10L', 'Kitchen', 'Prep station', 42600, 'settings'], ['Split AC · 2T', 'Facilities', 'Dining hall', 58900, 'wind'],
  ['POS terminal', 'Technology', 'Billing counter', 34750, 'monitor'], ['Stainless service trolley', 'Dining', 'Service area', 18200, 'utensils'],
  ['Water purifier · 80L', 'Facilities', 'Back of house', 31400, 'droplets'], ['Exhaust hood', 'Kitchen', 'Hot line', 77400, 'fan'],
  ['Rice boiler · 20L', 'Kitchen', 'Hot line', 28600, 'flame'], ['Chest freezer · 500L', 'Kitchen', 'Cold storage', 49200, 'snowflake'],
  ['Dishwasher', 'Kitchen', 'Wash area', 91000, 'settings'], ['Dining split AC · 1.5T', 'Facilities', 'Dining hall', 43800, 'wind'],
  ['CCTV recorder', 'Technology', 'Security desk', 22800, 'monitor'], ['Steel prep table', 'Kitchen', 'Prep station', 16500, 'utensils'],
  ['RO plant · 250L', 'Facilities', 'Back of house', 56700, 'droplets'], ['Fresh air blower', 'Facilities', 'Kitchen', 26800, 'fan'],
]
const conditionCycle: Asset['condition'][] = ['Good', 'Good', 'Excellent', 'Fair', 'Good', 'Good', 'Fair', 'Excellent']
const dueDates = ['2027-02-18', '2026-12-02', '2027-01-10', '2026-12-04', '2027-05-14', '2027-02-21', '2026-12-06', '2027-02-01']
export const assets: Asset[] = Array.from({ length: 48 }, (_, index) => {
  const base = equipment[index % equipment.length]
  const site = sites[Math.floor(index / 12)]
  const cycle = index % equipment.length
  const state: Asset['status'] = index === 3 ? 'In repair' : cycle === 1 || cycle === 6 ? 'Due soon' : 'Operational'
  return { id: `AST-${String(index + 1).padStart(4, '0')}`, name: `${base[0]}${index >= equipment.length ? ` · ${Math.floor(index / equipment.length) + 1}` : ''}`, category: base[1] as Asset['category'], location: `${site.name.split(' ')[0]} · ${base[2]}`, siteId: site.id, value: Number(base[3]) + (Math.floor(index / equipment.length) * 1250), status: state, lastService: '2026-10-18', nextService: state === 'In repair' ? '' : dueDates[cycle], icon: String(base[4]), serialNumber: `MH-${site.id.toUpperCase()}-${String(1000 + index)}`, purchaseDate: `202${3 + (index % 3)}-0${(index % 8) + 1}-15`, vendor: ['Nellai Equipments', 'South Star Services', 'Universal Kitchen Systems'][index % 3], condition: conditionCycle[index % conditionCycle.length] }
})

const stockBase = [
  ['Idli rice', 'Grains & staples', 'kg', 42, 25, 68], ['Toor dal', 'Grains & staples', 'kg', 8, 15, 145], ['Sunflower oil', 'Cooking essentials', 'L', 16, 12, 132], ['Sambar powder', 'Spices', 'kg', 3, 8, 280], ['Urad dal', 'Grains & staples', 'kg', 22, 12, 118], ['Raw rice', 'Grains & staples', 'kg', 75, 30, 62], ['Cooking gas cylinder', 'Utilities', 'cyl', 6, 4, 1850], ['Dish wash liquid', 'Cleaning', 'L', 9, 8, 95], ['Paper napkins', 'Service supplies', 'pack', 18, 10, 42], ['Coffee powder', 'Beverages', 'kg', 7, 5, 420], ['Ghee', 'Cooking essentials', 'L', 5, 6, 590], ['Mustard seeds', 'Spices', 'kg', 4, 3, 155],
]
export const inventory: InventoryItem[] = sites.flatMap((site, siteIndex) => stockBase.map((row, index) => ({ id: `STK-${site.id.toUpperCase()}-${String(index + 1).padStart(3, '0')}`, name: String(row[0]), category: String(row[1]), unit: String(row[2]), quantity: Number(row[3]) + ((siteIndex + index) % 4) * 2, reorderLevel: Number(row[4]), unitCost: Number(row[5]), siteId: site.id, vendor: ['Nellai Wholesale Mart', 'Tamil Foods Supply', 'Green Basket Traders'][index % 3] })))

export const workOrders: WorkOrder[] = assets.filter((asset, index) => asset.status !== 'Operational' || index % 11 === 0).map((asset, index) => ({ id: `WO-${String(2048 - index).padStart(4, '0')}`, assetId: asset.id, title: `${asset.status === 'In repair' ? 'Repair' : 'Preventive service'} · ${asset.name}`, description: `${asset.status} work order for ${asset.name}`, priority: asset.status === 'In repair' ? 'High' : index % 2 ? 'Medium' : 'Low', assignedTo: ['Facilities team', 'Vendor service', 'Kitchen maintenance'][index % 3], dueDate: asset.nextService || '2026-12-01', status: asset.status === 'In repair' ? 'In progress' : 'Scheduled', cost: 2500 + (index % 5) * 850 }))

export const activities: (Activity & { id: string; createdAt: string })[] = [
  { id: 'ACT-001', title: 'Refrigerator service due', detail: 'Cold prep · AST-0002', time: 'Today', kind: 'alert', createdAt: '2026-12-01T09:00:00' },
  { id: 'ACT-002', title: 'AC repair updated', detail: 'Dining hall · WO-2048', time: '2h ago', kind: 'service', createdAt: '2026-12-01T08:00:00' },
  { id: 'ACT-003', title: 'Sambar powder restocked', detail: 'Dry store · 12 kg added', time: 'Yesterday', kind: 'stock', createdAt: '2026-11-30T14:00:00' },
  { id: 'ACT-004', title: 'New POS terminal registered', detail: 'Billing counter · AST-0005', time: 'Yesterday', kind: 'asset', createdAt: '2026-11-30T10:00:00' },
]

export const stockItems = inventory.slice(0, 12).map(item => ({ name: item.name, category: item.category, quantity: `${item.quantity} ${item.unit}`, level: Math.min(100, Math.round(item.quantity / item.reorderLevel * 45)), state: item.quantity <= item.reorderLevel ? 'Low stock' : 'Healthy' }))
export const spendBars = [38, 54, 43, 68, 48, 76, 58, 44, 83, 61, 74, 52]
export const initialOperationData: OperationData = { sites, assets, inventory, workOrders, activity: activities }
