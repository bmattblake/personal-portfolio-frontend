// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactForm from "../src/components/ContactForm";

const EMAIL = "matthew.blake@blake-tech.com";
type G = { render: ReturnType<typeof vi.fn>; getResponse: ReturnType<typeof vi.fn>; reset: ReturnType<typeof vi.fn> };
const win = window as unknown as { grecaptcha?: G };

function stubCaptcha(token: string) {
  win.grecaptcha = { render: vi.fn(() => 0), getResponse: vi.fn(() => token), reset: vi.fn() };
}

async function fill() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText("Name"), "Ada");
  await u.type(screen.getByLabelText("Email"), "ada@example.com");
  await u.type(screen.getByLabelText("Subject"), "Role");
  await u.type(screen.getByLabelText("Message"), "Hello");
  return u;
}

beforeEach(() => { document.head.innerHTML = ""; });
afterEach(() => { cleanup(); delete win.grecaptcha; vi.unstubAllGlobals(); });

describe("ContactForm", () => {
  it("asks for the captcha and sends nothing without it", async () => {
    stubCaptcha("");
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm siteKey="k" email={EMAIL} />);
    const u = await fill();
    await u.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Check the box to confirm you're not a robot.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("confirms and clears the form on success", async () => {
    stubCaptcha("tok");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("ok", { status: 200 })));
    render(<ContactForm siteKey="k" email={EMAIL} />);
    const u = await fill();
    await u.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Message sent. I'll get back to you soon.")).toBeTruthy();
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("");
    expect(win.grecaptcha!.reset).toHaveBeenCalled();
  });

  it("offers the email address when sending fails", async () => {
    stubCaptcha("tok");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })));
    render(<ContactForm siteKey="k" email={EMAIL} />);
    const u = await fill();
    await u.click(screen.getByRole("button", { name: "Send message" }));
    const msg = await screen.findByRole("alert");
    expect(msg.textContent).toContain(EMAIL);
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Ada");
  });

  it("ignores submit while sending", async () => {
    stubCaptcha("tok");
    let release!: (r: Response) => void;
    const fetchMock = vi.fn(() => new Promise<Response>((r) => { release = r; }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactForm siteKey="k" email={EMAIL} />);
    await fill();
    const form = screen.getByRole("button", { name: "Send message" }).closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    release(new Response("ok", { status: 200 }));
    expect(await screen.findByText("Message sent. I'll get back to you soon.")).toBeTruthy();
  });

  it("shows fallback when captcha fails to load", async () => {
    render(<ContactForm siteKey="k" email={EMAIL} />);
    const script = document.querySelector<HTMLScriptElement>('script[src*="recaptcha/api.js"]');
    expect(script).toBeTruthy();
    fireEvent.error(script!);
    const msg = await screen.findByRole("alert");
    expect(msg.textContent).toContain(EMAIL);
  });
});
