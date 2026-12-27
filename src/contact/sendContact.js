import emailjs from "@emailjs/browser";
import { contact } from "../content/contact";

// Only the existing Vite allowlist of public client configuration is used.
const config = {
  serviceId: import.meta.env.REACT_APP_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.REACT_APP_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.REACT_APP_EMAILJS_PUBLIC_KEY,
  endpoint: import.meta.env.REACT_APP_CONTACT_API_URL,
};

// A mailto draft is never a delivery receipt. Don't retry a failed request
// through another channel, as it may already have reached the recipient.
export async function sendContact(details, packetId, settings = config) {
  const { serviceId, templateId, publicKey, endpoint } = settings;
  const { firstName, lastName, email, phone, topic, message } = details;
  const name = `${firstName} ${lastName}`.trim();
  if (serviceId && templateId && publicKey) {
    await emailjs.send(
      serviceId,
      templateId,
      {
        first_name: firstName,
        last_name: lastName,
        sender_name: name,
        reply_to: email,
        visitor_email: email,
        phone: phone || "Not provided",
        topic,
        message,
      },
      { publicKey },
    );
    return;
  }
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json;charset=utf-8" },
      body: JSON.stringify(details),
    });
    if (!response.ok) throw new Error("Contact request failed");
    const result = await response.json();
    if (result.code !== 200 && result.status !== "Message Sent") throw new Error("Contact request failed");
    return;
  }
  const subject = encodeURIComponent(`[${topic}] Portfolio contact from ${name}`);
  const body = encodeURIComponent(
    [
      `Transmission: ${packetId}`,
      `Topic: ${topic}`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      "",
      message,
    ].join("\n"),
  );
  return `mailto:${contact.email}?subject=${subject}&body=${body}`;
}
