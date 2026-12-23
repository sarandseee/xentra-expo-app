import { demoAccount } from "./demoAccount";
export const employee = {
  name: "Saravanan.D",
  photoUri: "https://i.pravatar.cc/160?img=12",
  role: "Senior Software Engineer",
  employeeId: "XEN-001",
  department: "Engineering",
  manager: "Department Head",
  email: demoAccount.email,
  phone: "+91 90000 00000",
  address: "Sample office address",
};
export const documents = [
  {
    id: "1",
    name: "Employment agreement.pdf",
    category: "Employment",
    sizeKB: 248,
    updatedAt: "2026-11-01",
  },
  {
    id: "2",
    name: "Identity document.pdf",
    category: "Identity",
    sizeKB: 124,
    updatedAt: "2026-10-25",
  },
  {
    id: "3",
    name: "Education certificate.pdf",
    category: "Education",
    sizeKB: 376,
    updatedAt: "2026-10-12",
  },
  {
    id: "4",
    name: "Bank account details.pdf",
    category: "Banking",
    sizeKB: 98,
    updatedAt: "2026-10-04",
  },
];
export const requirements = [
  "Must be onboarded by your company",
  "Must be added as an employee by Admin through Xentra People",
  "Must be authenticated by the Admin",
  "Must have a valid company invitation or access details",
  "Must use the registered email/phone number provided to the company",
  "Account must be activated by the company",
  "Company access must be active",
];
export const sounds = [
  {
    id: "sparkle",
    name: "Sparkle Alert",
    description: "Gentle sparkle chime tone",
    source: require("../../assets/sounds/sparkle.wav"),
  },
  {
    id: "copper",
    name: "Copper Chime",
    description: "Soft metallic chime alert",
    source: require("../../assets/sounds/copper.wav"),
  },
  {
    id: "crystal",
    name: "Crystal Ring",
    description: "Bright crystal ring notification",
    source: require("../../assets/sounds/crystal.wav"),
  },
  {
    id: "jiggle",
    name: "Jiggle Tone",
    description: "Playful jiggle notification",
    source: require("../../assets/sounds/jiggle.wav"),
  },
  {
    id: "wave",
    name: "Ocean Wave",
    description: "Smooth wave notification bell",
    source: require("../../assets/sounds/wave.wav"),
  },
  {
    id: "weave",
    name: "Weave Bell",
    description: "Clean weave bell tone",
    source: require("../../assets/sounds/weave.wav"),
  },
];
