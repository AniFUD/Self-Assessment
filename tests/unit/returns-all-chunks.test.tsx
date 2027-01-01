import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReturnsListWorkspace } from "@/features/returns/components/returns-list-workspace";
import { ReturnsFilingWorkspace } from "@/features/returns/components/returns-filing-workspace";

describe("Chunk A5-1 — ReturnsListWorkspace (/returns)", () => {
  it("renders all 7 tax return rows, filters by search and year, and confirms submission", async () => {
    const user = userEvent.setup();
    render(<ReturnsListWorkspace />);

    expect(screen.getByRole("heading", { name: "My Tax Returns" })).toBeInTheDocument();
    expect(screen.getByText("RE-IN8472619-2025-004")).toBeInTheDocument();
    expect(screen.getByText("RE-IN4026178-2019-008")).toBeInTheDocument();

    // Filter by year
    await user.selectOptions(screen.getByLabelText("Filter year"), "2024");
    expect(screen.getByText("RE-IN3057482-2024-007")).toBeInTheDocument();
    expect(screen.queryByText("RE-IN8472619-2025-004")).not.toBeInTheDocument();

    // Confirm submission state transition
    await user.click(screen.getByRole("button", { name: "Confirm submission" }));
    expect(screen.getByText("Confirmed")).toBeInTheDocument();

    // Empty search state
    await user.type(screen.getByLabelText("Search returns"), "NONEXISTENT-REF");
    expect(screen.getByText("No tax returns match your current filter.")).toBeInTheDocument();
  });
});

