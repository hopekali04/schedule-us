// Resets the local Firebase emulators to a known set of sample data.
import admin from "firebase-admin";

const { FIRESTORE_EMULATOR_HOST: dbHost, FIREBASE_AUTH_EMULATOR_HOST: authHost } = process.env;
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

// This script wipes the database first, so refuse to run against anything real.
if (!dbHost || !authHost || !projectId?.startsWith("demo-")) {
  console.error("Refusing to seed: emulator hosts and a demo- project are required. Use `pnpm seed`.");
  process.exit(1);
}

const resets = await Promise.all([
  fetch(`http://${dbHost}/emulator/v1/projects/${projectId}/databases/(default)/documents`, { method: "DELETE" }),
  fetch(`http://${authHost}/emulator/v1/projects/${projectId}/accounts`, { method: "DELETE" }),
]);
if (!resets.every((reset) => reset.ok)) {
  console.error("Could not clear the emulators, so nothing was seeded.");
  process.exit(1);
}

admin.initializeApp({ projectId });
const db = admin.firestore();
const auth = admin.auth();

const DAY = 24 * 60 * 60 * 1000;
const today = new Date(new Date().toISOString().slice(0, 10));
const day = (offset) => new Date(today.getTime() + offset * DAY);
const stamps = (offset = 0) => ({ createdAt: day(offset), updatedAt: day(offset), deletedAt: null });

const PASSWORD = "demo-password";
const people = [
  { uid: "demo", email: "demo@example.com", firstName: "Thoko", lastName: "Banda" },
  { uid: "chisomo", email: "chisomo@example.com", firstName: "Chisomo", lastName: "Phiri" },
  { uid: "outsider", email: "outsider@example.com", firstName: "Madalitso", lastName: "Mwale" },
];

const batch = db.batch();

for (const { uid, email, firstName, lastName } of people) {
  await auth.createUser({ uid, email, password: PASSWORD, emailVerified: true });
  batch.set(db.doc(`users/${uid}`), { email, firstName, lastName, isActive: true, ...stamps(-90) });
  batch.set(db.doc(`groups/${uid}-self`), {
    name: "<self>", description: "Personal goals for this user.", createdBy: uid, ...stamps(-90),
  });
  batch.set(db.doc(`group_members/${uid}-self`), { userId: uid, groupId: `${uid}-self`, ...stamps(-90) });
}

batch.set(db.doc("groups/studio"), {
  name: "Studio launch", description: "Everything we need to open by mid-year.", createdBy: "demo", ...stamps(-60),
});
for (const userId of ["demo", "chisomo"]) {
  batch.set(db.doc(`group_members/studio-${userId}`), { userId, groupId: "studio", ...stamps(-60) });
}

const categories = [
  { id: "work", name: "Work", color: "#0077c5", description: "Client and studio work" },
  { id: "health", name: "Health", color: "#2ca01c", description: "Training, sleep and check-ups" },
  { id: "money", name: "Money", color: "#b25e09", description: "Savings and budgeting" },
  { id: "learning", name: "Learning", color: "#8a3fa0", description: "" },
];
for (const { id, ...category } of categories) {
  batch.set(db.doc(`categories/${id}`), { ...category, userId: "demo", ...stamps(-80) });
}
batch.set(db.doc("categories/travel"), {
  name: "Travel", color: "#00819c", description: "", userId: "demo", ...stamps(-80), deletedAt: day(-3),
});

// steps: [description, daysAgoCompleted | null]
const goals = [
  { id: "lease", name: "Sign the studio lease", groupId: "studio", categoryId: "work", from: -40, to: -2,
    steps: [["Shortlist three spaces", 30], ["Visit each one", 18], ["Negotiate the deposit", null], ["Sign and pay", null]] },
  { id: "website", name: "Publish the studio website", groupId: "studio", categoryId: "work", from: -30, to: 5,
    description: "One page is enough for launch: what we do, recent work, how to book.",
    steps: [["Write the copy", 12], ["Pick 8 project photos", 6], ["Build the page", 2], ["Connect the domain", null]] },
  { id: "tax", name: "File the annual tax return", groupId: "demo-self", categoryId: "money", from: -20, to: 9,
    steps: [["Collect bank statements", null], ["Reconcile invoices", null], ["Submit the return", null]] },
  { id: "run", name: "Run a half marathon", groupId: "demo-self", categoryId: "health", from: -25, to: 120,
    description: "Lake Malawi half, sub 2:10.",
    steps: [["Run 5 km without stopping", 20], ["Run 10 km", 4], ["Run 15 km", null], ["Run 18 km", null], ["Race day", null]] },
  { id: "fund", name: "Save a three-month emergency fund", groupId: "demo-self", categoryId: "money", from: -60, to: 300,
    steps: [["Open a separate account", 50], ["Save month one", 22], ["Save month two", null], ["Save month three", null]] },
  { id: "chichewa", name: "Read 12 books", groupId: "demo-self", categoryId: "learning", from: 0, to: 364, steps: [] },
  { id: "opening", name: "Hold the opening event", groupId: "studio", categoryId: null, from: 60, to: 165,
    steps: [["Set a date", null], ["Book catering", null], ["Send invitations", null]] },
  { id: "logo", name: "Finalise the logo", groupId: "studio", categoryId: "work", from: -55, to: -20, done: 24,
    steps: [["Brief the designer", 48], ["Pick a direction", 35], ["Export final files", 24]] },
];
for (const { id, from, to, steps, done, ...goal } of goals) {
  batch.set(db.doc(`goals/${id}`), {
    description: "", ...goal, startAt: day(from), endAt: day(to),
    isCompleted: done !== undefined, isClosed: false,
    completedAt: done !== undefined ? day(-done) : null, ...stamps(from),
  });
  steps.forEach(([description, ago], index) => {
    batch.set(db.doc(`goal_steps/${id}-${index + 1}`), {
      goalId: id, description, stepNumber: index + 1, isCompleted: ago !== null,
      completedAt: ago !== null ? day(-ago) : null, ...stamps(from),
    });
  });
}

[
  ["chisomo", "Chisomo Phiri", "The landlord came back at two months' deposit.", -26],
  ["demo", "Thoko Banda", "That works. Can you ask for the keys a week early?", -25],
  ["chisomo", "Chisomo Phiri", "Asked. Should hear by Friday.", -2],
].forEach(([userId, userDisplayName, message, hours], index) => {
  const at = new Date(Date.now() + hours * 60 * 60 * 1000);
  batch.set(db.doc(`chat_messages/m${index}`), {
    groupId: "studio", userId, userDisplayName, message, createdAt: at, updatedAt: at, deletedAt: null,
  });
});

await batch.commit();
console.log(`Seeded ${goals.length} goals. Sign in with demo@example.com / ${PASSWORD}`);
