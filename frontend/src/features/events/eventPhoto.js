/**
 * The API stores no images, so each event borrows a stock photo of its
 * category. A photo with `keywords` shows something specific, so only events
 * whose name matches get it. The rest share the category's general photos.
 */
const PHOTOS = {
  concert: [
    { file: "concert-trumpet", keywords: ["jazz", "brass", "blues"] },
    { file: "concert-lasers", keywords: ["new year", "electronic", "dance", "dj"] },
    { file: "concert-singer" },
    { file: "concert-gold" },
    { file: "concert-sunset" },
  ],
  conference: [
    { file: "conference-talk", keywords: ["design", "product"] },
    { file: "conference-audience" },
    { file: "conference-mic" },
  ],
  sports: [
    { file: "sports-marathon", keywords: ["marathon", "10k", "5k"] },
    { file: "sports-stadium", keywords: ["football", "cricket", "match", "final", "league"] },
    { file: "sports-track" },
  ],
  workshop: [
    { file: "workshop-pottery", keywords: ["pottery", "clay", "ceramic"] },
    { file: "workshop-planning", keywords: ["development", "software", "design", "agile"] },
    { file: "workshop-tools" },
  ],
  theatre: [
    { file: "theatre-silhouettes" },
    { file: "theatre-curtain" },
    { file: "theatre-balconies" },
    { file: "theatre-stage" },
  ],
  comedy: [
    { file: "comedy-mic", keywords: ["open mic"] },
    { file: "comedy-neon" },
    { file: "comedy-retro-mic" },
  ],
};

const sumCharacters = (text) =>
  [...text].reduce((total, character) => total + character.charCodeAt(0), 0);

/** Always gives the same event the same photo. */
export const getEventPhoto = ({ name, category, eventCode }) => {
  const photos = PHOTOS[category];
  const title = name.toLowerCase();
  const match = photos.find(({ keywords = [] }) =>
    keywords.some((keyword) => title.includes(keyword))
  );

  if (match) return match.file;

  const general = photos.filter(({ keywords }) => !keywords);
  return general[sumCharacters(eventCode) % general.length].file;
};
