import { ReturnsFilingWorkspace } from "@/features/returns/components/returns-filing-workspace";
import type { SupportStaffTab } from "@/features/returns/components/support-staff-step";
import type {
  FilingStepId,
  IncomeSubTabId,
  PilotFixtureMode,
  SubmissionOverlayState,
} from "@/features/returns/types";

interface FileReturnsPageProps {
  searchParams: Promise<{
    fixture?: string;
    step?: string;
    tab?: string;
    staffTab?: string;
    overlay?: string;
    year?: string;
    filingDate?: string;
  }>;
}

const VALID_FIXTURES = new Set<PilotFixtureMode>(["initial", "entries", "modal"]);
const VALID_STEPS = new Set<FilingStepId>([
  "income-statement",
  "accommodation",
  "support-staff",
  "assets",
  "reliefs",
]);
const VALID_TABS = new Set<IncomeSubTabId>([
  "income",
  "deductions",
  "adjustments",
  "withheld-taxes",
  "others",
]);
const VALID_STAFF_TABS = new Set<SupportStaffTab>(["registered", "unregistered"]);
const VALID_OVERLAYS = new Set<SubmissionOverlayState>([
  "none",
  "processing",
  "save-or-submit",
  "confirm-submit",
]);

export default async function FileReturnsPage({ searchParams }: FileReturnsPageProps) {
  const params = await searchParams;
  const fixtureMode: PilotFixtureMode =
    params.fixture && VALID_FIXTURES.has(params.fixture as PilotFixtureMode)
      ? (params.fixture as PilotFixtureMode)
      : "initial";
  const initialStep: FilingStepId =
    params.step && VALID_STEPS.has(params.step as FilingStepId)
      ? (params.step as FilingStepId)
      : "income-statement";
  const initialTab: IncomeSubTabId =
    params.tab && VALID_TABS.has(params.tab as IncomeSubTabId)
      ? (params.tab as IncomeSubTabId)
      : "income";
  const initialStaffTab: SupportStaffTab =
    params.staffTab && VALID_STAFF_TABS.has(params.staffTab as SupportStaffTab)
      ? (params.staffTab as SupportStaffTab)
      : "registered";
  const initialOverlay: SubmissionOverlayState =
    params.overlay && VALID_OVERLAYS.has(params.overlay as SubmissionOverlayState)
      ? (params.overlay as SubmissionOverlayState)
      : "none";

  return (
    <ReturnsFilingWorkspace
      fixtureMode={fixtureMode}
      initialStep={initialStep}
      initialTab={initialTab}
      initialStaffTab={initialStaffTab}
      initialOverlay={initialOverlay}
      initialYear={params.year}
      initialFilingDate={params.filingDate}
    />
  );
}
