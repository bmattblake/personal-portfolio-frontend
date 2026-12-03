import { describe, it, expect, vi } from "vitest";
import { buildPayload, sendContact, CONTACT_ENDPOINT } from "../src/lib/contact";

const fields = { name: "Ada", email: "ada@example.com", subject: "Role", message: "Hello" };

describe("buildPayload", () => {
  it("matches the existing API's field names exactly", () => {
    expect(buildPayload(fields, "tok")).toEqual({
      name: "Ada",
      email: "ada@example.com",
      subject: "Role",
      body: "Hello",
      answer: "don't spam my API",
      captchaToken: "tok",
    });
  });
});

describe("sendContact", () => {
  it("posts JSON to the existing endpoint", async () => {
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 200 }));
    await sendContact(buildPayload(fields, "tok"), fetchImpl);
    expect(CONTACT_ENDPOINT).toBe("https://api.blake-tech.com/email");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(CONTACT_ENDPOINT);
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
    expect(JSON.parse(init.body as string).body).toBe("Hello");
  });
  it("reports success on a 200", async () => {
    const r = await sendContact(buildPayload(fields, "t"), async () => new Response("ok", { status: 200 }));
    expect(r).toEqual({ ok: true });
  });
  it("handles non-JSON error body", async () => {
    const r = await sendContact(buildPayload(fields, "t"), async () => new Response("oops", { status: 500, statusText: "Server Error" }));
    expect(r).toMatchObject({ ok: false, reason: "server" });
    if (!r.ok) expect(r.detail).toContain("oops");
  });
  it("reads a JSON error message when there is one", async () => {
    const r = await sendContact(buildPayload(fields, "t"), async () => new Response('{"message":"bad captcha"}', { status: 400 }));
    expect(r).toEqual({ ok: false, reason: "server", detail: "bad captcha" });
  });
  it("reports a network failure without throwing", async () => {
    const r = await sendContact(buildPayload(fields, "t"), async () => { throw new TypeError("Failed to fetch"); });
    expect(r).toMatchObject({ ok: false, reason: "network" });
  });
});
