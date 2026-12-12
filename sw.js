// Offline app shell. Only the app's own files are cached; personal data stays
// in IndexedDB and is never touched here. Bump VERSION to drop old caches.
const VERSION = 'bt-v5'

// Demo photos are cached at install so the workout guide works offline.
const PRECACHE = [
  './',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
  'exercises/Bodyweight_Squat/0.jpg',
  'exercises/Bodyweight_Squat/1.jpg',
  'exercises/Butt_Lift_Bridge/0.jpg',
  'exercises/Butt_Lift_Bridge/1.jpg',
  'exercises/Dead_Bug/0.jpg',
  'exercises/Dead_Bug/1.jpg',
  'exercises/Dumbbell_One-Arm_Shoulder_Press/0.jpg',
  'exercises/Dumbbell_One-Arm_Shoulder_Press/1.jpg',
  'exercises/Dumbbell_Rear_Lunge/0.jpg',
  'exercises/Dumbbell_Rear_Lunge/1.jpg',
  'exercises/EZ-Bar_Curl/0.jpg',
  'exercises/EZ-Bar_Curl/1.jpg',
  'exercises/Goblet_Squat/0.jpg',
  'exercises/Goblet_Squat/1.jpg',
  'exercises/Incline_Push-Up/0.jpg',
  'exercises/Incline_Push-Up/1.jpg',
  'exercises/Incline_Push-Up_Close-Grip/0.jpg',
  'exercises/Incline_Push-Up_Close-Grip/1.jpg',
  'exercises/One-Arm_Dumbbell_Row/0.jpg',
  'exercises/One-Arm_Dumbbell_Row/1.jpg',
  'exercises/Plank/0.jpg',
  'exercises/Plank/1.jpg',
  'exercises/Pushups/0.jpg',
  'exercises/Pushups/1.jpg',
  'exercises/Side_Lateral_Raise/0.jpg',
  'exercises/Side_Lateral_Raise/1.jpg',
  'exercises/Standing_Dumbbell_Calf_Raise/0.jpg',
  'exercises/Standing_Dumbbell_Calf_Raise/1.jpg',
  'exercises/Stiff-Legged_Dumbbell_Deadlift/0.jpg',
  'exercises/Stiff-Legged_Dumbbell_Deadlift/1.jpg',
]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return

  // Pages: network first so updates arrive, fall back to the cached shell offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put('./', copy))
          return res
        })
        .catch(() => caches.match('./')),
    )
    return
  }

  // Assets (hashed JS/CSS, images): cache first, then store what the network returns.
  event.respondWith(
    caches.match(req).then((hit) =>
      hit ||
      fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(VERSION).then((c) => c.put(req, copy))
        }
        return res
      }),
    ),
  )
})
