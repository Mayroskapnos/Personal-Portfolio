import { afterEach, expect, test, vi } from "vitest";
import emailjs from "@emailjs/browser";
import { sendContact } from "./sendContact";
import { contact } from "../content/contact";

vi.mock("@emailjs/browser", () => ({ default: { send: vi.fn() } }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const details = {
  firstName: "Test",
  lastName: "Visitor",
  email: "visitor@example.org",
  phone: "",
  topic: "Software",
  message: "Testing + & #\nSecond line",
};
const api = { endpoint: "/contact" };

test("configured EmailJS takes priority and failure does not duplicate submissions", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const settings = { ...api, serviceId: "service", templateId: "template", publicKey: "client" };
  await sendContact(details, "sample", settings);
  expect(emailjs.send).toHaveBeenCalledWith(
    "service",
    "template",
    {
      first_name: "Test",
      last_name: "Visitor",
      sender_name: "Test Visitor",
      reply_to: details.email,
      visitor_email: details.email,
      phone: "Not provided",
      topic: "Software",
      message: details.message,
    },
    { publicKey: "client" },
  );
  emailjs.send.mockRejectedValueOnce(new Error("delivery failed"));
  await expect(sendContact(details, "sample", settings)).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});

test("API sends the original fields and rejects HTTP and application errors", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => ({ code: 200 }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ status: "Message Sent" }) })
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ code: 400 }) });
  vi.stubGlobal("fetch", fetch);
  await expect(sendContact(details, "sample", api)).resolves.toBeUndefined();
  expect(fetch).toHaveBeenCalledWith(
    "/contact",
    expect.objectContaining({ method: "POST", body: JSON.stringify(details) }),
  );
  await expect(sendContact(details, "sample", api)).resolves.toBeUndefined();
  await expect(sendContact(details, "sample", api)).rejects.toThrow();
  await expect(sendContact(details, "sample", api)).rejects.toThrow();
});

test("unconfigured transport prepares a properly encoded email draft", async () => {
  const draft = new URL(await sendContact(details, "AG-TEST", {}));
  expect(draft.protocol).toBe("mailto:");
  expect(draft.pathname).toBe(contact.email);
  expect(draft.searchParams.get("body")).toContain(details.message);
  expect(draft.searchParams.get("subject")).toContain("Test Visitor");
});
