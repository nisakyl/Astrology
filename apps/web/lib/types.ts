// Shapes returned by the engine API (services/engine/src/engine/api.py).
export type Profile = {
  name: string;
  birthDate: string;     // YYYY-MM-DD
  birthTime: string;     // HH:MM local
  place: Place;
  lang: "en" | "tr";
  focus: string[];
};

export type Place = { name: string; country: string; latitude: number; longitude: number; timezone: string };

export type Placement = {
  planet: string; longitude: number; sign: number; degree_in_sign: number;
  nakshatra: number; nakshatra_name: string; pada: number; house: number;
  retrograde: boolean; dignity: string | null;
};

export type Period = { lord: string; start: string; end: string };

export type Chart = {
  birth_utc: string; ayanamsa: number; lagna_longitude: number; lagna_sign: number; moon_sign: number;
  placements: Record<string, Placement>; dashas: Period[]; warnings: string[];
};

export type Transit = {
  planet: string; longitude: number; sign: number; nakshatra: number; retrograde: boolean;
  house_from_moon: number; house_from_lagna: number; favourable: boolean;
  obstructed_by: string[]; in_potent_zone: boolean; rule_id: string;
};

export type TransitReport = {
  when: string; transits: Record<string, Transit>;
  periods: { period: string; phase?: string; rule_id: string }[];
  double_transit_houses: number[];
  daily: { tara: string; tara_quality: string; tara_round: number; chandra_bala: string; chandrashtama: boolean; moon_house_from_moon: number };
};

export type AstroEvent = {
  kind: string; time_utc: string; planet: string | null; longitude: number; sign: number; nakshatra: number;
  house_from_moon: number; house_from_lagna: number; detail: string; contacts: string[]; flags: string[];
  score: "low" | "medium" | "high"; reminders_utc: string[]; rule_ids: string[];
};
