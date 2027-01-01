import { studio } from "@/data/studio";

export type Enquiry = { name: string; email: string; phone: string; subject: string; message: string };
export type Errors = Partial<Record<keyof Enquiry, string>>;

export const subjects = ["Architecture", "Interiors", "Exteriors", "Furniture", "Not sure yet"];

/** Used by the form and by the API route, so both agree on what is valid. */
export function validate(e: Enquiry): Errors {
  const errors: Errors = {};
  if (e.name.trim().length < 2) errors.name = "Please tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.email.trim()))
    errors.email = "Please enter an email address we can reply to.";
  if (e.phone.trim() && !/^\+?[\d\s()-]{7,20}$/.test(e.phone.trim()))
    errors.phone = "Please check this number, or leave it empty.";
  if (!subjects.includes(e.subject)) errors.subject = "Please choose one.";
  if (e.message.trim().length < 10) errors.message = "A sentence or two about the project helps us reply.";
  if (e.message.length > 4000) errors.message = "Please keep this under 4,000 characters.";
  return errors;
}

export const asText = (e: Enquiry) =>
  [e.message.trim(), "", e.name.trim(), e.email.trim(), e.phone.trim()].filter((l, i) => l || i === 1).join("\n");

export const asMailto = (e: Enquiry) =>
  `mailto:${studio.email}?subject=${encodeURIComponent(`Project enquiry: ${e.subject}`)}&body=${encodeURIComponent(asText(e))}`;
