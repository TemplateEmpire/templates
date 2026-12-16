"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Barcode,
  Camera,
  Check,
  ChevronRight,
  PenLine,
  Package,
  XCircle,
  MapPin,
  Eraser,
  Trash2,
} from "lucide-react";
import type { Shipment } from "@/lib/mock-data";
import { useConnectionStatus } from "@/hooks/use-connection-status";
import { ConnectionPill } from "@/components/ui/connection-pill";

/*
 * POD (Proof of Delivery) capture.
 *
 * Driver-facing, zero-typing workflow optimised for one-handed operation with
 * gloves on. Five steps:
 * 1. Scan package barcode
 * 2. Capture photo(s) of the drop
 * 3. Collect signature (if required)
 * 4. OR select an exception reason code
 * 5. Confirm and submit
 *
 * No camera/barcode hardware wired up — the kit demonstrates the flow structure.
 * Developers integrating with a scanner SDK (ZXing/ScanditSDK) replace the
 * Simulate buttons with real events.
 */

type StepId = "scan" | "photo" | "capture" | "review";
type PathId = "delivered" | "exception";

const EXCEPTION_CODES = [
  { id: "not-home", label: "Customer not home" },
  { id: "refused", label: "Package refused" },
  { id: "damaged", label: "Damaged in transit" },
  { id: "wrong-address", label: "Incorrect address" },
  { id: "access-blocked", label: "Access blocked / unsafe" },
  { id: "other", label: "Other: enter note" },
] as const;

type ExceptionCodeId = (typeof EXCEPTION_CODES)[number]["id"];

interface PodCaptureProps {
  shipment: Shipment;
}

