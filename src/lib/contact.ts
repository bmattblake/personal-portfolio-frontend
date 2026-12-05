export const CONTACT_ENDPOINT = "https://api.blake-tech.com/email";

export interface ContactFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** Shape expected by the existing Azure Function. `answer` is required by the backend as-is. */
export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  body: string;
  answer: "don't spam my API";
  captchaToken: string;
}

export type SendResult = { ok: true } | { ok: false; reason: "server" | "network"; detail: string };

export function buildPayload(f: ContactFields, captchaToken: string): ContactPayload {
  return {
    name: f.name,
    email: f.email,
    subject: f.subject,
    body: f.message,
    answer: "don't spam my API",
    captchaToken,
  };
}

export async function sendContact(
  payload: ContactPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  let response: Response;
  try {
    response = await fetchImpl(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return { ok: false, reason: "network", detail: err instanceof Error ? err.message : String(err) };
  }
  if (response.ok) return { ok: true };

  const text = await response.text().catch(() => "");
  let detail = text || response.statusText || `HTTP ${response.status}`;
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === "object" && "message" in parsed && typeof parsed.message === "string") {
      detail = parsed.message;
    }
  } catch {
    // Body wasn't JSON; keep the raw text.
  }
  return { ok: false, reason: "server", detail };
}
