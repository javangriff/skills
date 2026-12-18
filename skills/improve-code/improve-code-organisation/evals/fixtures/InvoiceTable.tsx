import { useEffect, useMemo, useState } from 'react'
import { fetchInvoices, type Invoice } from './invoicesApi'

const PAGE_SIZE = 20

export function InvoiceTable({ customerId }: { customerId: string }) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [sortKey, setSortKey] = useState<'issuedAt' | 'amountCents'>('issuedAt')
  const [page, setPage] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [sortDescending, setSortDescending] = useState(true)
  const [error, setError] = useState<string>()

  const sorted = useMemo(() => {
    const copy = [...invoices]
    copy.sort((a, b) => (a[sortKey] < b[sortKey] ? -1 : a[sortKey] > b[sortKey] ? 1 : 0))
    return sortDescending ? copy.reverse() : copy
  }, [invoices, sortKey, sortDescending])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(undefined)
    fetchInvoices(customerId)
      .then((result) => {
        if (!cancelled) setInvoices(result)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load invoices')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [customerId])

  function toggleSort(key: 'issuedAt' | 'amountCents') {
    if (key === sortKey) setSortDescending(!sortDescending)
    else {
      setSortKey(key)
      setSortDescending(true)
    }
    setPage(0)
  }

  const visible = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  function nextPage() {
    setPage((p) => Math.min(p + 1, pageCount - 1))
  }

  function previousPage() {
    setPage((p) => Math.max(p - 1, 0))
  }

  if (error) return <p role="alert">{error}</p>
  if (isLoading) return <p>Loading…</p>

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th onClick={() => toggleSort('issuedAt')}>Issued</th>
            <th onClick={() => toggleSort('amountCents')}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((invoice) => (
            <tr key={invoice.id}>
              <td>{invoice.issuedAt}</td>
              <td>{(invoice.amountCents / 100).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={previousPage} disabled={page === 0}>Previous</button>
      <span>
        {page + 1} / {pageCount}
      </span>
      <button onClick={nextPage} disabled={page >= pageCount - 1}>Next</button>
    </div>
  )
}
