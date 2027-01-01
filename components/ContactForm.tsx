"use client";

import { useRef, useState } from "react";
import { studio } from "@/data/studio";
import { asMailto, asText, subjects, validate, type Enquiry, type Errors } from "@/lib/enquiry";

const EMPTY: Enquiry = { name: "", email: "", phone: "", subject: "", message: "" };
type State = "idle" | "sending" | "sent" | "handoff" | "failed";

const FIELDS = [
  { key: "name", label: "Your name", type: "text", autoComplete: "name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "phone", label: "Phone (optional)", type: "tel", autoComplete: "tel" },
] as const;

const arrive = (el: HTMLElement | null) => {
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: "center" });
};

export function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>("idle");
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const set = (key: keyof Enquiry, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(EMPTY).find((k) => found[k as keyof Enquiry]);
    if (first) {
      form.current!.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (process.env.NEXT_PUBLIC_PREVIEW || process.env.NEXT_PUBLIC_NO_SERVER) return setState("handoff");
    setState("sending");
    try {
      const website = new FormData(e.currentTarget).get("website");
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website }),
      });
      const answer = await res.json();
      if (res.ok && answer.ok) setState("sent");
      // No mail service is connected, so hand over a ready email.
      else setState(answer.error === "not_configured" ? "handoff" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent" || state === "handoff" || state === "failed") {
    return (
      <div className="form-result" role="status" tabIndex={-1} ref={arrive}>
        <h3 >
          {state === "sent" ? "Sent. Thank you." : state === "handoff" ? "Ready to send." : "That did not go through."}
        </h3>
        {state === "sent" ? (
          <p>Your message is in the studio’s inbox. The reply will go to {values.email.trim()}.</p>
        ) : (
          <p>
            {state === "handoff"
              ? "This form cannot send by itself yet, so nothing has gone out. Your message is written: open it in your email app and press send."
              : "Nothing was sent. Try again, or send the same message from your own email app."}{" "}
            It goes to {studio.email}.
          </p>
        )}
        <div className="form-actions">
          {state !== "sent" && (
            <>
              <a className="pill" href={asMailto(values)}>
                Open in email app
              </a>
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  navigator.clipboard?.writeText(asText(values)).then(
                    () => setCopied(true),
                    () => setCopied(false),
                  )
                }
              >
                {copied ? "Copied" : "Copy the message"}
              </button>
            </>
          )}
          <button
            type="button"
            className="text-button"
            onClick={() => {
              if (state === "sent") setValues(EMPTY);
              setCopied(false);
              setState("idle");
            }}
          >
            {state === "sent" ? "Write another" : "Back to the form"}
          </button>
        </div>
      </div>
    );
  }

  const describe = (key: keyof Enquiry) =>
    errors[key] ? { "aria-invalid": true as const, "aria-describedby": `${key}-error` } : {};
  const error = (key: keyof Enquiry) =>
    errors[key] && (
      <p id={`${key}-error`} className="form-error">
        {errors[key]}
      </p>
    );

  return (
    <form ref={form} onSubmit={submit} noValidate>
      {FIELDS.map((f) => (
        <div key={f.key} className={`field field-${f.key}`}>
          <label htmlFor={`f-${f.key}`}>{f.label}</label>
          <input
            id={`f-${f.key}`}
            name={f.key}
            type={f.type}
            autoComplete={f.autoComplete}
            value={values[f.key]}
            onChange={(e) => set(f.key, e.target.value)}
            {...describe(f.key)}
          />
          {error(f.key)}
        </div>
      ))}
      <fieldset className="field field-subject" {...describe("subject")}>
        <legend>It is about</legend>
        <div>
          {subjects.map((s) => (
            <label key={s}>
              <input
                type="radio"
                name="subject"
                value={s}
                checked={values.subject === s}
                onChange={() => set("subject", s)}
              />
              <span>{s}</span>
            </label>
          ))}
        </div>
        {error("subject")}
      </fieldset>
      <div className="field field-message">
        <label htmlFor="f-message">The project</label>
        <textarea
          id="f-message"
          name="message"
          rows={5}
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          {...describe("message")}
        />
        {error("message")}
      </div>
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="pill" disabled={state === "sending"}>
        {state === "sending" ? "Sending" : "Send message"}
      </button>
    </form>
  );
}
