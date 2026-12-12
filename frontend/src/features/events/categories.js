/** The categories the API accepts, with the colour and photo that stand for each. */
export const CATEGORIES = [
  { value: "concert", label: "Concert", plural: "Concerts", textClass: "text-concert", photo: "concert-singer" },
  { value: "conference", label: "Conference", plural: "Conferences", textClass: "text-conference", photo: "conference-audience" },
  { value: "sports", label: "Sports", plural: "Sports", textClass: "text-sports", photo: "sports-stadium" },
  { value: "workshop", label: "Workshop", plural: "Workshops", textClass: "text-workshop", photo: "workshop-pottery" },
  { value: "theatre", label: "Theatre", plural: "Theatre", textClass: "text-theatre", photo: "theatre-silhouettes" },
  { value: "comedy", label: "Comedy", plural: "Comedy", textClass: "text-comedy", photo: "comedy-retro-mic" },
];

export const getCategory = (value) =>
  CATEGORIES.find((category) => category.value === value);
