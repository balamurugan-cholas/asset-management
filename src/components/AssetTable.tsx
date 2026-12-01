import { ArrowLeft, ArrowRight, ArrowUpRight, MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useOperations } from '../store/OperationsContext'
import type { Asset } from '../types'

export default function AssetTable({ onSelect }: { onSelect: (asset: Asset) => void }) {
  const { assets, activeSiteId } = useOperations()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All assets')
  const [page, setPage] = useState(0)
  useEffect(() => setPage(0), [query, filter, activeSiteId])
  const visibleAssets = assets.filter(asset => asset.siteId === activeSiteId)
  const filtered = useMemo(() => visibleAssets.filter(asset => `${asset.name} ${asset.id} ${asset.location} ${asset.category}`.toLowerCase().includes(query.toLowerCase()) && (filter === 'All assets' || asset.status === filter)), [assets, activeSiteId, query, filter])
  const pageCount = Math.max(1, Math.ceil(filtered.length / 10))
  const pageRows = filtered.slice(page * 10, page * 10 + 10)
  return <section className="panel assets-panel"><div className="panel-head"><div><h2>Asset register <span className="count">{visibleAssets.length}</span></h2></div><button className="text-action" onClick={() => setFilter(filter === 'All assets' ? 'Due soon' : 'All assets')}>{filter === 'All assets' ? 'Due soon' : 'All assets'} <ArrowUpRight size={15} /></button></div>
    <div className="table-tools"><label className="searchbox"><Search size={15} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search assets..." /></label><button className="filter-btn" onClick={() => setFilter(filter === 'All assets' ? 'Operational' : 'All assets')}><SlidersHorizontal size={14} />{filter}<span>⌄</span></button></div>
    <div className="table-scroll"><table><thead><tr><th>ASSET</th><th>CATEGORY</th><th>LOCATION</th><th>BOOK VALUE</th><th>STATUS</th><th>NEXT SERVICE</th><th></th></tr></thead><tbody>{pageRows.map(asset => <tr key={asset.id} onClick={() => onSelect(asset)}><td><div className="asset-name"><div className={`asset-glyph glyph-${asset.category.toLowerCase()}`}>{asset.icon === 'flame' ? '♨' : asset.icon === 'snowflake' ? '❄' : asset.icon === 'monitor' ? '▣' : asset.icon === 'droplets' ? '◉' : '◈'}</div><div><strong>{asset.name}</strong><small>{asset.id}</small></div></div></td><td>{asset.category}</td><td>{asset.location}</td><td className="money">₹{asset.value.toLocaleString('en-IN')}</td><td><span className={`status status-${asset.status.toLowerCase().replace(' ', '-')}`}><i />{asset.status}</span></td><td className="service-date">{asset.nextService || '—'}</td><td><button className="more-btn" aria-label={`Open ${asset.name}`}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state">No assets match that search.</div>}</div>
    {filtered.length > 10 && <div className="table-pagination"><span>{page * 10 + 1}–{Math.min(page * 10 + 10, filtered.length)} of {filtered.length}</span><button disabled={page === 0} onClick={() => setPage(value => Math.max(0, value - 1))} aria-label="Previous page"><ArrowLeft size={15} /></button><button disabled={page + 1 >= pageCount} onClick={() => setPage(value => Math.min(pageCount - 1, value + 1))} aria-label="Next page"><ArrowRight size={15} /></button></div>}
  </section>
}
