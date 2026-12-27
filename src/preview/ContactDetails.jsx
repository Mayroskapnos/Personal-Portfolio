import { useState } from "react";
import { contact, cvUrl, topics } from "../content/contact";
import { sendContact } from "../contact/sendContact";

export function ContactDetails() {
  const [status, setStatus] = useState("idle");

  async function submit(event) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(details)) {
      details[key] = details[key].trim();
      const field = form.elements.namedItem(key);
      if (field.required && !details[key]) {
        field.setCustomValidity("Please enter more than spaces.");
        field.reportValidity();
        return;
      }
    }

    setStatus("sending");
    try {
      const draft = await sendContact(details, "AG-" + Date.now().toString(36).slice(-5).toUpperCase());
      if (draft) {
        window.location.href = draft;
        setStatus("draft");
      } else {
        form.reset();
        setStatus("sent");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="desk-contact">
      <p>{contact.location}</p>
      <div className="desk-direct">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        <a href={contact.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
      <form
        onSubmit={submit}
        onInput={(event) => {
          event.target.setCustomValidity("");
          if (status !== "idle" && status !== "sending") setStatus("idle");
        }}
      >
        <fieldset disabled={status === "sending"}>
          <legend>Send a message</legend>
          <div className="desk-fields">
            <label>
              First name
              <input name="firstName" required autoComplete="given-name" />
            </label>
            <label>
              Last name
              <input name="lastName" required autoComplete="family-name" />
            </label>
            <label>
              Email address
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              Phone (optional)
              <input name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              Topic
              <select name="topic" required>
                {topics.map((topic) => (
                  <option key={topic}>{topic}</option>
                ))}
              </select>
            </label>
            <label>
              Message
              <textarea name="message" rows={5} maxLength={1200} required aria-describedby="message-limit" />
              <small id="message-limit">Up to 1,200 characters</small>
            </label>
          </div>
          <button type="submit">
            {status === "sending" ? "Sending…" : status === "error" ? "Try again" : "Send message"}
          </button>
        </fieldset>
        <div role="status">
          {status === "sent" && "Message sent. Thank you for getting in touch."}
          {status === "draft" &&
            "Send the draft in your email app. If it didn’t open, use the email address above."}
        </div>
        {status === "error" && (
          <p role="alert">Your message couldn’t be sent. Please try again or email me directly.</p>
        )}
      </form>
    </div>
  );
}

export function CvDetails() {
  return (
    <div className="desk-document">
      <div className="desk-direct">
        <a href={cvUrl} download>
          Download CV
        </a>
        <a href={cvUrl} target="_blank" rel="noreferrer">
          Open PDF in a new tab
        </a>
      </div>
      <iframe title="Argyrios Gkanatsios CV preview" src={`${cvUrl}#toolbar=0&navpanes=0`} loading="lazy" />
    </div>
  );
}
