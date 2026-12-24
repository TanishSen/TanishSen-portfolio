import type { Photo, Story } from "./types";

const photo = (name: string, width: number, height: number, alt: string, caption?: string): Photo => ({
  src: `/stories/cardiogram/${name}.webp`,
  width,
  height,
  alt,
  caption,
});

/** The facts come from the team's build guide, the two posts and the code of the dashboard. */
export const cardiogram: Story = {
  slug: "cardiogram",
  title: "Cardiogram",
  tagline: "A heart monitor we started building on a train",
  summary:
    "Cardiogram is a small ECG recorder you wear on a strap. Four of us built it for TechSprint 2025, a 48-hour hackathon, where it came 6th of more than 80 teams.",
  when: "May 2025",
  where: "Graphic Era University, Dehradun",
  team: [
    { name: "Jaagrav Seal", did: "device and firmware" },
    { name: "Arpan Das", did: "app" },
    { name: "Protyasish Majumder", did: "dashboard and database" },
    { name: "Tanish Sen", did: "dashboard and database" },
  ],
  part: "The web side, together with Protyasish: the dashboard a doctor sees, and the database behind it.",
  cover: photo(
    "train",
    1600,
    1200,
    "Seen from the bunk above: three of the team next to each other on a train seat, each with a laptop open.",
  ),
  detail: photo("worn", 1151, 1536, "The white Cardiogram device on a chest strap, with a yellow, a red and a green electrode lead."),
  postsTitle: "The Makers of the Parts Noticed",
  drawing: "heartbeat",
  posts: [
    {
      by: "Seeed Studio",
      who: "They make the board inside it",
      quote: "Cardiogram shows how far innovation can go when driven by purpose, teamwork, and a dash of hackathon hustle!",
      where: "LinkedIn",
      href: "https://www.linkedin.com/feed/update/urn:li:activity:7329144572788269056/",
    },
    {
      by: "Upside Down Labs",
      who: "They make the sensor",
      quote:
        "It’s incredibly rewarding to see such innovative applications of our BioAmp Hardware in the hands of talented young engineers.",
      where: "LinkedIn",
      href: "https://www.linkedin.com/posts/upsidedownlabs-ecg-ecgmonitor-activity-7328458269583204357-22ha/",
    },
  ],
  chapters: [
    {
      title: "Four Laptops on a Train",
      text: [
        "The hackathon was in Dehradun and we were in Kolkata, so we started on the way. The board and the sensor lay on the folding table, the app took shape on the seats, and other passengers came to ask what we were making through the night.",
      ],
      photos: [
        photo(
          "wires",
          960,
          400,
          "A breadboard with a small circuit board and colored wires on the folding table of a train, next to a laptop.",
          "The first version, somewhere between Kolkata and Dehradun",
        ),
      ],
    },
    {
      id: "problem",
      title: "Wear It and Forget It",
      text: [
        "Counting your steps takes no effort. We wanted the same for your heart.",
        "Cardiogram sits on a strap around the chest. You start a session on the phone, it records for 30 seconds while the curve moves on the screen, and then you get a report you can share with a doctor.",
      ],
      photos: [
        photo(
          "app",
          1800,
          1148,
          "Three screens of the iPhone app: the start screen, a live ECG at 107 beats per minute, and a session report.",
          "The app, drawn and built in SwiftUI by Arpan",
        ),
      ],
    },
    {
      id: "how",
      title: "What Is Inside",
      text: ["Four parts and a switch. Jaagrav opened Autodesk Fusion for the first time to draw the shell, and the first print fitted."],
      photos: [],
      parts: {
        photo: photo(
          "inside",
          886,
          632,
          "A drawing of the device taken apart: the lid, a circuit board, the sensor board, a battery and the base.",
        ),
        list: [
          { name: "Shell", text: "3D printed the day before the train left", at: 0.27 },
          { name: "XIAO ESP32C3", text: "Reads the sensor and sends the curve over Bluetooth", at: 0.45 },
          { name: "Heart BioAmp Candy", text: "Picks up the signal of the heart", at: 0.56 },
          { name: "Battery", text: "500 mAh, behind the switch", at: 0.67 },
        ],
      },
    },
    {
      title: "Something for the Doctor",
      text: [
        "Protyasish and I built the web side during the 48 hours. Each session goes to a Supabase database, and a dashboard in React shows it to the person who has to read it.",
      ],
      photos: [
        photo(
          "dashboard",
          1710,
          1066,
          "The Cardiogram dashboard with a heart curve, 68 beats per minute and cards for more values.",
          "An early version. The blood pressure in it is not a measurement: the device only records the ECG",
        ),
        photo(
          "desk",
          1600,
          900,
          "Table 20 at the hackathon: code for the dashboard on a laptop, more laptops, a glue gun and loose wires.",
          "Table 20, somewhere in the 48 hours",
        ),
      ],
    },
    {
      id: "hard",
      title: "The Hard Part Was Noise",
      text: [
        "A heartbeat is a very small signal. The board’s own power supply and radio disturb it, and so do tense muscles or a laptop charger nearby. A filter from Upside Down Labs made the curve cleaner, but not clean.",
        "The live curve also lagged, until we plugged in the antenna. It is a prototype, not a medical device.",
      ],
      photos: [
        photo(
          "table",
          1280,
          960,
          "The table at night: the dashboard on a laptop, the app on a phone and the device between them.",
          "Device, app and dashboard, working together",
        ),
      ],
    },
    {
      id: "visit",
      title: "A Sunday at Sunfox",
      text: [
        "In Dehradun we met Rajat Jain, the founder of Sunfox. The company makes Spandan, a portable ECG device that was on Shark Tank India. Rajat once studied at Graphic Era, the university that hosted us.",
        "We showed what we were building and were invited to the office. It was a Sunday, and we still got the full tour, and hours of advice on our idea. We left with a much clearer picture of what we can build.",
      ],
      photos: [
        photo(
          "sunfox",
          1002,
          648,
          "A selfie of five people in an office, with the signs of Sunfox behind them.",
          "At Sunfox in Dehradun. The writing is mirrored because it is a selfie",
        ),
      ],
    },
    {
      title: "Sixth of More Than 80 Teams",
      text: ["We did not win. We came sixth, and Jaagrav and Arpan took home two presentation awards."],
      photos: [
        photo(
          "team",
          1800,
          1350,
          "The four of us at table 20 behind the sign Boolean Bits, with the festival hall behind us.",
          "Boolean Bits, at the end",
        ),
      ],
    },
  ],
  strip: [
    photo("venue", 1280, 960, "The hall of the university: rows of empty chairs under strings of colored flags."),
    photo("sign", 960, 1280, "The sign Boolean Bits on a red tablecloth between two drink cans, under the glass roof."),
    photo("strap", 1160, 430, "The device with its strap and leads on top of a laptop."),
    photo("cards", 960, 1280, "A tall house of Uno cards on the hackathon table."),
    photo("battery", 1800, 1350, "The small battery, wired with clips to a cut charging cable."),
    photo("device", 960, 1280, "A phone taking a picture of the device with its leads laid out in a circle."),
    photo("night", 900, 900, "The campus at night, with large letters that say I love GEU."),
  ],
  links: [
    { label: "Build guide on Instructables", href: "https://www.instructables.com/Cardiogram-a-Portable-ECG-Device-for-Daily-Use-on-/" },
    { label: "Dashboard with sample data", href: "https://cardiogram-web.vercel.app" },
    { label: "Code of the dashboard", href: "https://github.com/TanishSen/Cardiogram-Web" },
  ],
  search: {
    title: "Cardiogram: a wearable ECG built on a train | Tanish Sen",
    description:
      "How four students built Cardiogram, a wearable ECG recorder, on a train and in 48 hours at TechSprint 2025. 6th of more than 80 teams, and shared by Seeed Studio and Upside Down Labs.",
  },
  updated: "2026-12-24",
};
