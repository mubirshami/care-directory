import bcrypt from "bcryptjs";

import { Prisma, PrismaClient } from "../lib/generated/prisma/client";
import { extractResource } from "../lib/survey/to-resource";
import { type Answers, type SurveyDefinition } from "../lib/survey/types";

const db = new PrismaClient();

const SURVEY_ID = "care-directory-survey";

const CATEGORIES = [
  "Urgent Care",
  "Primary Care",
  "Specialists",
  "Behavioral Health & Substance Use",
  "Aging & Senior Services",
];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "District of Columbia",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
];

const TIME_ZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
];

const WAIT_TIMES = [
  "Under 15 minutes",
  "15 to 30 minutes",
  "30 to 60 minutes",
  "Over 60 minutes",
];

const definition: SurveyDefinition = {
  sections: [
    {
      id: "practice",
      title: "Practice and Provider Information",
      fields: [
        {
          id: "practiceName",
          type: "text",
          label: "Practice Name",
          required: true,
          role: "name",
        },
        {
          id: "providerName",
          type: "text",
          label: "Provider Name",
          required: true,
        },
        {
          id: "providerGender",
          type: "radio",
          label: "Provider Gender, for individual providers only",
          helper:
            "Choose N/A for a facility or organization (not an individual provider).",
          required: true,
          options: ["Female", "Male", "Prefer not to say"],
          allowOther: true,
          allowNa: true,
        },
        {
          id: "categories",
          type: "checkboxes",
          label: "Practice/Provider Category, select all that apply",
          required: true,
          options: CATEGORIES,
          role: "category",
        },
        {
          id: "specialties",
          type: "checkboxes",
          label: "Specialty, select all that apply",
          required: false,
          options: [
            "Allergy and Immunology",
            "Cardiology (Heart)",
            "Dermatology (Skin)",
            "Endocrinology (Diabetes and Hormones)",
            "Gastroenterology (Digestive Health)",
            "General Surgery",
            "Hematology (Blood Disorders)",
            "Infectious Disease",
            "Nephrology (Kidneys)",
            "Neurology",
            "OB/GYN (Obstetrics and Gynecology)",
            "Oncology (Cancer)",
            "Ophthalmology (Eye Care)",
            "Orthopedics (Bones and Joints)",
            "Otolaryngology / ENT (Ear, Nose and Throat)",
            "Pain Management",
            "Physical Medicine and Rehabilitation",
            "Pulmonology (Lungs)",
            "Rheumatology",
            "Sleep Medicine",
            "Sports Medicine",
            "Urology",
          ],
          allowOther: true,
          role: "specialties",
        },
        {
          id: "street",
          type: "text",
          label: "Street Address",
          required: true,
          role: "street",
        },
        {
          id: "city",
          type: "text",
          label: "City",
          required: true,
          role: "city",
        },
        {
          id: "state",
          type: "select",
          label: "State",
          required: true,
          options: STATES,
          role: "state",
        },
        {
          id: "zip",
          type: "zip",
          label: "ZIP Code",
          placeholder: "12345",
          required: true,
          role: "zip",
        },
        {
          id: "phone",
          type: "phone",
          label: "Main Phone Number",
          placeholder: "555-0100",
          required: true,
          role: "phone",
        },
        {
          id: "websiteUrl",
          type: "url",
          label: "Website",
          placeholder: "https://",
          required: true,
          allowNa: true,
          role: "website",
        },
        {
          id: "hoursStartDay",
          type: "select",
          label: "Office Hours Start Day",
          required: true,
          options: DAYS,
          role: "hoursStartDay",
        },
        {
          id: "hoursEndDay",
          type: "select",
          label: "Office Hours End Day",
          required: true,
          options: DAYS,
          role: "hoursEndDay",
        },
        {
          id: "hoursStartTime",
          type: "time",
          label: "Office Hours Start Time",
          required: true,
          role: "hoursOpen",
        },
        {
          id: "hoursEndTime",
          type: "time",
          label: "Office Hours End Time",
          required: true,
          role: "hoursClose",
        },
        {
          id: "timeZone",
          type: "select",
          label: "Time Zone",
          required: true,
          options: TIME_ZONES,
          role: "timeZone",
        },
        {
          id: "ageRange",
          type: "checkboxes",
          label: "Age/Age Range of Patients Served",
          required: true,
          options: [
            "Children Under 5",
            "Children 5+",
            "Adolescents",
            "Adults",
            "Older Adults",
            "All Ages",
          ],
          allowOther: true,
          allowNa: true,
          role: "ageRange",
        },
      ],
    },
    {
      id: "appointments",
      title: "New Patients and Appointments",
      fields: [
        {
          id: "acceptingNewPatients",
          type: "select",
          label: "Are you currently accepting new patients?",
          required: true,
          options: ["Yes", "No"],
          allowOther: true,
        },
        {
          id: "newPatientAvailability",
          type: "select",
          label:
            "What is your typical availability for a new-patient appointment?",
          required: true,
          options: [
            "Same week",
            "1 to 2 weeks",
            "2 to 4 weeks",
            "More than 1 month",
          ],
          allowNa: true,
        },
        {
          id: "sameDayAppointments",
          type: "select",
          label: "Do you offer same-day appointments for established patients?",
          required: true,
          options: ["Yes", "No", "Sometimes"],
        },
        {
          id: "onlineScheduling",
          type: "select",
          label: "Do you offer online appointment scheduling?",
          required: true,
          options: ["Yes", "No"],
        },
        {
          id: "waitTime",
          type: "select",
          label: "Average Waiting Time",
          required: false,
          options: WAIT_TIMES,
          role: "waitTime",
        },
      ],
    },
    {
      id: "insurance",
      title: "Insurance",
      fields: [
        {
          id: "insurancePlans",
          type: "checkboxes",
          label: "Which insurance plans do you accept? Select all that apply.",
          required: true,
          options: [
            "Aetna",
            "Blue Cross Blue Shield",
            "CareFirst BlueCross BlueShield",
            "Cigna",
            "Humana",
            "Kaiser Permanente",
            "Medicare",
            "Medicaid",
            "UnitedHealthcare",
            "TRICARE",
          ],
          allowOther: true,
          allowNa: true,
        },
      ],
    },
    {
      id: "languages",
      title: "Languages",
      fields: [
        {
          id: "languages",
          type: "checkboxes",
          label:
            "Which languages are available to patients at your practice? Select all that apply.",
          required: true,
          options: ["English", "Spanish", "Korean", "Chinese", "French"],
          allowOther: true,
          allowNa: true,
        },
      ],
    },
    {
      id: "services",
      title: "Services and Capabilities",
      fields: [
        {
          id: "services",
          type: "checkboxes",
          label:
            "Which services or capabilities are available through your practice? Select all that apply.",
          required: true,
          options: [
            "Women's Health",
            "Men's Health",
            "Chronic Disease Management",
            "X-ray on site",
            "Laboratory on site",
            "Geriatrics",
            "Pediatrics",
            "Adolescents",
            "Medicare Annual Wellness Visits",
            "Preventive Screenings",
            "Telehealth",
            "Care Coordination",
          ],
          allowOther: true,
          allowNa: true,
        },
      ],
    },
    {
      id: "additional",
      title: "Additional Information",
      fields: [
        {
          id: "additionalInfo",
          type: "textarea",
          label:
            "Is there anything else about your practice, providers, or services that you would like us to know?",
          required: true,
          maxWords: 250,
          allowNa: true,
          role: "description",
        },
      ],
    },
  ],
};

