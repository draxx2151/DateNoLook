import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { campusConfig } from "../../config/campus";
import type {
  AcademicInfoData,
  MediaAndPromptsData,
  PersonalInfoData,
} from "../../types/onboarding";
import {
  readImageDataUrl,
  validateMediaAndPrompts,
  validateProfilePhotoFile,
  type MediaPromptsErrors,
} from "../../services/onboardingService";
import { Button } from "../ui/Button";

interface PhotoPromptsStepProps {
  personal: PersonalInfoData;
  academic: AcademicInfoData;
  data: MediaAndPromptsData;
  onChange: (patch: Partial<MediaAndPromptsData>) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PhotoPromptsStep({
  personal,
  academic,
  data,
  onChange,
  onPrev,
  onNext,
}: PhotoPromptsStepProps) {
  const [errors, setErrors] = useState<MediaPromptsErrors>({});
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [previewRevealed, setPreviewRevealed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPhotoError(null);
    const err = validateProfilePhotoFile(file);
    if (err) {
      setPhotoError(err);
      return;
    }

    try {
      const dataUrl = await readImageDataUrl(file);
      onChange({
        photoDataUrl: dataUrl,
        photoFileName: file.name,
      });
    } catch {
      setPhotoError("Could not read that image. Please try another file.");
    }
  };

  const handleRemovePhoto = () => {
    onChange({
      photoDataUrl: undefined,
      photoFileName: undefined,
    });
    setPhotoError(null);
  };

  const handlePromptUpdate = (
    index: number,
    patch: { question?: string; answer?: string }
  ) => {
    const nextPrompts = data.prompts.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ prompts: nextPrompts });
    if (errors.prompts) setErrors((p) => ({ ...p, prompts: undefined }));
  };

  const handleAddPrompt = () => {
    if (data.prompts.length >= 3) return;
    const usedQuestions = new Set(data.prompts.map((p) => p.question));
    const unused =
      campusConfig.promptTemplates.find((q) => !usedQuestions.has(q)) ??
      campusConfig.promptTemplates[0];
    onChange({
      prompts: [
        ...data.prompts,
        {
          id: `prompt-${Date.now()}`,
          question: unused,
          answer: "",
        },
      ],
    });
  };

  const handleRemovePrompt = (index: number) => {
    if (data.prompts.length <= 1) return;
    onChange({
      prompts: data.prompts.filter((_, idx) => idx !== index),
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateMediaAndPrompts(data);
    setErrors(validation);
    if (Object.keys(validation).length === 0) {
      onNext();
    }
  };

  const primaryPrompt =
    data.prompts.find((p) => p.answer.trim().length > 0) ?? data.prompts[0];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-ink-900">
          Your story, before the reveal.
        </h1>
        <p className="text-sm sm:text-base text-ink-500">
          Add a portrait that stays softly veiled until mutual consent, plus a
          bio and prompts that spark genuine conversation.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Editor Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Profile Photo Upload */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
              Profile Photo (Veiled Until Mutual Reveal)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              onChange={handlePhotoChange}
              className="sr-only"
            />

            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-lavender-200/80 bg-warm-white/80 p-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-lavender-200 bg-gradient-to-br from-lavender-100 to-blush-100 flex items-center justify-center">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="Your uploaded profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="h-7 w-7 text-lavender-600" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate text-sm font-semibold text-ink-900">
                  {data.photoFileName ?? "No portrait uploaded yet"}
                </p>
                <p className="text-xs text-ink-500">
                  JPG or PNG up to 5 MB. Optional for preview, recommended for mutual reveals.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lavender-300 bg-lavender-50 px-3.5 py-1.5 text-xs font-semibold text-lavender-700 transition-colors hover:bg-lavender-100"
                  >
                    {data.photoDataUrl ? (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Replace Photo</span>
                      </>
                    ) : (
                      <>
                        <Camera className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                      </>
                    )}
                  </button>

                  {data.photoDataUrl && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blush-200 bg-blush-50 px-3.5 py-1.5 text-xs font-semibold text-blush-500 transition-colors hover:bg-blush-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {photoError && (
              <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-blush-500">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{photoError}</span>
              </p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="onb-bio"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink-700"
              >
                Your Bio
              </label>
              <span className="text-xs text-ink-400 tabular-nums">
                {data.bio.trim().length}/260
              </span>
            </div>
            <textarea
              id="onb-bio"
              rows={3}
              maxLength={260}
              value={data.bio}
              onChange={(e) => {
                onChange({ bio: e.target.value });
                if (errors.bio) setErrors((p) => ({ ...p, bio: undefined }));
              }}
              placeholder="What keeps you curious around campus? Favorite spot, late-night habits, or what you're looking for..."
              aria-invalid={Boolean(errors.bio)}
              className={`w-full rounded-2xl border bg-warm-white/80 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-surface focus:outline-none ${
                errors.bio
                  ? "border-blush-500 ring-2 ring-blush-200/70"
                  : "border-ink-200 focus:border-lavender-500 focus:ring-2 focus:ring-lavender-200/70"
              }`}
            />
            {errors.bio && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-blush-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errors.bio}</span>
              </p>
            )}
          </div>

          {/* Personal Prompts */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-700">
                Personal Prompts ({data.prompts.length}/3)
              </p>
              {data.prompts.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddPrompt}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-lavender-700 hover:text-lavender-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Prompt</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {data.prompts.map((prompt, index) => (
                <div
                  key={prompt.id}
                  className="rounded-2xl border border-ink-200/80 bg-warm-white/60 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      aria-label={`Prompt ${index + 1} question`}
                      value={prompt.question}
                      onChange={(e) =>
                        handlePromptUpdate(index, { question: e.target.value })
                      }
                      className="w-full rounded-xl border border-ink-200 bg-surface px-3 py-2 text-xs font-semibold text-lavender-800 focus:border-lavender-500 focus:outline-none"
                    >
                      {campusConfig.promptTemplates.map((template) => (
                        <option key={template} value={template}>
                          {template}
                        </option>
                      ))}
                    </select>

                    {data.prompts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePrompt(index)}
                        aria-label={`Remove prompt ${index + 1}`}
                        className="cursor-pointer rounded-full p-1.5 text-ink-400 hover:bg-blush-50 hover:text-blush-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={2}
                    maxLength={180}
                    value={prompt.answer}
                    onChange={(e) =>
                      handlePromptUpdate(index, { answer: e.target.value })
                    }
                    placeholder="Write an honest answer..."
                    className="w-full rounded-xl border border-ink-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:border-lavender-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            {errors.prompts && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-blush-500">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errors.prompts}</span>
              </p>
            )}
          </div>
        </div>

        {/* Right Live Profile Card Preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-[var(--radius-panel)] border border-lavender-200/80 bg-gradient-to-br from-lavender-50/75 via-surface to-blush-50/65 p-5 shadow-[var(--shadow-soft)] space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-ink-100 pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                Live Card Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewRevealed((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-lavender-200 bg-surface px-3 py-1 text-[11px] font-semibold text-lavender-700 hover:bg-lavender-50"
              >
                {previewRevealed ? (
                  <>
                    <Eye className="h-3 w-3 text-blush-500" />
                    <span>Revealed View</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3 w-3" />
                    <span>Veiled View</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-lavender-200 bg-gradient-to-br from-lavender-200 to-blush-200">
                {data.photoDataUrl ? (
                  <img
                    src={data.photoDataUrl}
                    alt="Profile preview avatar"
                    className={`h-full w-full object-cover transition-all duration-300 ${
                      previewRevealed ? "blur-0 scale-100" : "blur-md scale-110"
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Sparkles className="h-5 w-5 text-lavender-700" />
                  </div>
                )}
                {!previewRevealed && data.photoDataUrl && (
                  <span className="absolute inset-0 flex items-center justify-center bg-white/25 backdrop-blur-[2px]">
                    <Sparkles className="h-4 w-4 text-lavender-700" />
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <p className="font-serif text-2xl font-semibold text-ink-900 truncate">
                  {personal.fullName.trim() || "Your Name"}
                </p>
                <p className="text-xs text-ink-500 truncate">
                  {academic.department || "Department"} ·{" "}
                  {academic.graduationYear || "Batch"}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink-700">
              {data.bio.trim() ||
                "Your bio will appear here so peers connect with your mind first."}
            </p>

            {primaryPrompt && (
              <div className="rounded-2xl border border-lavender-100 bg-surface/90 p-3.5 space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-lavender-700">
                  {primaryPrompt.question}
                </p>
                <p className="text-xs leading-relaxed text-ink-800">
                  “{primaryPrompt.answer.trim() || "Your prompt answer appears here."}”
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-ink-100">
        <Button type="button" variant="secondary" size="md" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </Button>

        <Button type="submit" variant="primary" size="lg">
          <span>Continue</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
