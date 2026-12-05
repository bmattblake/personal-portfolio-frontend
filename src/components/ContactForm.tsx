import { useEffect, useRef, useState, type FormEvent } from "react";
import { buildPayload, sendContact } from "../lib/contact";

interface Grecaptcha {
  render(el: HTMLElement, opts: { sitekey: string }): number;
  getResponse(id?: number): string;
  reset(id?: number): void;
}
type CaptchaWindow = Window & { grecaptcha?: Grecaptcha; __mbCaptchaReady?: () => void };

const SCRIPT_SRC = "https://www.google.com/recaptcha/api.js?onload=__mbCaptchaReady&render=explicit";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "failed"; message: string }
  | { kind: "captcha-missing" };

interface Props {
  siteKey: string;
  email: string;
}

export default function ContactForm({ siteKey, email }: Props) {
  const captchaEl = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const sending = useRef(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [captchaBroken, setCaptchaBroken] = useState(false);

  useEffect(() => {
    const w = window as CaptchaWindow;
    const mount = () => {
      if (captchaEl.current && w.grecaptcha && widgetId.current === null) {
        widgetId.current = w.grecaptcha.render(captchaEl.current, { sitekey: siteKey });
      }
    };
    if (w.grecaptcha?.render) {
      mount();
      return;
    }
    w.__mbCaptchaReady = mount;
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    const onError = () => setCaptchaBroken(true);
    script.addEventListener("error", onError);
    return () => script?.removeEventListener("error", onError);
  }, [siteKey]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;
    const w = window as CaptchaWindow;
    const token = w.grecaptcha?.getResponse(widgetId.current ?? undefined) ?? "";
    if (!token) {
      setStatus({ kind: "captcha-missing" });
      return;
    }
    const data = new FormData(form);
    const field = (k: string) => String(data.get(k) ?? "").trim();

    sending.current = true;
    setStatus({ kind: "sending" });
    const result = await sendContact(
      buildPayload({ name: field("name"), email: field("email"), subject: field("subject"), message: field("message") }, token),
    );
    sending.current = false;
    w.grecaptcha?.reset(widgetId.current ?? undefined);

    if (result.ok) {
      form.reset();
      setStatus({ kind: "sent" });
    } else {
      console.error(`Contact form failed (${result.reason}): ${result.detail}`);
      setStatus({ kind: "failed", message: `Couldn't send your message. Try again, or email me at ${email}.` });
    }
  }

  const input =
    "mt-1.5 block w-full rounded-md border border-rule bg-paper px-3 py-2.5 text-ink outline-none transition-colors focus:border-ink focus-visible:outline-2 focus-visible:outline-ink";
  const isSending = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate={false}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-[0.95rem] font-semibold">
          Name
          <input name="name" autoComplete="name" required maxLength={100} className={input} />
        </label>
        <label className="block text-[0.95rem] font-semibold">
          Email
          <input name="email" type="email" autoComplete="email" required maxLength={200} className={input} />
        </label>
      </div>
      <label className="block text-[0.95rem] font-semibold">
        Subject
        <input name="subject" required maxLength={150} className={input} />
      </label>
      <label className="block text-[0.95rem] font-semibold">
        Message
        <textarea name="message" required rows={6} maxLength={5000} className={`${input} resize-y`} />
      </label>

      <div>
        <div ref={captchaEl} />
        {status.kind === "captcha-missing" && (
          <p className="mt-2 text-[0.9rem] text-signal-ink">Check the box to confirm you're not a robot.</p>
        )}
        {captchaBroken && (
          <p role="alert" className="mt-2 text-[0.9rem] text-signal-ink">
            The spam check couldn't load, so this form can't send right now. Email me at{" "}
            <a href={`mailto:${email}`} className="underline underline-offset-4">{email}</a> instead.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          aria-disabled={isSending}
          className="rounded-md bg-ink px-5 py-2.5 text-[0.95rem] font-semibold text-paper transition-colors hover:bg-[#2c3a4c] aria-disabled:cursor-wait aria-disabled:opacity-80"
        >
          {isSending ? "Sending…" : "Send message"}
        </button>
        <p aria-live="polite" className="text-[0.95rem]">
          {status.kind === "sent" && "Message sent. I'll get back to you soon."}
        </p>
      </div>
      {status.kind === "failed" && (
        <p role="alert" className="text-[0.95rem] text-signal-ink">{status.message}</p>
      )}
    </form>
  );
}