export function PodCapture({ shipment }: PodCaptureProps) {
  const [step, setStep] = useState<StepId>("scan");
  const [path, setPath] = useState<PathId>("delivered");
  const [scanned, setScanned] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [exceptionCode, setExceptionCode] = useState<ExceptionCodeId | null>(
    null,
  );
  const [exceptionNote, setExceptionNote] = useState("");
  const [signature, setSignature] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const stepOrder: StepId[] = ["scan", "photo", "capture", "review"];
  const stepIndex = stepOrder.indexOf(step);

  const canAdvance = useMemo(() => {
    if (step === "scan") return scanned;
    if (step === "photo") return photos.length > 0;
    if (step === "capture")
      return path === "delivered" ? signature !== null : exceptionCode !== null;
    return true;
  }, [step, scanned, photos.length, path, signature, exceptionCode]);

  const goNext = () => {
    const i = stepOrder.indexOf(step);
    if (i < stepOrder.length - 1) setStep(stepOrder[i + 1]);
  };
  const goBack = () => {
    const i = stepOrder.indexOf(step);
    if (i > 0) setStep(stepOrder[i - 1]);
  };

  const submit = () => setSubmitted(true);

  if (submitted) {
    return <SuccessView shipment={shipment} path={path} />;
  }

  return (
    <div className="min-h-dvh bg-[var(--bg-deep)] pb-32">
      {/* Fixed header with back + progress */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <Link
            href="/driver-portal/my-routes/"
            className="flex size-12 items-center justify-center rounded-full border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[48px] min-w-[48px]"
            aria-label="Back to my routes"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xs text-[var(--text-tertiary)]">
              Proof of delivery
            </h1>
            <p className="truncate font-mono text-sm text-[var(--text-primary)]">
              {shipment.trackingId}
            </p>
          </div>
          <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-1 font-mono text-xs text-[var(--text-secondary)]">
            {stepIndex + 1}/{stepOrder.length}
          </span>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-[var(--bg-surface)]">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-300"
            style={{
              width: `${((stepIndex + 1) / stepOrder.length) * 100}%`,
            }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Shipment context banner */}
        <div className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-start gap-3">
            <Package
              className="mt-0.5 size-5 shrink-0 text-[var(--accent-text)]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[var(--text-primary)]">
                {shipment.description}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-[var(--text-tertiary)]">
                <MapPin className="size-3" aria-hidden="true" />
                {shipment.destinationCity}
              </p>
            </div>
          </div>
        </div>

        {step === "scan" ? (
          <ScanStep scanned={scanned} onScan={() => setScanned(true)} />
        ) : step === "photo" ? (
          <PhotoStep photos={photos} setPhotos={setPhotos} />
        ) : step === "capture" ? (
          <CaptureStep
            path={path}
            setPath={setPath}
            signature={signature}
            setSignature={setSignature}
            exceptionCode={exceptionCode}
            setExceptionCode={setExceptionCode}
            exceptionNote={exceptionNote}
            setExceptionNote={setExceptionNote}
          />
        ) : (
          <ReviewStep
            shipment={shipment}
            path={path}
            photos={photos}
            signature={signature}
            exceptionCode={exceptionCode}
            exceptionNote={exceptionNote}
          />
        )}
      </main>

      {/* Fixed footer actions — 56px tap targets per research §10 */}
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-default)] text-[var(--text-secondary)] min-h-[56px]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </button>
          ) : null}
          {step !== "review" ? (
            <button
              type="button"
              onClick={goNext}
              disabled={!canAdvance}
              className="flex h-14 flex-[2] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] font-semibold text-[var(--accent-foreground)] transition-colors disabled:opacity-40 min-h-[56px]"
            >
              Continue
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              className="flex h-14 flex-[2] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] font-semibold text-[var(--accent-foreground)] min-h-[56px]"
            >
              <Check className="size-4" aria-hidden="true" />
              {path === "delivered" ? "Submit delivery" : "Log exception"}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 1 — Scan barcode
// ──────────────────────────────────────────────────────────────────────────────

function ScanStep({ scanned, onScan }: { scanned: boolean; onScan: () => void }) {
  return (
    <section aria-labelledby="scan-heading" className="space-y-5">
      <div>
        <h2
          id="scan-heading"
          className="font-bold text-[var(--text-primary)]"
          style={{ fontSize: "var(--fs-2xl)" }}
        >
          Scan package barcode
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Point your camera at the barcode or type the ID if the label is
          damaged.
        </p>
      </div>

      <div
        className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
          scanned
            ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
            : "border-[var(--border-default)] bg-[var(--bg-surface)]"
        }`}
        style={{ aspectRatio: "4 / 3" }}
      >
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          {scanned ? (
            <>
              <span className="flex size-14 items-center justify-center rounded-full bg-[var(--accent)]">
                <Check
                  className="size-7 text-[var(--accent-foreground)]"
                  aria-hidden="true"
                />
              </span>
              <p className="font-semibold text-[var(--text-primary)]">
                Barcode matched
              </p>
              <p className="font-mono text-xs text-[var(--text-tertiary)]">
                DSP-2024-0601
              </p>
            </>
          ) : (
            <>
              <Barcode
                className="size-14 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
              <p className="font-medium text-[var(--text-primary)]">
                Camera preview
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Aim at the barcode on the label
              </p>
            </>
          )}
        </div>
      </div>

      {!scanned ? (
        <button
          type="button"
          onClick={onScan}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] ring-1 ring-[var(--border-default)] min-h-[56px]"
        >
          <Barcode className="size-5" aria-hidden="true" />
          Simulate scan
        </button>
      ) : null}

      <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
        <summary className="cursor-pointer font-medium text-[var(--text-secondary)]">
          Barcode damaged? Enter manually
        </summary>
        <label className="mt-3 block">
          <span className="sr-only">Tracking ID</span>
          <input
            type="text"
            inputMode="text"
            placeholder="DSP-YYYY-XXXX"
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] min-h-[48px]"
          />
        </label>
      </details>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 2 — Photos
// ──────────────────────────────────────────────────────────────────────────────

function PhotoStep({
  photos,
  setPhotos,
}: {
  photos: string[];
  setPhotos: (v: string[]) => void;
}) {
  const addPhoto = () =>
    setPhotos([
      ...photos,
      `photo-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
    ]);
  const removePhoto = (i: number) =>
    setPhotos(photos.filter((_, idx) => idx !== i));

  return (
    <section aria-labelledby="photo-heading" className="space-y-5">
      <div>
        <h2
          id="photo-heading"
          className="font-bold text-[var(--text-primary)]"
          style={{ fontSize: "var(--fs-2xl)" }}
        >
          Capture delivery photo
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          At least one photo is required. Include house number, package, and
          drop location.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {photos.map((id, i) => (
          <div
            key={id}
            className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, var(--accent-subtle), var(--bg-elevated))`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <Camera
                className="size-10 text-[var(--accent-text)]"
                aria-hidden="true"
              />
            </div>
            <span className="absolute bottom-2 left-2 rounded bg-[var(--bg-deep)]/80 px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
              #{i + 1}
            </span>
            <button
              type="button"
              onClick={() => removePhoto(i)}
              className="absolute right-2 top-2 flex size-12 items-center justify-center rounded-full bg-[var(--bg-deep)]/80 text-[var(--text-secondary)] min-h-[48px] min-w-[48px] hover:text-[var(--status-failed-text)]"
              aria-label={`Remove photo ${i + 1}`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
        {photos.length < 4 ? (
          <button
            type="button"
            onClick={addPhoto}
            className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] min-h-[120px]"
          >
            <Camera className="size-8" aria-hidden="true" />
            <span className="text-sm font-medium">
              {photos.length === 0 ? "Add photo" : "Add another"}
            </span>
          </button>
        ) : null}
      </div>
      <p className="text-xs text-[var(--text-tertiary)]">
        {photos.length}/4 photos · Minimum 1 required
      </p>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 3 — Capture (signature or exception)
// ──────────────────────────────────────────────────────────────────────────────

function CaptureStep({
  path,
  setPath,
  signature,
  setSignature,
  exceptionCode,
  setExceptionCode,
  exceptionNote,
  setExceptionNote,
}: {
  path: PathId;
  setPath: (v: PathId) => void;
  signature: string | null;
  setSignature: (v: string | null) => void;
  exceptionCode: ExceptionCodeId | null;
  setExceptionCode: (v: ExceptionCodeId) => void;
  exceptionNote: string;
  setExceptionNote: (v: string) => void;
}) {
  return (
    <section className="space-y-5">
      {/* Path toggle — aria-pressed group rather than partial tabs pattern
          (no tabpanel sits below). SC 4.1.2 Name, Role, Value. */}
      <div
        role="group"
        aria-label="Delivery outcome"
        className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-surface)] p-1"
      >
        {(
          [
            { id: "delivered", label: "Delivered", icon: Check },
            { id: "exception", label: "Exception", icon: XCircle },
          ] as const
        ).map((p) => {
          const Icon = p.icon;
          const active = path === p.id;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => setPath(p.id)}
              className={`flex h-12 items-center justify-center gap-2 rounded-lg font-medium transition-colors min-h-[48px] ${
                active
                  ? p.id === "delivered"
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {p.label}
            </button>
          );
        })}
      </div>

      {path === "delivered" ? (
        <SignatureCapture signature={signature} setSignature={setSignature} />
      ) : (
        <ExceptionReason
          exceptionCode={exceptionCode}
          setExceptionCode={setExceptionCode}
          exceptionNote={exceptionNote}
          setExceptionNote={setExceptionNote}
        />
      )}
    </section>
  );
}

