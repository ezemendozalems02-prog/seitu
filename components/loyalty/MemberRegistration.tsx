"use client";

import { useState, type FormEvent } from "react";
import { btnPrimary, Field } from "@/components/loyalty/ui";
import type { Run } from "@/hooks/useLoyalty";
import { registerMember, validateMember } from "@/lib/loyalty-engine";
import type { LoyaltyState, Member, NewMember } from "@/types/loyalty";

export function MemberRegistration({ state, run, dni = "", onDone }: { state: LoyaltyState; run: Run; dni?: string; onDone: (m: Member) => void }) {
  const [form, setForm] = useState<NewMember>({ firstName: "", lastName: "", dni, whatsapp: "", birthDate: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof NewMember, string>>>({});
  const [failure, setFailure] = useState("");

  const input = (key: keyof NewMember, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <input
      className="field"
      name={key}
      value={form[key]}
      aria-invalid={!!errors[key]}
      onChange={(e) => {
        setForm({ ...form, [key]: e.target.value });
        setErrors({ ...errors, [key]: undefined });
      }}
      {...props}
    />
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validateMember(state, form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const r = run((s) => registerMember(s, form));
    if (r.ok) onDone(r.value);
    else setFailure(r.error);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3.5">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Nombre" error={errors.firstName}>
          {input("firstName", { autoComplete: "given-name" })}
        </Field>
        <Field label="Apellido" error={errors.lastName}>
          {input("lastName", { autoComplete: "family-name" })}
        </Field>
      </div>
      <Field label="Número de DNI" error={errors.dni}>
        {input("dni", { inputMode: "numeric", autoComplete: "off" })}
      </Field>
      <Field label="WhatsApp" error={errors.whatsapp}>
        {input("whatsapp", { inputMode: "tel", autoComplete: "tel" })}
      </Field>
      <Field label="Fecha de nacimiento (opcional)" error={errors.birthDate}>
        {input("birthDate", { type: "date" })}
      </Field>
      {failure && (
        <p role="alert" className="text-sm text-[#a3261b]">
          {failure}
        </p>
      )}
      <p className="text-xs text-mist">Demo: los datos quedan solo en este navegador y sin protección. Usá datos inventados.</p>
      <button type="submit" className={`${btnPrimary} w-full`}>
        Sumarme al club
      </button>
    </form>
  );
}