type Sample = {
  name: string;
  provider: string;
  gender: string;
  categories: string[];
  specialties?: string[];
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  timeZone: string;
  ageRange?: string[];
  start?: string;
  end?: string;
  open?: string;
  close?: string;
};

const samples: Sample[] = [
  {
    name: "Riverside Family Clinic",
    provider: "Dr. Jamie Carter",
    gender: "Female",
    categories: ["Primary Care"],
    city: "Austin",
    state: "Texas",
    zip: "78701",
    lat: 30.2672,
    lng: -97.7431,
    timeZone: "America/Chicago",
  },
  {
    name: "Maple Grove Specialists",
    provider: "Dr. Morgan Ellis",
    gender: "Male",
    categories: ["Specialists"],
    specialties: ["Cardiology (Heart)", "Neurology"],
    city: "Austin",
    state: "Texas",
    zip: "78704",
    lat: 30.2449,
    lng: -97.7695,
    timeZone: "America/Chicago",
    ageRange: ["Adults", "Older Adults"],
    open: "09:00",
    close: "16:00",
  },
  {
    name: "Northside Counseling Center",
    provider: "Northside Care Team",
    gender: "N/A",
    categories: ["Behavioral Health & Substance Use"],
    city: "Dallas",
    state: "Texas",
    zip: "75201",
    lat: 32.7767,
    lng: -96.797,
    timeZone: "America/Chicago",
    ageRange: ["Adolescents", "Adults"],
  },
  {
    name: "Bright Steps Pediatric Care",
    provider: "Dr. Riley Nguyen",
    gender: "Female",
    categories: ["Primary Care"],
    city: "Houston",
    state: "Texas",
    zip: "77002",
    lat: 29.7604,
    lng: -95.3698,
    timeZone: "America/Chicago",
    ageRange: ["Children Under 5", "Children 5+", "Adolescents"],
  },
  {
    name: "QuickCare Urgent Care",
    provider: "QuickCare Medical Staff",
    gender: "N/A",
    categories: ["Urgent Care"],
    city: "San Antonio",
    state: "Texas",
    zip: "78205",
    lat: 29.4241,
    lng: -98.4936,
    timeZone: "America/Chicago",
    start: "Monday",
    end: "Sunday",
    open: "00:00",
    close: "23:59",
  },
  {
    name: "Harbor Senior Wellness",
    provider: "Dr. Casey Brooks",
    gender: "Prefer not to say",
    categories: ["Aging & Senior Services", "Primary Care"],
    city: "Denver",
    state: "Colorado",
    zip: "80202",
    lat: 39.7392,
    lng: -104.9903,
    timeZone: "America/Denver",
    ageRange: ["Older Adults"],
  },
  {
    name: "Oakview Primary Care",
    provider: "Dr. Taylor Price",
    gender: "Male",
    categories: ["Primary Care"],
    city: "Denver",
    state: "Colorado",
    zip: "80205",
    lat: 39.7589,
    lng: -104.9707,
    timeZone: "America/Denver",
  },
  {
    name: "Lakeshore Recovery Center",
    provider: "Lakeshore Clinical Team",
    gender: "N/A",
    categories: ["Behavioral Health & Substance Use"],
    city: "Chicago",
    state: "Illinois",
    zip: "60601",
    lat: 41.8781,
    lng: -87.6298,
    timeZone: "America/Chicago",
    ageRange: ["Adults"],
  },
  {
    name: "Sunrise Orthopedic Group",
    provider: "Dr. Avery Patel",
    gender: "Female",
    categories: ["Specialists"],
    specialties: ["Orthopedics (Bones and Joints)", "Sports Medicine"],
    city: "Phoenix",
    state: "Arizona",
    zip: "85004",
    lat: 33.4484,
    lng: -112.074,
    timeZone: "America/Phoenix",
  },
  {
    name: "CityLine Weekend Urgent Care",
    provider: "CityLine Medical Staff",
    gender: "N/A",
    categories: ["Urgent Care"],
    city: "Seattle",
    state: "Washington",
    zip: "98101",
    lat: 47.6062,
    lng: -122.3321,
    timeZone: "America/Los_Angeles",
    start: "Saturday",
    end: "Sunday",
    open: "09:00",
    close: "17:00",
  },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password)
    throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD.");

  const admin = await db.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: process.env.SEED_ADMIN_NAME?.trim() || "Admin",
      passwordHash: await bcrypt.hash(password, 12),
      role: "OWNER",
    },
  });

  for (const name of CATEGORIES) {
    await db.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  await db.survey.upsert({
    where: { id: SURVEY_ID },
    update: {},
    create: {
      id: SURVEY_ID,
      title: "Practice and Provider Information",
      introText: [
        "The Care Directory collects current information about medical practices and the services they offer. If several providers work at one location, please ask each provider to complete their own survey.",
        "Submission deadline: Friday, 29 January 2027.",
        "Questions? Contact Jordan Lee, Directory Coordinator, at jordan.lee@example.com.",
      ].join("\n\n"),
      closingMessage:
        "Thank you for sharing your practice information. Our team will review it before it appears in the directory.",
      termsText:
        "By submitting this survey, you confirm that you are authorised to provide this information and that it is accurate to the best of your knowledge. The directory owner may review, verify, edit or exclude any information submitted. Submitting this survey does not guarantee publication.",
      status: "PUBLISHED",
    },
  });

  const version = await db.surveyVersion.upsert({
    where: {
      surveyId_versionNumber: { surveyId: SURVEY_ID, versionNumber: 1 },
    },
    update: {},
    create: {
      surveyId: SURVEY_ID,
      versionNumber: 1,
      definition: definition as Prisma.InputJsonValue,
    },
  });
  await db.survey.update({
    where: { id: SURVEY_ID },
    data: { currentVersionId: version.id },
  });

  for (const [index, sample] of samples.entries()) {
    const answers: Answers = {
      practiceName: sample.name,
      providerName: sample.provider,
      providerGender: sample.gender,
      categories: sample.categories,
      specialties: sample.specialties ?? [],
      street: `${100 + index * 7} Example Street`,
      city: sample.city,
      state: sample.state,
      zip: sample.zip,
      phone: `555-01${String(index).padStart(2, "0")}`,
      websiteUrl: `https://example.org/${sample.name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
      hoursStartDay: sample.start ?? "Monday",
      hoursEndDay: sample.end ?? "Friday",
      hoursStartTime: sample.open ?? "08:00",
      hoursEndTime: sample.close ?? "17:00",
      timeZone: sample.timeZone,
      ageRange: sample.ageRange ?? ["All Ages"],
      acceptingNewPatients: "Yes",
      newPatientAvailability: "1 to 2 weeks",
      sameDayAppointments: "Sometimes",
      onlineScheduling: "Yes",
      waitTime: WAIT_TIMES[index % WAIT_TIMES.length],
      insurancePlans: ["Aetna", "Medicare", "Medicaid"],
      languages: ["English", "Spanish"],
      services: ["Preventive Screenings", "Telehealth"],
      additionalInfo: `${sample.name} offers friendly, affordable care to the ${sample.city} community.`,
    };

    const extracted = extractResource(definition, answers);
    if (!extracted) continue;

    const response = await db.surveyResponse.upsert({
      where: { id: `seed-response-${index}` },
      update: {},
      create: {
        id: `seed-response-${index}`,
        surveyVersionId: version.id,
        answers,
        submitterLabel: sample.name,
        status: "APPROVED",
        reviewerId: admin.id,
        reviewedAt: new Date(),
      },
    });

    await db.resource.upsert({
      where: { sourceResponseId: response.id },
      update: {},
      create: {
        ...extracted.fields,
        latitude: sample.lat,
        longitude: sample.lng,
        sourceResponse: { connect: { id: response.id } },
        categories: {
          connectOrCreate: extracted.categories.map((name) => ({
            where: { name },
            create: { name },
          })),
        },
      },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
