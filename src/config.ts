// ✏️ Edit these to personalise the site.
// The Christmas words are in christmas-content.ts. Only herName is used there.
export const config = {
  herName: 'Saisai',

  // ---------- BIRTHDAY PAGE (switched off until BIRTHDAY_PIN is set) ----------
  petGreeting: 'Happy Birthday Saisai!',
  bookCoverTitle: 'For Saisai',
  bookCoverSubtitle: 'tap to open 💌',

  // Used unless the photo API returns its own "message".
  messageTitle: 'Happy Birthday, Saisai',
  message: `Write your birthday message here.`,
  signature: 'Write your name here',
};

export type PhotoData = { main: string; photos: string[]; message?: string };
