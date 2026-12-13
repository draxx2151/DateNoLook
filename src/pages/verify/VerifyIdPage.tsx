import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  FileText,
  IdCard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import { appRoutes } from "../../config/navigation";
import { useCampusVerification } from "../../hooks/useCampusVerification";
import type { UploadedIdMetadata } from "../../types/verification";
import {
  formatFileSize,
  readFileAsPreviewDataUrl,
  validateCollegeIdFile,
} from "../../services/verificationService";
import { Button } from "../../components/ui/Button";
import { VerificationShell } from "../../components/verification/VerificationShell";

type DraftIdFile = Omit<UploadedIdMetadata, "submittedAt">;

export function VerifyIdPage() {
  const navigate = useNavigate();
  const { state, submitCollegeId } = useCampusVerification();

  const [draftFile, setDraftFile] = useState<DraftIdFile | null>(() =>
    state.uploadedId
      ? {
          fileName: state.uploadedId.fileName,
          fileSize: state.uploadedId.fileSize,
          fileType: state.uploadedId.fileType,
          previewDataUrl: state.uploadedId.previewDataUrl,
        }
      : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processSelectedFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const validation = validateCollegeIdFile(file);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid file.");
      return;
    }

    const previewDataUrl = await readFileAsPreviewDataUrl(file);
    setDraftFile({
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || "application/octet-stream",
      previewDataUrl,
    });
  };

  const handleInputChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    await processSelectedFile(file);
    // Reset input value so re-selecting the same filename triggers onChange
    event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    await processSelectedFile(file);
  };

  const handleRemove = () => {
    setDraftFile(null);
    setError(null);
  };

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!draftFile) {
      setError("Please attach a photo or PDF of your student ID first.");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitCollegeId(draftFile);
      navigate(appRoutes.verifyPending);
    } catch {
      setError("Could not submit your ID preview. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPdf =
    draftFile?.fileType === "application/pdf" ||
    draftFile?.fileName.toLowerCase().endsWith(".pdf");

  return (
    <VerificationShell
      backTo={appRoutes.verify}
      backLabel="Back to email entry"
      stepLabel="Alternative Verification"
    >
      <div className="space-y-7">
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-blush-100 text-blush-500">
            <IdCard className="h-5 w-5" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
            Verify with your student ID.
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-ink-500">
            Upload your current{" "}
            <span className="font-medium text-ink-900">
              {campusConfig.collegeName}
            </span>{" "}
            student ID card. This simulated review lets you join even before
            your campus inbox is active.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Hidden native file input */}
          <input
            ref={fileInputRef}
            id="college-id-input"
            type="file"
            accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
            onChange={handleInputChange}
            className="sr-only"
          />

          {!draftFile ? (
            <div
              role="button"
              tabIndex={0}
              onClick={handleTriggerFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleTriggerFilePicker();
                }
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              aria-label="Upload your student ID card by dragging a file or pressing Enter to browse"
              className={`group flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-card)] border-2 border-dashed px-6 py-10 text-center transition-all ${
                isDragging
                  ? "border-lavender-500 bg-lavender-50/90 scale-[1.01]"
                  : error
                  ? "border-blush-400 bg-blush-50/40 hover:border-blush-500"
                  : "border-lavender-200 bg-warm-white/80 hover:border-lavender-400 hover:bg-lavender-50/45"
              }`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender-100 text-lavender-700 transition-transform group-hover:scale-105">
                <UploadCloud className="h-6 w-6" />
              </span>

              <p className="mt-4 text-sm font-semibold text-ink-900">
                Drag and drop your student ID here
              </p>
              <p className="mt-1 text-xs text-ink-500">
                Accepts JPG, JPEG, PNG, or PDF · Maximum 5 MB
              </p>

              <span className="mt-5 inline-flex items-center justify-center rounded-full border border-ink-200 bg-surface/90 px-4 py-2 text-xs font-semibold text-ink-900 shadow-xs transition-colors group-hover:border-lavender-300 group-hover:bg-lavender-50">
                Choose File
              </span>
            </div>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-lavender-200/80 bg-lavender-50/45 p-5 space-y-4">
              {/* Preview Area */}
              {draftFile.previewDataUrl && !isPdf ? (
                <div className="relative overflow-hidden rounded-2xl border border-ink-200/70 bg-surface">
                  <img
                    src={draftFile.previewDataUrl}
                    alt={`Preview of uploaded student ID ${draftFile.fileName}`}
                    className="max-h-56 w-full object-contain bg-warm-cream/50 p-2"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3.5 rounded-2xl border border-ink-200/70 bg-surface p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blush-100 text-blush-500">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                      {isPdf ? "PDF Document" : "Uploaded File"}
                    </p>
                    <p className="truncate text-sm font-medium text-ink-900">
                      {draftFile.fileName}
                    </p>
                  </div>
                </div>
              )}

              {/* File Metadata + Replace / Remove */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">
                    {draftFile.fileName}
                  </p>
                  <p className="text-xs text-ink-500">
                    {formatFileSize(draftFile.fileSize)} · Ready for simulated review
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTriggerFilePicker}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink-200 bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:border-lavender-300 hover:text-lavender-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blush-200 bg-blush-50 px-3.5 py-1.5 text-xs font-medium text-blush-500 transition-colors hover:bg-blush-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Validation Error */}
          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-blush-200 bg-blush-50/90 px-4 py-3 text-xs font-medium text-blush-500"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Submitting for review...</span>
              </>
            ) : (
              <>
                <span>Submit for Simulated Review</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Privacy & Alternative Footer */}
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-ink-100 bg-warm-white/80 p-4 text-xs leading-relaxed text-ink-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lavender-600" />
            <p>
              Files selected here stay in your browser session for this prototype—nothing
              is uploaded to an external server.
            </p>
          </div>

          <div className="text-center">
            <Link
              to={appRoutes.verify}
              className="text-xs font-medium text-ink-500 hover:text-lavender-700 transition-colors"
            >
              Prefer to use your @{campusConfig.emailDomain} email instead?
            </Link>
          </div>
        </div>
      </div>
    </VerificationShell>
  );
}
