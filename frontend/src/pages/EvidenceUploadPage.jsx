import { useState, useEffect, useCallback } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { FormField } from '../components/common/FormField';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Alert } from '../components/common/Alert';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../components/common/ToastProvider';
import { FileUploader } from '../components/evidence/FileUploader';
import { EvidencePreviewTable } from '../components/evidence/EvidencePreviewTable';
import { uploadEvidence, validateBatch } from '../services/evidenceService';
import { listPrograms } from '../services/programService';

const STEPS = [
  { key: 'upload', label: 'Upload' },
  { key: 'preview', label: 'Preview' },
  { key: 'validate', label: 'Validate' },
];

const UploadCloudIcon = () => (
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
    <polyline points="16 16 12 12 8 16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    <polyline points="16 16 12 12 8 16" />
  </svg>
);

const ShieldCheckIcon = () => (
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
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const ArrowLeftIcon = () => (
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
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const CheckCircleIcon = () => (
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
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const confidenceVariants = {
  high: 'success',
  medium: 'warning',
  low: 'error',
};

const confidenceLabels = {
  high: 'High Confidence',
  medium: 'Medium Confidence',
  low: 'Low Confidence',
};

function StepIndicator({ currentStep }) {
  return (
    <nav aria-label="Upload progress" className="mb-6">
      <ol className="flex items-center gap-2">
        {STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <li key={step.key} className="flex items-center gap-2">
              <div
                className={`
                  flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium
                  transition-colors duration-200
                  ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-card'
                      : isCompleted
                        ? 'bg-primary-100 text-primary-700'
                        : 'bg-neutral-100 text-neutral-500'
                  }
                `}
                aria-current={isActive ? 'step' : undefined}
              >
                <span
                  className={`
                    flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                    ${
                      isActive
                        ? 'bg-white text-primary-600'
                        : isCompleted
                          ? 'bg-primary-600 text-white'
                          : 'bg-neutral-300 text-neutral-600'
                    }
                  `}
                >
                  {isCompleted ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="w-3 h-3"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>
                {step.label}
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-8 h-0.5 ${
                    isCompleted ? 'bg-primary-400' : 'bg-neutral-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function EvidenceUploadPage() {
  const { addToast } = useToast();

  // Programs
  const [programs, setPrograms] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [programsError, setProgramsError] = useState(null);

  // Form state
  const [selectedProgram, setSelectedProgram] = useState('');
  const [file, setFile] = useState(null);

  // Step flow
  const [step, setStep] = useState(0);

  // Upload
  const [uploadResult, setUploadResult] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // Validation
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState(null);

  // Fetch programs on mount
  useEffect(() => {
    let cancelled = false;
    async function fetchPrograms() {
      try {
        setProgramsLoading(true);
        setProgramsError(null);
        const result = await listPrograms();
        if (!cancelled) {
          setPrograms(Array.isArray(result) ? result : result?.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setProgramsError(
            err?.message || 'Failed to load programs. Please try again.'
          );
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

  const handleFileSelect = useCallback((selectedFile) => {
    setFile(selectedFile);
    setUploadError(null);
  }, []);

  const handleUpload = useCallback(async () => {
    if (!file || !selectedProgram) return;

    try {
      setUploading(true);
      setUploadError(null);
      const result = await uploadEvidence(file, selectedProgram);
      setUploadResult(result);
      setStep(1);
      addToast({
        type: 'success',
        message: 'File uploaded successfully. Review the preview below.',
      });
    } catch (err) {
      setUploadError(
        err?.message || 'Upload failed. Please check your file and try again.'
      );
    } finally {
      setUploading(false);
    }
  }, [file, selectedProgram, addToast]);

  const handleValidate = useCallback(async () => {
    if (!uploadResult?.batchId) return;

    try {
      setValidating(true);
      setValidationError(null);
      const result = await validateBatch(uploadResult.batchId);
      setValidationResult(result);
      setStep(2);
      addToast({
        type: 'success',
        message: 'Batch validation completed successfully.',
      });
    } catch (err) {
      setValidationError(
        err?.message || 'Validation failed. Please try again.'
      );
    } finally {
      setValidating(false);
    }
  }, [uploadResult, addToast]);

  const handleReset = useCallback(() => {
    setStep(0);
    setFile(null);
    setSelectedProgram('');
    setUploadResult(null);
    setUploadError(null);
    setValidationResult(null);
    setValidationError(null);
  }, []);

  const canUpload = file && selectedProgram && !uploading;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Evidence Upload
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Upload evidence files, preview parsed data, and validate batches.
        </p>
      </div>

      <StepIndicator currentStep={step} />

      {/* Step 1: Upload */}
      {step === 0 && (
        <Card>
          <div className="space-y-6 p-6">
            <h2 className="text-lg font-semibold text-neutral-800">
              Select Program &amp; Upload File
            </h2>

            {programsError && (
              <Alert variant="error">{programsError}</Alert>
            )}

            {programsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
                <span className="ml-3 text-sm text-neutral-500">
                  Loading programs…
                </span>
              </div>
            ) : (
              <div className="space-y-5">
                <FormField
                  label="Program"
                  htmlFor="program-select"
                  required
                >
                  <select
                    id="program-select"
                    value={selectedProgram}
                    onChange={(e) => setSelectedProgram(e.target.value)}
                    aria-required="true"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 shadow-sm transition-colors duration-150 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  >
                    <option value="">Select a program…</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.name}
                      </option>
                    ))}
                  </select>
                </FormField>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                    Evidence File <span className="text-error">*</span>
                  </label>
                  <FileUploader onFileSelect={handleFileSelect} />
                </div>
              </div>
            )}

            {uploadError && (
              <Alert variant="error">{uploadError}</Alert>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="primary"
                onClick={handleUpload}
                disabled={!canUpload}
              >
                {uploading ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner />
                    Uploading…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <UploadCloudIcon />
                    Upload &amp; Parse
                  </span>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 2: Preview */}
      {step === 1 && uploadResult && (
        <Card>
          <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-800">
                Preview Parsed Evidence
              </h2>
              <button
                type="button"
                onClick={() => setStep(0)}
                className="flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded"
              >
                <ArrowLeftIcon />
                Back to Upload
              </button>
            </div>

            {uploadResult.rows && uploadResult.rows.length > 0 ? (
              <EvidencePreviewTable
                data={uploadResult.rows}
                skippedDuplicates={uploadResult.skippedDuplicates ?? 0}
                totalRows={uploadResult.totalRows ?? uploadResult.rows.length}
              />
            ) : (
              <EmptyState
                title="No rows parsed"
                description="The uploaded file did not contain any parseable evidence rows. Please check the file format and try again."
              />
            )}

            {validationError && (
              <Alert variant="error">{validationError}</Alert>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button variant="secondary" onClick={() => setStep(0)}>
                <span className="flex items-center gap-2">
                  <ArrowLeftIcon />
                  Back
                </span>
              </Button>
              <Button
                variant="primary"
                onClick={handleValidate}
                disabled={validating || !uploadResult.rows?.length}
              >
                {validating ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner />
                    Validating…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <ShieldCheckIcon />
                    Validate Batch
                  </span>
                )}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Step 3: Validation Results */}
      {step === 2 && validationResult && (
        <Card>
          <div className="space-y-6 p-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-success/10 text-success">
                <CheckCircleIcon />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-neutral-800">
                  Validation Complete
                </h2>
                <p className="text-sm text-neutral-500">
                  Batch{' '}
                  <span className="font-mono text-neutral-700">
                    {uploadResult?.batchId}
                  </span>{' '}
                  has been validated.
                </p>
              </div>
            </div>

            {/* Validation summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-center">
                <p className="text-2xl font-bold text-neutral-800">
                  {validationResult.totalRecords ?? 0}
                </p>
                <p className="text-xs text-neutral-500 mt-1">Total Records</p>
              </div>
              <div className="rounded-lg border border-success/30 bg-success/5 p-4 text-center">
                <p className="text-2xl font-bold text-success">
                  {validationResult.validRecords ?? 0}
                </p>
                <p className="text-xs text-neutral-500 mt-1">Valid</p>
              </div>
              <div className="rounded-lg border border-error/30 bg-error/5 p-4 text-center">
                <p className="text-2xl font-bold text-error">
                  {validationResult.invalidRecords ?? 0}
                </p>
                <p className="text-xs text-neutral-500 mt-1">Invalid</p>
              </div>
            </div>

            {/* Confidence badges */}
            {validationResult.records && validationResult.records.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-neutral-700">
                  Record Confidence
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200">
                        <th
                          scope="col"
                          className="px-3 py-2 text-left font-medium text-neutral-600"
                        >
                          Measure
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-left font-medium text-neutral-600"
                        >
                          Member ID
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-left font-medium text-neutral-600"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-2 text-left font-medium text-neutral-600"
                        >
                          Confidence
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {validationResult.records.map((record, idx) => (
                        <tr
                          key={record.id ?? idx}
                          className="border-b border-neutral-100 hover:bg-neutral-50 transition-colors duration-100"
                        >
                          <td className="px-3 py-2 text-neutral-800">
                            {record.measureCode}
                          </td>
                          <td className="px-3 py-2 text-neutral-800 font-mono text-xs">
                            {record.memberId}
                          </td>
                          <td className="px-3 py-2">
                            <StatusBadge
                              status={
                                record.status === 'valid' ? 'success' : 'error'
                              }
                            >
                              {record.status === 'valid' ? 'Valid' : 'Invalid'}
                            </StatusBadge>
                          </td>
                          <td className="px-3 py-2">
                            <StatusBadge
                              status={
                                confidenceVariants[record.confidence] ??
                                'warning'
                              }
                            >
                              {confidenceLabels[record.confidence] ??
                                record.confidence}
                            </StatusBadge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Validation errors list */}
            {validationResult.errors && validationResult.errors.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-error">
                  Validation Errors
                </h3>
                <ul className="space-y-1">
                  {validationResult.errors.map((error, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-lg bg-error/5 border border-error/20 px-3 py-2 text-sm text-error"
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
                        className="w-4 h-4 flex-shrink-0 mt-0.5"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                      <span>
                        {typeof error === 'string'
                          ? error
                          : error.message ?? JSON.stringify(error)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={handleReset}>
                Upload Another File
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}