import { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/common/Card';
import { DataTable } from '../components/common/DataTable';
import { Alert } from '../components/common/Alert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { getAuditLogs } from '../services/auditService';

/** SVG clipboard-list icon – stroke-based 24×24 */
function AuditIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-6 h-6"
    >
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <line x1="8" y1="10" x2="16" y2="10" />
      <line x1="8" y1="14" x2="16" y2="14" />
      <line x1="8" y1="18" x2="12" y2="18" />
    </svg>
  );
}

/** SVG search icon – stroke-based 24×24 */
function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

const PAGE_SIZE_OPTIONS = [10, 25, 50];

/**
 * Format an ISO timestamp into a human-readable string.
 * @param {string} iso
 * @returns {string}
 */
function formatTimestamp(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

/** Column definitions for the DataTable */
const COLUMNS = [
  {
    key: 'timestamp',
    header: 'Timestamp',
    sortable: true,
    render: (row) => (
      <span className="whitespace-nowrap text-sm text-neutral-700">
        {formatTimestamp(row.timestamp)}
      </span>
    ),
  },
  {
    key: 'userId',
    header: 'User ID',
    sortable: true,
    render: (row) => (
      <span className="font-mono text-sm text-neutral-800">{row.userId}</span>
    ),
  },
  {
    key: 'action',
    header: 'Action',
    sortable: true,
    render: (row) => {
      const actionStyles = {
        CREATE: 'bg-success-light text-success',
        UPDATE: 'bg-info-light text-info',
        DELETE: 'bg-error-light text-error',
      };
      const style =
        actionStyles[row.action?.toUpperCase()] ||
        'bg-neutral-100 text-neutral-700';
      return (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}
          role="status"
        >
          {row.action}
        </span>
      );
    },
  },
  {
    key: 'entity',
    header: 'Entity',
    sortable: true,
    render: (row) => (
      <span className="text-sm text-neutral-800">{row.entity}</span>
    ),
  },
  {
    key: 'entityId',
    header: 'Entity ID',
    sortable: false,
    render: (row) => (
      <span className="font-mono text-sm text-neutral-600">
        {row.entityId}
      </span>
    ),
  },
];

export default function AuditLogPage() {
  /* ── Data state ── */
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ── Pagination state ── */
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  /* ── Search state ── */
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  /* ── Debounce search input ── */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset to first page on new search
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  /* ── Fetch logs ── */
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const offset = (page - 1) * pageSize;
      const result = await getAuditLogs({
        limit: pageSize,
        offset,
        search: debouncedSearch || undefined,
      });
      setLogs(Array.isArray(result?.data) ? result.data : []);
      setTotal(typeof result?.total === 'number' ? result.total : 0);
    } catch (err) {
      setError(err?.message || 'Failed to load audit logs.');
      setLogs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  /* ── Derived values ── */
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, total);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <span className="text-primary-600">
          <AuditIcon />
        </span>
        <h1 className="text-2xl font-semibold text-neutral-900">Audit Log</h1>
      </div>

      <Card>
        {/* Toolbar: search + page-size selector */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search */}
          <div className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-neutral-400">
              <SearchIcon />
            </span>
            <input
              id="audit-search"
              type="search"
              placeholder="Search logs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search audit logs"
              className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-9 pr-3 text-sm text-neutral-900 shadow-sm transition placeholder:text-neutral-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          {/* Page size selector */}
          <div className="flex items-center gap-2 text-sm text-neutral-600">
            <label htmlFor="audit-page-size">Rows per page:</label>
            <select
              id="audit-page-size"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-sm shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <Alert variant="error" className="mb-4">
            <div className="flex items-center justify-between">
              <span>{error}</span>
              <button
                type="button"
                onClick={fetchLogs}
                className="ml-3 text-sm font-medium underline transition hover:text-error/80 focus:outline-none focus:ring-2 focus:ring-error/30 rounded"
              >
                Retry
              </button>
            </div>
          </Alert>
        )}

        {/* Loading state */}
        {loading && !error && (
          <div className="flex items-center justify-center py-16" aria-live="polite">
            <LoadingSpinner />
            <span className="ml-3 text-sm text-neutral-500">
              Loading audit logs…
            </span>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && logs.length === 0 && (
          <EmptyState
            title={
              debouncedSearch
                ? 'No matching logs'
                : 'No audit logs yet'
            }
            description={
              debouncedSearch
                ? `No logs match "${debouncedSearch}". Try a different search term.`
                : 'Audit events will appear here once actions are performed in the system.'
            }
          />
        )}

        {/* Data table */}
        {!loading && !error && logs.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <DataTable columns={COLUMNS} data={logs} />
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-neutral-200 pt-4 sm:flex-row">
              <p className="text-sm text-neutral-600" aria-live="polite">
                Showing{' '}
                <span className="font-medium text-neutral-900">
                  {startItem}–{endItem}
                </span>{' '}
                of{' '}
                <span className="font-medium text-neutral-900">{total}</span>
              </p>

              <nav aria-label="Audit log pagination" className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  aria-label="Previous page"
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="w-4 h-4"
                  >
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                </button>

                <span className="px-3 py-1.5 text-sm text-neutral-700">
                  Page{' '}
                  <span className="font-medium text-neutral-900">{page}</span>{' '}
                  of{' '}
                  <span className="font-medium text-neutral-900">
                    {totalPages}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  aria-label="Next page"
                  className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="w-4 h-4"
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              </nav>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}