// Signature canvas — real pointer capture, strokes drawn to data URL.
function SignatureCapture({
  signature,
  setSignature,
}: {
  signature: string | null;
  setSignature: (v: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  const start = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const rect = canvas.getBoundingClientRect();
    drawing.current = true;
    last.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }, []);

  const move = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!drawing.current) return;
      const canvas = canvasRef.current;
      if (!canvas || !last.current) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      // Read --text-primary at paint time so strokes honour dark/light mode.
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-primary").trim() || "white";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      last.current = { x, y };
    },
    [],
  );

  const end = useCallback(() => {
    drawing.current = false;
    last.current = null;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSignature(canvas.toDataURL("image/png"));
  }, [setSignature]);

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setSignature(null);
  };

  // Size canvas to CSS box on mount for crisp strokes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = globalThis.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx?.scale(dpr, dpr);
  }, []);

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-semibold text-[var(--text-primary)]">
          Signature
        </h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Ask the recipient to sign in the box below.
        </p>
      </div>
      <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-surface)]">
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          className="block h-52 w-full touch-none"
          aria-label="Signature capture area"
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-mono text-[10px] text-[var(--text-tertiary)]">
          × Sign above the line
        </span>
      </div>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={clear}
          className="flex h-12 items-center gap-1.5 rounded-lg px-4 text-sm text-[var(--text-secondary)] min-h-[48px]"
        >
          <Eraser className="size-4" aria-hidden="true" />
          Clear
        </button>
        {signature ? (
          <span className="flex items-center gap-1 text-xs text-[var(--accent-text)]">
            <Check className="size-3.5" aria-hidden="true" />
            Captured
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ExceptionReason({
  exceptionCode,
  setExceptionCode,
  exceptionNote,
  setExceptionNote,
}: {
  exceptionCode: ExceptionCodeId | null;
  setExceptionCode: (v: ExceptionCodeId) => void;
  exceptionNote: string;
  setExceptionNote: (v: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-semibold text-[var(--text-primary)]">
          Reason for exception
        </h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Select one. The dispatcher will get a notification.
        </p>
      </div>
      <ul className="space-y-2">
        {EXCEPTION_CODES.map((code) => {
          const selected = exceptionCode === code.id;
          return (
            <li key={code.id}>
              <button
                type="button"
                onClick={() => setExceptionCode(code.id)}
                className={`flex h-14 w-full items-center justify-between rounded-xl border px-4 text-left font-medium transition-colors min-h-[56px] ${
                  selected
                    ? "border-[var(--status-failed-text)] bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                }`}
                aria-pressed={selected}
              >
                <span>{code.label}</span>
                {selected ? (
                  <Check className="size-5" aria-hidden="true" />
                ) : (
                  <ChevronRight
                    className="size-5 text-[var(--text-tertiary)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {exceptionCode === "other" ? (
        <label className="block">
          <span className="mb-1.5 block text-sm text-[var(--text-secondary)]">
            Short note
          </span>
          <textarea
            value={exceptionNote}
            onChange={(e) => setExceptionNote(e.target.value)}
            rows={3}
            placeholder="What happened?"
            className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
          />
        </label>
      ) : null}
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Step 4 — Review
// ──────────────────────────────────────────────────────────────────────────────

function ReviewStep({
  shipment,
  path,
  photos,
  signature,
  exceptionCode,
  exceptionNote,
}: {
  shipment: Shipment;
  path: PathId;
  photos: string[];
  signature: string | null;
  exceptionCode: ExceptionCodeId | null;
  exceptionNote: string;
}) {
  const reason = EXCEPTION_CODES.find((c) => c.id === exceptionCode);
  const connection = useConnectionStatus();
  return (
    <section className="space-y-4">
      <div>
        <h2
          className="font-bold text-[var(--text-primary)]"
          style={{ fontSize: "var(--fs-2xl)" }}
        >
          Review and submit
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          This record will sync to dispatch as soon as you have signal.
        </p>
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm">
        <Row label="Shipment" value={shipment.trackingId} mono />
        <Row label="Recipient area" value={shipment.destinationCity} />
        <Row
          label="Outcome"
          value={
            path === "delivered" ? (
              <span className="flex items-center gap-1 text-[var(--accent-text)]">
                <Check className="size-3.5" aria-hidden="true" />
                Delivered
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[var(--status-failed-text)]">
                <XCircle className="size-3.5" aria-hidden="true" />
                {reason?.label ?? "Exception"}
              </span>
            )
          }
        />
        <Row label="Photos" value={`${photos.length} captured`} />
        {path === "delivered" ? (
          <Row
            label="Signature"
            value={
              signature ? (
                <span className="flex items-center gap-1 text-[var(--accent-text)]">
                  <PenLine className="size-3.5" aria-hidden="true" />
                  Captured
                </span>
              ) : (
                "Missing"
              )
            }
          />
        ) : null}
        {exceptionNote ? <Row label="Note" value={exceptionNote} /> : null}
      </div>

      <div className="flex flex-col items-center gap-2 pt-1">
        <ConnectionPill />
        <p className="text-center text-xs text-[var(--text-tertiary)]">
          {connection === "offline"
            ? "Submit anyway. This POD will queue on-device and upload when signal returns."
            : connection === "syncing"
              ? "Reconnected. Queued actions are uploading."
              : "Connected. Submission uploads immediately."}
        </p>
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
        {label}
      </span>
      <span
        className={`text-right text-[var(--text-primary)] ${mono ? "font-mono text-xs" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Success state
// ──────────────────────────────────────────────────────────────────────────────

function SuccessView({
  shipment,
  path,
}: {
  shipment: Shipment;
  path: PathId;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bg-deep)] px-5 text-center">
      <span
        className={`mb-6 flex size-20 items-center justify-center rounded-full ${
          path === "delivered"
            ? "bg-[var(--accent)]"
            : "bg-[var(--status-failed-bg)]"
        }`}
      >
        {path === "delivered" ? (
          <Check
            className="size-10 text-[var(--accent-foreground)]"
            aria-hidden="true"
          />
        ) : (
          <XCircle
            className="size-10 text-[var(--status-failed-text)]"
            aria-hidden="true"
          />
        )}
      </span>
      <h1
        className="font-bold text-[var(--text-primary)]"
        style={{ fontSize: "var(--fs-3xl)" }}
      >
        {path === "delivered" ? "Delivery submitted" : "Exception logged"}
      </h1>
      <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
        {shipment.trackingId} · dispatcher notified.
      </p>
      <Link
        href="/driver-portal/my-routes/"
        className="mt-8 flex h-14 min-w-[220px] items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 font-semibold text-[var(--accent-foreground)] min-h-[56px]"
      >
        Next stop
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
