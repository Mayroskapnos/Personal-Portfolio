import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Monitor } from "./Monitor";

test("the monitor exposes navigation, project actions and the actual CV", () => {
  const open = vi.fn();
  render(<Monitor open={open} />);
  const button = (name) => screen.getByRole("button", { name });
  fireEvent.click(button("Explore Projects"));
  expect(open).toHaveBeenLastCalledWith("Projects");
  fireEvent.click(button("Contact"));
  expect(open).toHaveBeenLastCalledWith("Contact");
  const next = button("Show Smart & Green Building Complexes first");
  fireEvent.click(next);
  expect(next).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(button(/^Smart & Green Building Complexes/));
  expect(open).toHaveBeenLastCalledWith("Smart & Green Building Complexes");
  fireEvent.click(button("Home"));
  expect(button("Show EV Charging Security Assessment first")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute(
    "href",
    "/ArgyriosGkanatsiosCV.pdf",
  );
});
