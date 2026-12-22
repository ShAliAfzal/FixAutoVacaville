/**
 * Posted shop rates extracted from the General price list.
 * Wording, ranges, and conditions are kept as listed. Do not invent prices.
 */

export type ServicePrice = {
  id: string;
  service: string;
  price: string;
  unit: string;
  conditions: string[];
  aliases: string[];
};

export const PRICE_LIST_NOTES = [
  "Minimum Service Charge $85",
  "Vehicle left over night will be Charged Posted Storage.",
  "Rate subject to change with out notice, Rates listed are base price without cert and tax. Storage will be charged as posted. Posted hourly rates. Additional 3.5% service fee. Updated 2/1/2026",
] as const;

export const SERVICE_PRICES: ServicePrice[] = [
  {
    id: "paint-body-labor",
    service: "Paint & Body Labor Rate",
    price: "155",
    unit: "per hr",
    conditions: ["Posted hourly rates.", "Rates listed are base price without cert and tax."],
    aliases: ["paint labor", "body labor", "paint and body labor", "paint & body labor rate", "body shop labor"],
  },
  {
    id: "mechanical-labor",
    service: "Mechanical Labor",
    price: "205",
    unit: "per hr",
    conditions: ["Posted hourly rates.", "Rates listed are base price without cert and tax."],
    aliases: [
      "mechanic labor",
      "mechanical labor rate",
      "mechanical rate",
      "shop labor mechanical",
      "mechanic hourly rate",
      "mechanical hourly rate",
      "mechanic rate",
      "hourly mechanic rate",
      "mechanic hourly",
    ],
  },
  {
    id: "paint-materials",
    service: "Paint & Materials",
    price: "82",
    unit: "pr hr",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["paint materials", "paint and materials", "materials rate", "paint & materials pr hr"],
  },
  {
    id: "diagnostic",
    service: "Diagnostic",
    price: "165+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["diagnostics", "diag", "check engine diagnostic", "diagnostic fee"],
  },
  {
    id: "ac-recharge",
    service: "A/C Recharge",
    price: "110+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["ac recharge", "a/c", "air conditioning recharge", "freon", "ac service", "a c recharge"],
  },
  {
    id: "wheel-alignment",
    service: "Wheel Alignment",
    price: "105+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["alignment", "wheel align", "front end alignment", "align wheels"],
  },
  {
    id: "tire-balance-only",
    service: "Tire Balance Only",
    price: "15+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["tire balance", "balance only", "wheel balance", "balance tires", "tire balance price", "tire balance cost"],
  },
  {
    id: "tire-mount-balance",
    service: "Tire Mount & Balance",
    price: "25+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: [
      "mount and balance",
      "tire mount",
      "mount balance",
      "tire installation",
      "tire mount price",
      "tire mount cost",
    ],
  },
  {
    id: "tire-rotation",
    service: "Tire Rotation/w.Serv",
    price: "35/25",
    unit: "",
    conditions: ["Listed as Tire Rotation/w.Serv 35/25.", "Rates listed are base price without cert and tax."],
    aliases: [
      "tire rotation",
      "rotate tires",
      "rotation",
      "tire rotation with service",
      "tire rotation price",
      "tire rotation cost",
      "rotation price",
      "rotation cost",
    ],
  },
  {
    id: "oil-change",
    service: "Oil Reg/Synthetic",
    price: "65/85",
    unit: "",
    conditions: ["Listed as Oil Reg/Synthetic 65/85.", "Rates listed are base price without cert and tax."],
    aliases: ["oil change", "oil", "synthetic oil", "regular oil", "oil service", "lof"],
  },
  {
    id: "smog",
    service: "Smog Inspection",
    price: "65+8.25",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["smog", "smog check", "smog inspection", "emissions"],
  },
  {
    id: "safety-check",
    service: "Safety Check",
    price: "350",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["safety inspection", "safety check", "vehicle safety"],
  },
  {
    id: "vehicle-detail",
    service: "Vehicle Detail",
    price: "225+",
    unit: "",
    conditions: ["Rates listed are base price without cert and tax."],
    aliases: ["detail", "detailing", "car detail", "vehicle detailing", "full detail"],
  },
  {
    id: "minimum-service",
    service: "Minimum Service Charge",
    price: "$85",
    unit: "",
    conditions: ["Minimum Service Charge $85"],
    aliases: ["minimum charge", "minimum service", "minimum service charge", "shop minimum"],
  },
];

/** Chatbot service buttons mapped to posted price rows. Empty means the list has no price for that service. */
export const CHATBOT_SERVICE_PRICE_IDS: Record<string, string[]> = {
  "oil-change": ["oil-change"],
  tires: ["tire-balance-only", "tire-mount-balance", "tire-rotation"],
  brakes: [],
  batteries: [],
  suspension: [],
  transmission: [],
  towing: [],
  detailing: ["vehicle-detail"],
  rental: [],
  "collision-repair": [],
  "auto-body-repair": [],
  other: [],
};
