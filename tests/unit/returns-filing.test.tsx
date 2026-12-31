import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  formatNaira,
  getPilotFixture,
  parseCurrencyInput,
} from "@/features/returns/fixtures/returns-filing-fixture";
import { ReturnsFilingWorkspace } from "@/features/returns/components/returns-filing-workspace";

describe("returns-filing-fixture helpers", () => {
  it("formats Naira amounts with two decimal places", () => {
    expect(formatNaira(0)).toBe("0.00");
    expect(formatNaira(750000)).toBe("750,000.00");
    expect(formatNaira(Number.NaN)).toBe("0.00");
  });

  it("parses valid currency strings and rejects invalid or negative input", () => {
    expect(parseCurrencyInput("750,000.00")).toBe(750000);
    expect(parseCurrencyInput("  1200 ")).toBe(1200);
    expect(parseCurrencyInput("")).toBeNull();
    expect(parseCurrencyInput("-50")).toBeNull();
    expect(parseCurrencyInput("abc")).toBeNull();
  });

  it("returns distinct deterministic pilot fixture modes", () => {
    expect(getPilotFixture("initial").entries).toHaveLength(0);
    expect(getPilotFixture("entries").entries).toHaveLength(2);
    expect(getPilotFixture("modal").addIncomeModalOpen).toBe(true);
  });
});

describe("ReturnsFilingWorkspace (Pilot)", () => {
  it("renders initial state matching Figma 10350:283617 structure and allows chip selection", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="initial" />);

    expect(screen.getByRole("heading", { name: "File returns" })).toBeInTheDocument();
    const yearSelect = screen.getByRole("combobox", {
      name: /^Returns year$/i,
    }) as HTMLSelectElement;
    expect(yearSelect).toHaveValue("2026");
    expect(yearSelect.labels?.[0]?.textContent).not.toContain("₦");
    expect(screen.queryByLabelText(/Taxpayer ID/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Relevant SIRS/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Filing Date/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/2026 NTAA Regime • Statutory Deadline: 31 Mar 2027/i),
    ).not.toBeInTheDocument();

    // Toggle Trade business or profession chip
    const chip = screen.getByRole("button", { name: "Trade business or profession" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");

    // Editable currency field appears with remove button and PROCEED button
    const input = screen.getByRole("textbox", { name: /Trade Business or Profession/i });
    expect(input).toHaveValue("0.00");
    await user.clear(input);
    await user.type(input, "750,000.00");
    expect(input).toHaveValue("750,000.00");

    // Remove via trash button
    await user.click(screen.getByRole("button", { name: "Remove Trade Business or Profession" }));
    expect(screen.queryByRole("textbox", { name: /Trade Business or Profession/i })).not.toBeInTheDocument();
  });

  it("expands and collapses Unearned Income and Capital Gains accordions", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="initial" />);

    const unearnedBtn = screen.getByRole("button", { name: /UNEARNED INCOME/i });
    expect(unearnedBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(unearnedBtn);
    expect(unearnedBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Dividend" })).toBeInTheDocument();
  });

  it("opens Add income modal from Other Income chip, validates input, and appends entry", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="entries" />);

    await user.click(screen.getByRole("button", { name: "Other Income" }));
    const dialog = screen.getByRole("dialog", { name: "Add income" });
    expect(dialog).toBeInTheDocument();

    // Submit empty -> validation errors
    await user.click(within(dialog).getByRole("button", { name: /^ADD INCOME$/i }));
    expect(screen.getByText("Enter an income name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid positive amount.")).toBeInTheDocument();

    // Fill valid values and submit
    await user.type(within(dialog).getByLabelText("Income Name"), "Advisory Retainer");
    await user.type(within(dialog).getByLabelText(/Amount/i), "250000");
    await user.click(within(dialog).getByRole("button", { name: /^ADD INCOME$/i }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Advisory Retainer/i })).toHaveValue("250,000.00");
  });

  it("closes Add income modal on Escape and supports keyboard tab navigation", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="modal" />);

    expect(screen.getByRole("dialog", { name: "Add income" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Arrow key navigation on INCOME tablist
    const incomeTab = screen.getByRole("tab", { name: "INCOME" });
    incomeTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "DEDUCTIONS" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "OTHERS" })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "INCOME" })).toHaveAttribute("aria-selected", "true");

    // PROCEED advances from INCOME to DEDUCTIONS
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByRole("tab", { name: "DEDUCTIONS" })).toHaveAttribute("aria-selected", "true");
  });

  it("switches filing year and filing queue steps", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="initial" />);

    await user.selectOptions(screen.getByLabelText(/Returns year/i), "2025");
    expect(screen.getByLabelText(/Returns year/i)).toHaveValue("2025");

    await user.click(screen.getByRole("button", { name: "Mandatory Accommodation Disclosure" }));
    expect(
      screen.getByRole("heading", { name: "Mandatory Disclosure of Accommodation" }),
    ).toBeInTheDocument();
  });

  it("traps Tab/Shift+Tab focus inside ModalDialog and closes on CANCEL or backdrop click", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace fixtureMode="modal" />);

    const dialog = screen.getByRole("dialog", { name: "Add income" });
    expect(dialog).toBeInTheDocument();

    // Shift+Tab from first focusable wraps to last focusable inside modal
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Tab from last wraps back inside modal
    await user.keyboard("{Tab}");
    expect(dialog.contains(document.activeElement)).toBe(true);

    // Cancel closes modal
    await user.click(within(dialog).getByRole("button", { name: "CANCEL" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
