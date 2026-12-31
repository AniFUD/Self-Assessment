export interface TaxReturnRecord {
  id: string;
  year: string;
  referenceId: string;
  createdDate: string;
  createdTime: string;
  updatedDate: string;
  totalIncome: number;
  totalExpenses: number;
  status: "draft" | "submitted";
}

export const RETURNS_LIST_FIXTURE: readonly TaxReturnRecord[] = [
  {
    id: "ret-2025-004",
    year: "2025",
    referenceId: "RE-IN8472619-2025-004",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 8450000,
    totalExpenses: 8450000,
    status: "draft",
  },
  {
    id: "ret-2024-007",
    year: "2024",
    referenceId: "RE-IN3057482-2024-007",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 11275500,
    totalExpenses: 11275500,
    status: "draft",
  },
  {
    id: "ret-2023-001",
    year: "2023",
    referenceId: "RE-IN6914305-2023-001",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 9680250,
    totalExpenses: 9680250,
    status: "draft",
  },
  {
    id: "ret-2022-009",
    year: "2022",
    referenceId: "RE-IN5281764-2022-009",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 13425000,
    totalExpenses: 13425000,
    status: "draft",
  },
  {
    id: "ret-2021-003",
    year: "2021",
    referenceId: "RE-IN1749036-2021-003",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 15780600,
    totalExpenses: 15780600,
    status: "draft",
  },
  {
    id: "ret-2020-006",
    year: "2020",
    referenceId: "RE-IN9368251-2020-006",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 16540284,
    totalExpenses: 16540284,
    status: "draft",
  },
  {
    id: "ret-2019-008",
    year: "2019",
    referenceId: "RE-IN4026178-2019-008",
    createdDate: "16 Mar 2025",
    createdTime: "11:20AM",
    updatedDate: "16 Mar 2025",
    totalIncome: 16540284,
    totalExpenses: 16540284,
    status: "draft",
  },
];