describe("Chunks A5-2, A5-3, A5-4 — Full 5-Step Returns Filing Wizard", () => {
  it("populates non-taxable incomes from INCOME into DEDUCTIONS -> OTHER DEDUCTIONS and walks all tabs into Step 2", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace initialTab="income" />);

    // Declare non-taxable incomes on INCOME tab: Pensions (₦3,000,000), Gratuity (₦1,500,000), CLO (₦60,000,000 -> ₦50m exempt)
    await user.click(screen.getByRole("button", { name: "Pensions" }));
    const pensionsInput = screen.getByRole("textbox", { name: /Pensions/i });
    await user.clear(pensionsInput);
    await user.type(pensionsInput, "3000000");

    await user.click(screen.getByRole("button", { name: "Gratuity" }));
    const gratuityInput = screen.getByRole("textbox", { name: /Gratuity/i });
    await user.clear(gratuityInput);
    await user.type(gratuityInput, "1500000");

    await user.click(
      screen.getByRole("button", { name: "Compensation for Loss of Employment" }),
    );
    const cloInput = screen.getByRole("textbox", {
      name: /Compensation for Loss of Employment/i,
    });
    await user.clear(cloInput);
    await user.type(cloInput, "60000000");

    // Verify Statutory Income (sum of all declared earned income: 3M + 1.5M + 60M = 64.5M) appears first above Total Income in RETURNS REVIEW
    const review = screen.getByRole("complementary", { name: "Returns review" });
    const dtLabels = Array.from(review.querySelectorAll("dt")).map((el) => el.textContent?.trim());
    expect(dtLabels[0]).toContain("Statutory Income");
    expect(dtLabels[1]).toContain("Total Income");
    expect(within(review).getByText("64,500,000.00")).toBeInTheDocument();

    // Switch to DEDUCTIONS tab -> verify non-taxable incomes are revealed and populated in OTHER DEDUCTIONS
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByRole("tab", { name: "DEDUCTIONS" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("textbox", { name: /Pensions/i })).toHaveValue("3,000,000.00");
    expect(screen.getByRole("textbox", { name: /Gratuities/i })).toHaveValue("1,500,000.00");
    expect(
      screen.getByRole("textbox", { name: /Compensation for Loss of Employment \(Exempt\)/i }),
    ).toHaveValue("50,000,000.00");
    expect(
      screen.getByText(/Excess ₦ 10,000,000\.00 included once in Chargeable Gains/i),
    ).toBeInTheDocument();

    // Optional manual Other Deductions chip still works
    await user.click(screen.getByRole("button", { name: "Other Deductions" }));
    expect(screen.getByRole("textbox", { name: /Other Deductions/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "PROCEED" }));

    // Adjustments
    expect(screen.getByRole("tab", { name: "ADJUSTMENTS" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "PROCEED" }));

    // Withheld Taxes
    expect(screen.getByRole("tab", { name: "WITHHELD TAXES" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("button", { name: "WHT on Rent" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "PROCEED" }));

    // Others -> SAVE INCOME STATEMENT moves to Step 2 Accommodation
    expect(screen.getByRole("tab", { name: "OTHERS" })).toHaveAttribute("aria-selected", "true");
    await user.click(screen.getByRole("button", { name: "SAVE INCOME STATEMENT" }));
    expect(
      screen.getByRole("heading", { name: "Mandatory Disclosure of Accommodation" }),
    ).toBeInTheDocument();
  });

  it("handles Step 2 Accommodation save, Save/Submit modal, and Final Submit confirmation", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace initialStep="accommodation" />);

    await user.click(screen.getByRole("button", { name: "SAVE ACCOMMODATION DISCLOSURE" }));
    const choiceDialog = screen.getByRole("dialog", { name: "Continue filing" });
    expect(choiceDialog).toBeInTheDocument();

    // Open destructive confirmation modal — YES, SUBMIT must be disabled until Section 124 attestation is checked
    await user.click(within(choiceDialog).getByRole("button", { name: "SUBMIT RETURNS" }));
    const confirmDialog = screen.getByRole("dialog", { name: "Submit returns" });
    expect(confirmDialog).toBeInTheDocument();

    const submitBtn = within(confirmDialog).getByRole("button", { name: "YES, SUBMIT" });
    expect(submitBtn).toBeDisabled();

    // Check Section 124 attestation
    await user.click(within(confirmDialog).getByRole("checkbox"));
    expect(submitBtn).toBeEnabled();

    // Confirm final submit
    await user.click(submitBtn);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Return submission queued/i);
  });

  it("validates Tenant Rent Relief in Step 2, auto-invalidates on edit, and updates live NTAA 2026 review", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace initialStep="income-statement" />);

    // Enter ₦12,000,000 Trade business income -> Computed tax = ₦1,950,000.00
    await user.click(screen.getByRole("button", { name: "Trade business or profession" }));
    const tradeInput = screen.getByRole("textbox", { name: /Trade Business or Profession/i });
    await user.clear(tradeInput);
    await user.type(tradeInput, "12000000");

    const review = screen.getByRole("complementary", { name: "Returns review" });
    expect(within(review).getAllByText("1,950,000.00").length).toBeGreaterThanOrEqual(2);

    // Navigate to Step 2 Accommodation, switch to Tenant, upload receipt, validate ₦1,000,000 rent -> ₦200,000 pre-tax relief
    await user.click(screen.getByRole("button", { name: "Mandatory Accommodation Disclosure" }));
    await user.selectOptions(screen.getByLabelText(/Ownership Type/i), "Tenant");
    await user.type(screen.getByRole("textbox", { name: /Declared Annual Rent/i }), "1000000");
    await user.type(screen.getByRole("textbox", { name: /Rent Receipt Amount/i }), "1000000");

    const receiptInput = document.getElementById("acc-rent-receipt-upload") as HTMLInputElement;
    fireEvent.change(receiptInput, {
      target: { files: [new File(["%PDF-1.4"], "rent-2026.pdf", { type: "application/pdf" })] },
    });
    await user.click(screen.getByRole("button", { name: "VALIDATE RENT RECEIPT" }));

    // NTA §30(2)(a)(vi) Revised v2.0: ₦200,000 pre-tax rent relief reduces Chargeable Income from 12,000,000 to 11,800,000
    // Computed PIT & Net Assessment Balance drop from 1,950,000.00 to 1,914,000.00 (18% * 200,000 = 36,000 tax savings)
    expect(within(review).getByText("200,000.00")).toBeInTheDocument();
    expect(within(review).getByText("11,800,000.00")).toBeInTheDocument();
    expect(within(review).getAllByText("1,914,000.00").length).toBeGreaterThanOrEqual(2);

    // Editing Declared Annual Rent after validation immediately resets Rent Relief to 0.00
    await user.type(screen.getByRole("textbox", { name: /Declared Annual Rent/i }), "0");
    expect(within(review).getAllByText("1,950,000.00").length).toBeGreaterThanOrEqual(2);
  });

  it("requires employer name and document upload for Employment (PAYE at source -> ₦0 further PIT) and preserves negative credit + late penalties", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<ReturnsFilingWorkspace initialStep="income-statement" />);

    await user.click(screen.getByRole("button", { name: "Employment" }));
    const empInput = screen.getByRole("textbox", { name: /^Employment/i });
    await user.clear(empInput);
    await user.type(empInput, "12000000");

    // Included in Statutory Income and Exempt/Excluded, NOT subjected to further PIT
    const review = screen.getByRole("complementary", { name: "Returns review" });
    expect(within(review).getAllByText("12,000,000.00").length).toBeGreaterThanOrEqual(2);
    expect(within(review).getByText(/Net Assessment Balance/i).closest("div")).toHaveTextContent(
      "0.00",
    );

    // Clicking PROCEED without Employer Name & Supporting Document(s) blocks navigation with validation alerts
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByText("Enter employer name.")).toBeInTheDocument();
    expect(
      screen.getByText("Upload supporting PAYE / employment document(s) (PDF)."),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "INCOME" })).toHaveAttribute("aria-selected", "true");

    // Fill Employer Name & upload PDF document -> PROCEED advances to DEDUCTIONS and reveals Employment populated
    await user.type(screen.getByRole("textbox", { name: /Employer Name/i }), "Acme Nigeria Ltd");
    const docInput = document.getElementById(
      "employment-supporting-docs-entry-employment",
    ) as HTMLInputElement;
    fireEvent.change(docInput, {
      target: { files: [new File(["%PDF-1.4"], "paye-2026.pdf", { type: "application/pdf" })] },
    });
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByRole("tab", { name: "DEDUCTIONS" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      screen.getByRole("textbox", { name: /Employment \(Acme Nigeria Ltd\)/i }),
    ).toHaveValue("12,000,000.00");
    unmount();

    // Scenario C: 3M business income, 1.5M WHT, filed 2027-06-15 -> negative credit preserved + ₦200,000 late filing penalty
    render(<ReturnsFilingWorkspace initialFilingDate="2027-06-15" />);
    await user.click(screen.getByRole("button", { name: "Trade business or profession" }));
    const bizInput = screen.getByRole("textbox", { name: /Trade Business or Profession/i });
    await user.clear(bizInput);
    await user.type(bizInput, "3000000");

    await user.click(screen.getByRole("tab", { name: "WITHHELD TAXES" }));
    await user.click(screen.getByRole("button", { name: "WHT on Rent" }));
    const whtInput = screen.getByRole("textbox", { name: /WHT on Rent/i });
    await user.clear(whtInput);
    await user.type(whtInput, "1500000");

    const reviewLate = screen.getByRole("complementary", { name: "Returns review" });
    // Computed tax on 3M = 330,000; 330,000 - 1,500,000 = -1,170,000.00 credit preserved; 3m late filing penalty = 200,000.00
    expect(within(reviewLate).getByText("-1,170,000.00")).toBeInTheDocument();
    expect(within(reviewLate).getAllByText("200,000.00").length).toBeGreaterThanOrEqual(1);
  });

  it("renders Processing overlay cleanly", () => {
    render(
      <ReturnsFilingWorkspace initialStep="accommodation" initialOverlay="processing" />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/Please wait/i);
    expect(screen.getByRole("status")).toHaveTextContent(/We are processing your request/i);
  });

  it("switches Step 3 Support Staff tabs, Step 4 Assets, and Step 5 Reliefs PDF validation", async () => {
    const user = userEvent.setup();
    render(<ReturnsFilingWorkspace initialStep="support-staff" />);

    // Registered -> Unregistered tab
    expect(screen.getByRole("textbox", { name: /^Taxpayer ID$/i })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "unregistered" }));
    expect(screen.getByRole("textbox", { name: /Full name/i })).toBeInTheDocument();

    // Proceed to Step 4 Assets
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByRole("heading", { name: "Assets" })).toBeInTheDocument();

    // Proceed to Step 5 Reliefs
    await user.click(screen.getByRole("button", { name: "PROCEED" }));
    expect(screen.getByRole("button", { name: /LIFE ASSURANCE/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    // Reject non-PDF upload
    const fileInput = document.getElementById("relief-policy-doc-1") as HTMLInputElement;
    const badFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(screen.getByRole("alert")).toHaveTextContent("Only PDF files are accepted.");

    // Accept valid PDF upload
    const goodFile = new File(["%PDF-1.4"], "policy.pdf", { type: "application/pdf" });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("policy.pdf")).toBeInTheDocument();
  });
});
