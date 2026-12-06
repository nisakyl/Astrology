// Shape of a Claude-written reading. Shared by the API route and the UI.
export type DailyReading = {
  headline: string;
  summary: string;
  sections: { title: string; body: string }[];
  good_for: string[];
  take_care: string[];
  key_dates: { date: string; title: string; meaning: string }[];
  terms: { term: string; meaning: string }[];
};

export type EventReading = {
  title: string;
  what_happens: string;
  what_it_means_for_you: string;
  good_for: string[];
  take_care: string[];
};

const str = { type: "string" };
const strList = { type: "array", items: str };
const obj = (properties: Record<string, unknown>) => ({
  type: "object", properties, required: Object.keys(properties), additionalProperties: false,
});

export const DAILY_SCHEMA = obj({
  headline: str,
  summary: str,
  sections: { type: "array", items: obj({ title: str, body: str }) },
  good_for: strList,
  take_care: strList,
  key_dates: { type: "array", items: obj({ date: str, title: str, meaning: str }) },
  terms: { type: "array", items: obj({ term: str, meaning: str }) },
});

export const EVENT_SCHEMA = obj({
  title: str, what_happens: str, what_it_means_for_you: str, good_for: strList, take_care: strList,
});
