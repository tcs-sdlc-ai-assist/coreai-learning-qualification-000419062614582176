import { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { Alert } from '../components/common/Alert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useToast } from '../components/common/ToastProvider';
import { downloadExport } from '../services/exportService';
import { listPrograms } from '../services/programService';

/** SVG download icon – stroke-based 24×24 */
function DownloadIcon() {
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
      className="w-5 h-5"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

/** SVG file-export icon – stroke-based 24×24 */
function ExportIcon() {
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
];

export default function ExportPage() {
  const { addToast } = useToast();

  /* ── Programs state ── */
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [programsError, setProgramsError] = useState(null);

  /* ── Form state ── */
  const [programId, setProgramId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState('csv');

  /* ── Export state ── */
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(null);

  /* ── Fetch programs on mount ── */
  useEffect(() => {
    let cancelled = false;

    async function fetchPrograms() {
      setProgramsLoading(true);
      setProgramsError(null);
      try {
        const data = await listPrograms();
        if (!cancelled) {
          setPrograms(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setProgramsError(err?.message || 'Failed to load programs.');
        }
      } finally {
        if (!cancelled) {
          setProgramsLoading(false);
        }
      }
    }

    fetchPrograms();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ── Validation ── */
  const isValid = startDate && endDate && format;

  /* ── Handle export ── */
  const handleExport = useCallback(
    async (e) => {
      e.preventDefault();
      if (!isValid) return;

      setExporting(true);
      setExportError(null);

      try {
        await downloadExport({
          programId: programId || undefined,
          startDate,
          endDate,
          format,
        });
        addToast({
          type: 'success',
          message: 'Export downloaded successfully.',
        });
      } catch (err) {
        const msg = err?.message || 'Export failed. Please try again.';
        setExportError(msg);
        addToast({ type: 'error', message: msg });
      } finally {
        setExporting(false);
      }
    },
    [programId, startDate, endDate, format, isValid, addToast],
  );

  /* ── Reset form ── */
  const handleReset = useCallback(() => {
    setProgramId('');
    setStartDate('');
    setEndDate('');
    setFormat('csv');
    setExportError(null);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <span className="text-primary-600">
          <ExportIcon />
        </span>
        <h1 className="text-2xl font-semibold text-neutral-900">
          Export Center
        </h1>
      </div>

      <Card>
        <form onSubmit={handleExport} className="space-y-6">
          {/* Error alert */}
          {exportError && (
            <Alert variant="error" onDismiss={() => setExportError(null)}>
              {exportError}
            </Alert>
          )}

          {/* Programs loading error */}
          {programsError && (
            <Alert variant="warning">
              {programsError}
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Program select */}
            <FormField label="Program" htmlFor="export-program">
              {programsLoading ? (
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <LoadingSpinner size="sm" />
                  <span>Loading programs…</span>
                </div>
              ) : (
                <select
                  id="export-program"
                  value={programId}
                  onChange={(e) => setProgramId(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="">All Programs</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            {/* Format select */}
            <FormField label="Format" htmlFor="export-format" required>
              <select
                id="export-format"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                aria-required="true"
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              >
                {FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </FormField>

            {/* Start date */}
            <FormField label="Start Date" htmlFor="export-start-date" required>
              <input
                id="export-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-required="true"
                max={endDate || undefined}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </FormField>

            {/* End date */}
            <FormField label="End Date" htmlFor="export-end-date" required>
              <input
                id="export-end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-required="true"
                min={startDate || undefined}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </FormField>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={exporting}
            >
              Reset
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!isValid || exporting}
            >
              {exporting ? (
                <span className="flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  Exporting…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <DownloadIcon />
                  Download Export
                </span>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}