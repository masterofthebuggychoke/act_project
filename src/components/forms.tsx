"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { ActionResult } from "@/lib/types";

type Action = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

/** A form bound to a server action; shows the action's error instead of failing silently. */
export function ActionForm({
  action,
  children,
  className = "",
  onDone,
  resetOnSuccess = false,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  onDone?: (r: ActionResult) => void;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      if (resetOnSuccess) ref.current?.reset();
      onDone?.(state);
    }
  }, [state, onDone, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      {state?.error && (
        <p role="alert" className="mt-4 rounded-[3px] border border-wax/40 bg-wax/5 px-3 py-2 text-sm text-wax">
          {state.error}
        </p>
      )}
      {state?.ok && state.message && <p className="mt-4 text-sm text-sepia">{state.message}</p>}
    </form>
  );
}

export function SubmitButton({
  children,
  pendingText = "저장하는 중…",
  className = "btn",
  name,
  value,
}: {
  children: React.ReactNode;
  pendingText?: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value}>
      {pending ? pendingText : children}
    </button>
  );
}

/** Small one-click form (delete, bookmark…) with an optional confirmation. */
export function InlineAction({
  action,
  fields,
  confirm,
  children,
  className = "btn-quiet",
  title,
}: {
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>;
  confirm?: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline"
    >
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <button type="submit" className={className} title={title} aria-label={title}>
        {children}
      </button>
    </form>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-tan">{hint}</span>}
    </label>
  );
}

export function VisibilityField({ value = "inherit" }: { value?: string }) {
  return (
    <Field label="공개 범위" hint="‘페이지 설정 따름’이면 관리 화면의 페이지 공개 설정을 따릅니다.">
      <select name="visibility" defaultValue={value} className="input">
        <option value="inherit">페이지 설정 따름</option>
        <option value="private">비공개 (나만)</option>
        <option value="public">공개</option>
      </select>
    </Field>
  );
}
