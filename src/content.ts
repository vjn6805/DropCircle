export type Capability = {
  id: string;
  name: string;
  copy: string;
};

export const steps = [
  {
    id: "create",
    title: "Create a Circle",
    copy: "Name the room, pick how long it lives, and it exists. No install, no setup, no plan required to start.",
  },
  {
    id: "share",
    title: "Share the QR",
    copy: "Show the code on a projector, print it for a table, or send the room link in any chat.",
  },
  {
    id: "join",
    title: "Everyone joins",
    copy: "People scan with the camera they already have. They land in the room as guests, not accounts.",
  },
  {
    id: "share-and-collaborate",
    title: "Share and collaborate",
    copy: "Files, photos, links, notes and polls go into one place. Everyone sees the same room as it changes.",
  },
] as const;

export const capabilities: Capability[] = [
  {
    id: "files",
    name: "Files",
    copy: "Any format the room's storage allows — slides, spreadsheets, audio, archives.",
  },
  {
    id: "photos",
    name: "Photos and documents",
    copy: "Previews that open in the browser, not a folder you have to download first.",
  },
  {
    id: "links",
    name: "Links",
    copy: "Keep the tab you were about to paste into five different chats.",
  },
  {
    id: "notes",
    name: "Notes",
    copy: "One shared note the whole room can add to while the session is running.",
  },
  {
    id: "messages",
    name: "Messages",
    copy: "Short conversation, right next to the files it is about.",
  },
  {
    id: "polls",
    name: "Polls",
    copy: "Settle the next step without moving the group somewhere else.",
  },
  {
    id: "export",
    name: "ZIP export",
    copy: "Take the whole room with you before the timer runs out.",
  },
];

export const useCases = [
  {
    id: "classrooms",
    title: "Classrooms",
    copy: "Slides, reading links and the question everyone was too shy to ask, in one room. Close it when the lecture ends.",
    when: "one lecture",
  },
  {
    id: "group-projects",
    title: "Group projects",
    copy: "Split the work, drop the drafts, and settle the next meeting with a poll.",
    when: "four people, six weeks",
  },
  {
    id: "workshops",
    title: "Workshops",
    copy: "Hand out the exercise sheet, collect the photos, keep the questions in one thread.",
    when: "one afternoon",
  },
  {
    id: "events",
    title: "Events",
    copy: "The map, the schedule and the photos, shared while people are still in the room.",
    when: "a few hours",
  },
  {
    id: "friends",
    title: "Friends and gatherings",
    copy: "Trip photos, the dinner bill, the address everybody keeps asking for again.",
    when: "one evening",
  },
  {
    id: "travel",
    title: "Travel and group activities",
    copy: "Tickets, directions and the plan for tomorrow, in a place the whole group can find.",
    when: "the length of the trip",
  },
] as const;

export const privacyPrinciples = [
  {
    title: "Rooms end on their own",
    copy: "Every Circle carries an expiry. Free rooms are planned at two hours; longer rooms come with paid plans. When the timer ends, the room stops.",
  },
  {
    title: "Deletion, not archiving",
    copy: "The plan is to delete a room's files and messages after expiry, with no recycle bin and no quiet archive of your evening.",
  },
  {
    title: "Very little to know about you",
    copy: "Guests join with a name they choose. No contact list upload, no address book, no advertising profile built from your files.",
  },
  {
    title: "Guarded, not assumed",
    copy: "HTTPS everywhere, unguessable room tokens, upload validation and rate limits are part of the build — not a later patch.",
  },
] as const;

export const plans = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    cadence: "forever",
    summary: "For a class, a table or an evening.",
    features: [
      "5 participants per room",
      "250 MB room storage",
      "2-hour room expiry",
      "Files, notes, links, messages and polls",
    ],
    featured: false,
  },
  {
    id: "pro",
    name: "Circle Pro",
    price: "₹149",
    cadence: "per month",
    summary: "For workshops and working groups.",
    features: [
      "25 participants per room",
      "5 GB room storage",
      "Up to 24-hour expiry",
      "Password-protected rooms",
      "ZIP export of the room",
      "Custom room appearance",
    ],
    featured: true,
  },
  {
    id: "host",
    name: "Circle Host",
    price: "₹499",
    cadence: "per month",
    summary: "For people who run rooms often.",
    features: [
      "100 participants per room",
      "20 GB room storage",
      "Up to 7-day expiry",
      "Several rooms at once",
      "Branding and moderation tools",
      "Participation insights",
    ],
    featured: false,
  },
] as const;

export const faqs = [
  {
    q: "What is DropCircle?",
    a: "A temporary shared room for a group of people in the same place. You create a Circle, share its QR code, and everyone drops files, photos, links, notes and messages into it. When the room expires, it closes.",
    status: "Being built",
  },
  {
    q: "Do guests need to create accounts?",
    a: "No. Guests open the link or scan the code and join as guests with a name they choose. Only the person who creates a Circle will need an account when accounts ship.",
    status: "Planned",
  },
  {
    q: "Do guests need to install an application?",
    a: "No. DropCircle is designed to run in the browser on phones, tablets and computers. The camera app handles the scan, so nothing else is needed.",
    status: "Planned",
  },
  {
    q: "What can I share?",
    a: "Files, photos, PDFs, documents and presentations, plus links, notes, messages and polls. ZIP export of a whole room is planned for Circle Pro.",
    status: "Planned",
  },
  {
    q: "How long does a Circle remain active?",
    a: "Two hours on Free, up to 24 hours on Circle Pro and up to 7 days on Circle Host. The expiry is intended to start when the room is created, not when the last person leaves.",
    status: "Proposed",
  },
  {
    q: "Can I password-protect a Circle?",
    a: "Yes, on Circle Pro and Circle Host. Free rooms do not have a password; they rely on an unguessable room link and code.",
    status: "Planned",
  },
  {
    q: "What happens when a Circle expires?",
    a: "The room closes, the link and code stop working, and its files and messages are scheduled for deletion. There is no archive to browse afterwards.",
    status: "Planned",
  },
  {
    q: "Is DropCircle free?",
    a: "The Free plan is ₹0 and guests never pay to join. Circle Pro at ₹149 a month and Circle Host at ₹499 a month are proposed plans, not yet on sale.",
    status: "Proposed",
  },
] as const;
