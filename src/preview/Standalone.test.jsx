import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { projects } from "../content/projects";
import { sendContact } from "../contact/sendContact";
import { Details, sectionNames } from "./Monitor";

vi.mock("../contact/sendContact", () => ({ sendContact: vi.fn() }));

test("every desk detail resolves locally and its internal actions point to known sections", () => {
  const open = vi.fn();
  const { rerender, container } = render(<Details section="Projects" open={open} />);
  for (const { title } of projects) {
    fireEvent.click(screen.getByRole("button", { name: title }));
    expect(open).toHaveBeenLastCalledWith(title);
  }
  for (const section of sectionNames.filter((name) => name !== "Home")) {
    rerender(<Details key={section} section={section} open={open} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(section);
    expect(container.querySelector(".desk-details").textContent.length).toBeGreaterThan(section.length + 20);
    for (const button of container.querySelectorAll(".portfolio-records button")) fireEvent.click(button);
    for (const link of container.querySelectorAll("a")) {
      expect(link.getAttribute("href")).toMatch(
        /^(mailto:|https:\/\/www\.linkedin\.com\/|\/ArgyriosGkanatsiosCV\.pdf$)/,
      );
    }
  }
  for (const [target] of open.mock.calls) expect(sectionNames).toContain(target);
});

test("contact rejects empty content, keeps failed messages and resets after a successful retry", async () => {
  const { container } = render(<Details section="Contact" open={vi.fn()} />);
  const form = container.querySelector("form");
  const field = (name) => form.elements.namedItem(name);
  for (const [name, value] of Object.entries({
    firstName: "Test",
    lastName: "User",
    email: "test@example.org",
    message: "   ",
  })) {
    fireEvent.input(field(name), { target: { value } });
  }
  fireEvent.submit(form);
  expect(sendContact).not.toHaveBeenCalled();
  expect(field("message")).toBeInvalid();
  fireEvent.input(field("message"), { target: { value: "  Hello  " } });
  sendContact.mockRejectedValueOnce(new Error("private diagnostic")).mockResolvedValueOnce(undefined);
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).not.toHaveTextContent("private diagnostic");
  expect(field("message")).toHaveValue("  Hello  ");
  expect(sendContact).toHaveBeenCalledWith(
    expect.objectContaining({ message: "Hello", topic: "Cybersecurity" }),
    expect.any(String),
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await screen.findByText(/Message sent/);
  expect(field("message")).toHaveValue("");
});
