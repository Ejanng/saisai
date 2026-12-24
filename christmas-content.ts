// ✏️ EDIT THIS FILE to change the words on the Christmas page.
//
// - Only change the text between the quotes. Keep the quotes and the commas.
// - Need an apostrophe? Use "double quotes" around the text, like the lines below.
// - This text is only sent to her browser after the right code is entered.

// A photo is a file name: from the saisai-photos API ("api:5.jpeg") or from public/christmas/ ("us.jpg").
// A number (1, 2, 3...) also works: it is the position in the saisai-photos list.
type Photo = string | number;

export type Gift =
  | { type: 'note'; title: string; text: string; photo?: Photo }
  | { type: 'coupon'; title: string; text: string; code: string; photo?: Photo }
  | { type: 'photo'; title: string; text: string; photo: Photo };

export type ChristmasContent = {
  petImage: string;
  petLines: string[];
  petWaitingLines: string[];
  snowmanLines: string[];
  reasons: string[];
  starTitle: string;
  starMessage: string;
  finaleLine: string;
  gifts: Gift[];
};

export const christmasContent: ChristmasContent = {
  // ---------- PET ----------
  // To change the picture: put a new one in public/christmas/ (for example pet2.png)
  // and change this to "/christmas/pet2.png". A PNG with no background looks best.
  petImage: "/christmas/pet.png",
  petLines: [
    "Merry Christmas, Saisai!",
    "Did you open your gifts yet?",
    "Psst... tap the ornaments!",
  ],

  // What the pet says before midnight, while the notes and gifts are locked.
  petWaitingLines: [
    "No peeking! Wait for midnight on Christmas Eve.",
    "Your notes and gifts open when the countdown ends.",
    "Almost time, Saisai. Wait with me!",
  ],

  // ---------- SNOWMAN ----------
  snowmanLines: [
    "Hi Saisai! Stay warm, okay?",
    "I'd hug you, but I'd melt.",
  ],

  // ---------- NOTES IN THE ORNAMENTS ----------
  // One ornament per line. You can have 1 to 12.
  reasons: [
    "Write note 1 here.",
    "Write note 2 here.",
    "Write note 3 here.",
    "Write note 4 here.",
    "Write note 5 here.",
    "Write note 6 here.",
    "Write note 7 here.",
    "Write note 8 here.",
  ],

  // ---------- STAR ----------
  // Appears when every ornament is lit.
  starTitle: "You lit up everything",
  starMessage:
    "Write your star message here.",

  // ---------- COUNTDOWN ----------
  // The small line under "Merry Christmas, Saisai" when the countdown hits zero.
  finaleLine: "Write your midnight line here.",

  // ---------- GIFTS ----------
  // Add a gift: copy one whole { ... }, line and change the words. Remove one: delete its line.
  // 3 to 6 gifts look best.
  //   note   = a short letter
  //   coupon = something she can claim from you by sending a screenshot
  //   photo  = a picture with a caption
  //
  // Photos: put the picture in public/christmas/ and write its exact file name, like photo: "us.jpg"
  // (use JPG, PNG or WebP). For a picture already in saisai-photos, write  photo: "api:5.jpeg"
  // and it loads from there, with no copy in this project.
  // Notes and coupons can have one too: add  photo: "us.jpg"  before the closing }.
  gifts: [
    { type: 'note', title: "Gift 1", text: "Write your first letter here." },
    { type: 'coupon', title: "Gift 2", text: "Write what this coupon is for.", code: "CODE-01" },
    { type: 'photo', title: "Gift 3", text: "Write a caption here.", photo: 1 },
    { type: 'coupon', title: "Gift 4", text: "Write what this coupon is for.", code: "CODE-02" },
    { type: 'note', title: "Gift 5", text: "Write your last letter here." },
  ],
};
