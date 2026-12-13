type Airport = {
  code: string;
  city: string;
  latitude: number;
  longitude: number;
  zone: number;
};

export type Vector = [x: number, y: number, z: number];

const AIRPORTS = {
  IST: ["Istanbul", 41.28, 28.75, 3],
  HND: ["Tokyo", 35.55, 139.78, 9],
  SFO: ["San Francisco", 37.62, -122.38, -7],
  AKL: ["Auckland", -37.01, 174.79, 12],
  JFK: ["New York", 40.64, -73.78, -4],
  KEF: ["Reykjavik", 63.99, -22.62, 0],
  GRU: ["São Paulo", -23.43, -46.47, -3],
  LIS: ["Lisbon", 38.77, -9.13, 1],
  CPT: ["Cape Town", -33.97, 18.6, 2],
  LHR: ["London", 51.47, -0.45, 1],
  SIN: ["Singapore", 1.36, 103.99, 8],
  SYD: ["Sydney", -33.94, 151.18, 10],
  DXB: ["Dubai", 25.25, 55.36, 4],
  LAX: ["Los Angeles", 33.94, -118.41, -7],
  SCL: ["Santiago", -33.39, -70.79, -3],
  MAD: ["Madrid", 40.49, -3.57, 2],
  YVR: ["Vancouver", 49.19, -123.18, -7],
  ICN: ["Seoul", 37.46, 126.44, 9],
} satisfies Record<string, [string, number, number, number]>;

const DAY = Date.UTC(2026, 8, 18);

function airport(code: keyof typeof AIRPORTS): Airport {
  const [city, latitude, longitude, zone] = AIRPORTS[code];
  return { code, city, latitude, longitude, zone };
}

function flight(
  number: string,
  from: keyof typeof AIRPORTS,
  to: keyof typeof AIRPORTS,
  hour: number,
  minutes: number,
  now: number,
  aircraft: string,
  seat: string,
) {
  return {
    number,
    from: airport(from),
    to: airport(to),
    departs: DAY + hour * 3_600_000,
    minutes,
    now,
    aircraft,
    seat,
    steps: [
      { name: `Left the gate in ${airport(from).city}`, part: 0 },
      { name: "Took off", part: 16 / minutes },
      { name: "Reached cruising height", part: 42 / minutes },
      { name: "Starts to descend", part: 1 - 38 / minutes },
      { name: `Lands in ${airport(to).city}`, part: 1 - 9 / minutes },
    ],
  };
}

export type Flight = ReturnType<typeof flight>;

export const flights = [
  flight("NV 204", "IST", "HND", 11.1, 665, 0.31, "Airbus A350-900", "14A"),
  flight("NV 88", "SFO", "AKL", 5.4, 775, 0.72, "Boeing 787-9", "22K"),
  flight("NV 17", "JFK", "KEF", 13.2, 345, 0.46, "Airbus A321neo", "7F"),
  flight("NV 62", "GRU", "LIS", 8.6, 590, 0.64, "Airbus A330-900", "31A"),
  flight("NV 351", "CPT", "LHR", 6.9, 700, 0.83, "Boeing 777-300ER", "18C"),
  flight("NV 140", "SIN", "SYD", 12.3, 475, 0.28, "Airbus A350-900", "9H"),
  flight("NV 215", "DXB", "LAX", 4.3, 975, 0.58, "Airbus A380-800", "66D"),
  flight("NV 76", "SCL", "MAD", 9.8, 735, 0.39, "Boeing 787-9", "11C"),
  flight("NV 39", "YVR", "ICN", 7.5, 660, 0.52, "Boeing 777-300ER", "26J"),
];

export function vector(latitude: number, longitude: number): Vector {
  const north = (latitude * Math.PI) / 180;
  const east = (longitude * Math.PI) / 180;
  return [
    Math.cos(north) * Math.sin(east),
    Math.sin(north),
    Math.cos(north) * Math.cos(east),
  ];
}

function angle(a: Vector, b: Vector): number {
  return Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
}

export function position({ from, to }: Flight, part: number): Vector {
  const a = vector(from.latitude, from.longitude);
  const b = vector(to.latitude, to.longitude);
  const arc = angle(a, b);
  const start = Math.sin((1 - part) * arc) / Math.sin(arc);
  const end = Math.sin(part * arc) / Math.sin(arc);
  return [
    a[0] * start + b[0] * end,
    a[1] * start + b[1] * end,
    a[2] * start + b[2] * end,
  ];
}

export function kilometers({ from, to }: Flight): number {
  return (
    6371 *
    angle(
      vector(from.latitude, from.longitude),
      vector(to.latitude, to.longitude),
    )
  );
}

function ease(value: number): number {
  const clamped = Math.min(Math.max(value, 0), 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function phase({ minutes }: Flight, part: number): number {
  const elapsed = part * minutes;
  return Math.min(
    ease((elapsed - 16) / 26),
    ease((minutes - 9 - elapsed) / 29),
  );
}

export function altitude(flight: Flight, part: number): number {
  const steps = ease((part - 0.34) / 0.02) + ease((part - 0.62) / 0.02);
  return phase(flight, part) * (10_100 + steps * 900);
}

export function speed(flight: Flight, part: number): number {
  const gust = Math.sin(part * 21) * 11 + Math.sin(part * 57) * 5;
  return Math.max(phase(flight, part) * (892 + gust), 0);
}

export function sun(time: number): Vector {
  const hours = (time / 3_600_000) % 24;
  return vector(1.9, (12 - hours) * 15);
}

export function daylight(flight: Flight): string {
  const stops = Array.from({ length: 33 }, (_, index) => {
    const part = index / 32;
    const here = position(flight, part);
    const light = sun(flight.departs + part * flight.minutes * 60_000);
    const height = here[0] * light[0] + here[1] * light[1] + here[2] * light[2];
    const color =
      height > 0.18
        ? "#b9d9cd"
        : height > 0.02
          ? "#f0a274"
          : height > -0.14
            ? "#7a4a3a"
            : "#1b2b27";
    return `${color} ${part * 100}%`;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

export function clock(time: number, { zone }: Airport): string {
  return new Date(time + zone * 3_600_000).toISOString().slice(11, 16);
}
