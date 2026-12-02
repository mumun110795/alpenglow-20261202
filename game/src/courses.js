// The three mountains of the championship. Each is a descent profile the
// terrain builder walks: segments of flowing slope, rollers, berms, rock
// gardens and gap jumps, with one signature section per mountain. Numbers
// here are what the atlas screen prints — distance, drop, checkpoints.

export const COURSES = [
  {
    id: 'sonnenkopf',
    name: 'SONNENKOPF',
    tag: 'THE WARM-UP THAT ISN\u2019T',
    length: 3200, drop: 640, checkpoints: 5,
    seed: 1101,
    summitAlt: 2140,
    blurb: 'Alpenglow meadows and fast grass rollers above the treeline, then a rock garden that has ended more runs than the finish gantry.',
    signature: 'THE MEADOW GAP — a 14 m tabletop over a shepherd\u2019s track',
    par: 205,
  },
  {
    id: 'kaskade',
    name: 'KASKADE',
    tag: 'THE WATERFALL MOUNTAIN',
    length: 4100, drop: 890, checkpoints: 6,
    seed: 2202,
    summitAlt: 2480,
    blurb: 'The course threads the Kaskade falls three times. Spray on the lens, slick rock under the tyres, and the Step-Down: 9 vertical metres of falling water beside a falling rider.',
    signature: 'THE STEP-DOWN — a cliff drop racing the waterfall',
    par: 262,
  },
  {
    id: 'embergrat',
    name: 'EMBERGRAT',
    tag: 'THE RIDGE AT LAST LIGHT',
    length: 5000, drop: 1150, checkpoints: 7,
    seed: 3303,
    summitAlt: 2910,
    blurb: 'A knife-edge ridge ridden as the sun dies: snowfields up high, a scree chute, the Sky Bridge gap and a final wall of berms into the dark valley.',
    signature: 'THE SKY BRIDGE — a 19 m gap at 2,600 m',
    par: 318,
  },
];

export const TOTAL_CHECKPOINTS = COURSES.reduce((n, c) => n + c.checkpoints, 0);
