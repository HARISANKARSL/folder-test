export interface ReligionConstant {
  id: string;
  code: string;
  name: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export const RELIGIONS: ReligionConstant[] = [
  {
    id: "e4f5e8d1-7f9e-8e0f-2e3f-a6b7c8d9e0f1",
    code: "HINDUISM",
    name: "Hinduism",
    description: "Hindu religion",
    displayOrder: 1,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "f5e6e9d2-8e0f-9f1e-3f4e-b7c8d9e0f1a2",
    code: "ISLAM",
    name: "Islam",
    description: "Islamic religion",
    displayOrder: 2,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "a6f7e0d3-9f1e-0e2f-4e5f-c8d9e0f1a2b3",
    code: "CHRISTIANITY",
    name: "Christianity",
    description: "Christian religion",
    displayOrder: 3,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "b7e8f1d4-0e2f-1f3e-5f6e-d9e0f1a2b3c4",
    code: "SIKHISM",
    name: "Sikhism",
    description: "Sikh religion",
    displayOrder: 4,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "c8f9e2d5-1f3e-2e4f-6e7f-e0f1a2b3c4d5",
    code: "BUDDHISM",
    name: "Buddhism",
    description: "Buddhist religion",
    displayOrder: 5,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "d9e0f3d6-2e4f-3f5e-7f8e-f1a2b3c4d5e6",
    code: "JAINISM",
    name: "Jainism",
    description: "Jain religion",
    displayOrder: 6,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "e0f1e4d7-3f5e-4e6f-8e9f-a2b3c4d5e6f7",
    code: "ZOROASTRIANISM",
    name: "Zoroastrianism",
    description: "Zoroastrian religion",
    displayOrder: 7,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "f1e2f5d8-4e6f-5f7e-9e0f-b3c4d5e6f7a8",
    code: "JUDAISM",
    name: "Judaism",
    description: "Jewish religion",
    displayOrder: 8,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "a2f3e6d9-5f7e-6e8f-0f1e-c4d5e6f7a8b9",
    code: "ATHEISM",
    name: "Atheism",
    description: "No religious belief",
    displayOrder: 9,
    isActive: true,
    isDefault: false,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  },
  {
    id: "b3f4e7d0-6e8f-7f9e-1f2e-d5e6f7a8b9c0",
    code: "OTHER",
    name: "Other",
    description: "Other religion",
    displayOrder: 10,
    isActive: true,
    isDefault: true,
    createdAt: "2025-09-18T14:43:24.778453",
    updatedAt: "2025-09-18T14:43:24.778453"
  }
];