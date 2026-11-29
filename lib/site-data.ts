export const siteImages = {
  hero: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=2000&q=85",
  emergency: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1000&q=82",
  coordination: "https://images.unsplash.com/photo-1601758125946-6ec2ef64daf8?auto=format&fit=crop&w=1000&q=82",
  healthcare: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1000&q=82",
  shelter: "https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=1000&q=82",
  identity: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=1000&q=82",
  disaster: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1000&q=82",
  volunteer: "https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&w=1000&q=82",
  updateOne: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=82",
  updateTwo: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=800&q=82",
  updateThree: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=82"
} as const;

export const heroSlides = [
  {
    label: "Dogs",
    image: siteImages.hero,
    alt: "Two dogs together outdoors"
  },
  {
    label: "Cats",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=2000&q=85",
    alt: "A cat looking curiously toward the camera"
  },
  {
    label: "Cattle",
    image: "https://images.unsplash.com/photo-1762536982830-0901870b6b5f?auto=format&fit=crop&w=2000&q=85",
    alt: "Cattle walking together along a rural path"
  },
  {
    label: "Birds",
    image: "https://images.unsplash.com/photo-1750589223614-8caab5695dc9?auto=format&fit=crop&w=2000&q=85",
    alt: "A kingfisher perched on a branch"
  },
  {
    label: "Goats",
    image: "https://images.unsplash.com/photo-1719563643669-6b3856b4f930?auto=format&fit=crop&w=2000&q=85",
    alt: "A young goat standing in a green meadow"
  },
  {
    label: "Horses",
    image: "https://images.unsplash.com/flagged/photo-1557296126-ae91316e5746?auto=format&fit=crop&w=2000&q=85",
    alt: "A chestnut horse standing in a grassy field"
  },
  {
    label: "Rabbits",
    image: "https://images.unsplash.com/photo-1643212263619-46b1a2295b94?auto=format&fit=crop&w=2000&q=85",
    alt: "A white rabbit resting in green grass"
  }
] as const;

/**
 * Temporary stock photography is used during initial UI development.
 * Replace these URLs with consented RESCREW-owned images before production.
 */
