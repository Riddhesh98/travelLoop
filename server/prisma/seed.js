import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌍 Seeding TravelLoop database...');

  // ── Admin user ──────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('Admin@1234', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@travelloop.com' },
    update: {},
    create: {
      firstName: 'Travel',
      lastName: 'Admin',
      email: 'admin@travelloop.com',
      passwordHash,
      city: 'Mumbai',
      country: 'India',
      isAdmin: true,
      bio: 'TravelLoop platform administrator'
    }
  });
  console.log(`✅ Admin user: ${admin.email}`);

  // ── Cities ──────────────────────────────────────────────────────────────────
  const cityData = [
    { name: 'Paris',       country: 'France',        region: 'Europe',        costIndex: 78, popularity: 98, imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80' },
    { name: 'Bali',        country: 'Indonesia',     region: 'Asia',          costIndex: 35, popularity: 95, imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80' },
    { name: 'Tokyo',       country: 'Japan',         region: 'Asia',          costIndex: 72, popularity: 96, imageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80' },
    { name: 'Rome',        country: 'Italy',         region: 'Europe',        costIndex: 65, popularity: 93, imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80' },
    { name: 'New York',    country: 'USA',           region: 'North America', costIndex: 88, popularity: 97, imageUrl: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80' },
    { name: 'Santorini',   country: 'Greece',        region: 'Europe',        costIndex: 74, popularity: 91, imageUrl: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80' },
    { name: 'Dubai',       country: 'UAE',           region: 'Middle East',   costIndex: 80, popularity: 92, imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80' },
    { name: 'Barcelona',   country: 'Spain',         region: 'Europe',        costIndex: 62, popularity: 90, imageUrl: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=600&q=80' },
    { name: 'Kyoto',       country: 'Japan',         region: 'Asia',          costIndex: 65, popularity: 89, imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80' },
    { name: 'Goa',         country: 'India',         region: 'Asia',          costIndex: 25, popularity: 85, imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&q=80' },
  ];

  const cities = {};
  for (const c of cityData) {
    const city = await prisma.city.upsert({
      where: { name_country: { name: c.name, country: c.country } },
      update: { costIndex: c.costIndex, popularity: c.popularity, imageUrl: c.imageUrl, region: c.region },
      create: c
    });
    cities[c.name] = city;
    console.log(`  🏙️  ${city.name}, ${city.country}`);
  }

  // ── Activities ──────────────────────────────────────────────────────────────
  const activityData = [
    // Paris
    { cityName: 'Paris', title: 'Eiffel Tower Visit',      type: 'SIGHTSEEING', durationMin: 120, baseCost: 26,  description: 'Climb or take the elevator to the top of the iconic iron lattice tower.' },
    { cityName: 'Paris', title: 'Louvre Museum Tour',       type: 'CULTURE',     durationMin: 180, baseCost: 17,  description: 'Explore the world\'s largest art museum and historic monument.' },
    { cityName: 'Paris', title: 'Seine River Cruise',       type: 'SIGHTSEEING', durationMin: 60,  baseCost: 15,  description: 'Scenic boat cruise along the Seine with views of Notre-Dame and bridges.' },
    // Bali
    { cityName: 'Bali',  title: 'Tanah Lot Sunset Tour',   type: 'SIGHTSEEING', durationMin: 180, baseCost: 12,  description: 'Watch the sunset from the iconic sea temple on a rocky outcrop.' },
    { cityName: 'Bali',  title: 'Rice Terrace Trek',        type: 'NATURE',      durationMin: 240, baseCost: 20,  description: 'Guided hike through the stunning Tegalalang rice terraces.' },
    { cityName: 'Bali',  title: 'Surf Lesson Kuta Beach',   type: 'ADVENTURE',   durationMin: 120, baseCost: 35,  description: 'Beginner surf lesson on one of Bali\'s most popular beaches.' },
    // Tokyo
    { cityName: 'Tokyo', title: 'Shibuya Crossing Walk',    type: 'SIGHTSEEING', durationMin: 60,  baseCost: 0,   description: 'Experience the world\'s busiest pedestrian crossing.' },
    { cityName: 'Tokyo', title: 'Tsukiji Market Food Tour',  type: 'FOOD',        durationMin: 150, baseCost: 55,  description: 'Guided tasting tour of Tokyo\'s famous fish and produce market.' },
    { cityName: 'Tokyo', title: 'teamLab Borderless',        type: 'CULTURE',     durationMin: 180, baseCost: 32,  description: 'Immersive digital art museum experience.' },
    // Rome
    { cityName: 'Rome',  title: 'Colosseum Guided Tour',    type: 'CULTURE',     durationMin: 150, baseCost: 20,  description: 'Explore the ancient amphitheatre with an expert guide.' },
    { cityName: 'Rome',  title: 'Vatican Museums & Sistine', type: 'CULTURE',     durationMin: 240, baseCost: 27,  description: 'Tour the Vatican Museums and Sistine Chapel.' },
    // New York
    { cityName: 'New York', title: 'Statue of Liberty Tour', type: 'SIGHTSEEING', durationMin: 180, baseCost: 25,  description: 'Ferry ride and tour of the iconic symbol of freedom.' },
    { cityName: 'New York', title: 'Central Park Bike Ride', type: 'NATURE',      durationMin: 120, baseCost: 15,  description: 'Rent a bike and explore the 840-acre urban park.' },
    // Dubai
    { cityName: 'Dubai', title: 'Burj Khalifa At The Top',  type: 'SIGHTSEEING', durationMin: 90,  baseCost: 40,  description: 'Visit the observation deck of the world\'s tallest building.' },
    { cityName: 'Dubai', title: 'Desert Safari',             type: 'ADVENTURE',   durationMin: 360, baseCost: 75,  description: 'Dune bashing, camel rides, and a BBQ dinner under the stars.' },
    // Goa
    { cityName: 'Goa',   title: 'Beach Hopping Tour',       type: 'NATURE',      durationMin: 240, baseCost: 18,  description: 'Visit Anjuna, Vagator, and Calangute beaches in one day.' },
    { cityName: 'Goa',   title: 'Old Goa Church Walk',      type: 'CULTURE',     durationMin: 120, baseCost: 5,   description: 'Heritage walk through Portuguese-era churches including Bom Jesus.' },
  ];

  for (const a of activityData) {
    const city = cities[a.cityName];
    if (!city) continue;
    // Use upsert-like approach: delete + create or just create
    const existing = await prisma.activity.findFirst({ where: { cityId: city.id, title: a.title } });
    if (!existing) {
      await prisma.activity.create({
        data: {
          cityId: city.id,
          title: a.title,
          type: a.type,
          durationMin: a.durationMin,
          baseCost: a.baseCost,
          description: a.description
        }
      });
      console.log(`    🎯 ${a.title} (${a.cityName})`);
    }
  }

  // ── Demo trip for admin user ─────────────────────────────────────────────────
  const existingTrip = await prisma.trip.findFirst({ where: { ownerId: admin.id, name: 'Paris & Rome Adventure' } });
  if (!existingTrip) {
    const trip = await prisma.trip.create({
      data: {
        ownerId: admin.id,
        name: 'Paris & Rome Adventure',
        description: 'A 10-day European cultural journey through two iconic capitals.',
        startDate: new Date('2025-06-01'),
        endDate: new Date('2025-06-11'),
        budget: 3500,
        status: 'UPCOMING',
        isPublic: true,
        publicSlug: 'paris-rome-adventure-2025'
      }
    });

    // Add stops
    const parisStop = await prisma.tripStop.create({
      data: {
        tripId: trip.id,
        cityId: cities['Paris'].id,
        startDate: new Date('2025-06-01'),
        endDate: new Date('2025-06-05'),
        sortOrder: 1,
        stayCost: 600,
        travelCost: 150,
        notes: 'Stay at Hotel Montmartre'
      }
    });

    const romeStop = await prisma.tripStop.create({
      data: {
        tripId: trip.id,
        cityId: cities['Rome'].id,
        startDate: new Date('2025-06-06'),
        endDate: new Date('2025-06-11'),
        sortOrder: 2,
        stayCost: 500,
        travelCost: 120,
        notes: 'Stay near Trastevere'
      }
    });

    // Add trip activities
    await prisma.tripActivity.createMany({
      data: [
        { stopId: parisStop.id, title: 'Eiffel Tower Visit',  dayNumber: 1, startTime: '10:00', durationMin: 120, cost: 26 },
        { stopId: parisStop.id, title: 'Seine River Cruise',   dayNumber: 1, startTime: '14:00', durationMin: 60,  cost: 15 },
        { stopId: parisStop.id, title: 'Louvre Museum Tour',   dayNumber: 2, startTime: '09:00', durationMin: 180, cost: 17 },
        { stopId: romeStop.id,  title: 'Colosseum Tour',       dayNumber: 6, startTime: '09:00', durationMin: 150, cost: 20 },
        { stopId: romeStop.id,  title: 'Vatican Museums',      dayNumber: 7, startTime: '10:00', durationMin: 240, cost: 27 },
      ]
    });

    // Add packing items
    await prisma.packingItem.createMany({
      data: [
        { tripId: trip.id, category: 'DOCUMENTS', label: 'Passport',           isPacked: true,  sortOrder: 1 },
        { tripId: trip.id, category: 'DOCUMENTS', label: 'Travel Insurance',    isPacked: true,  sortOrder: 2 },
        { tripId: trip.id, category: 'DOCUMENTS', label: 'Hotel Confirmations', isPacked: false, sortOrder: 3 },
        { tripId: trip.id, category: 'ELECTRONICS', label: 'Phone Charger',     isPacked: true,  sortOrder: 1 },
        { tripId: trip.id, category: 'ELECTRONICS', label: 'Power Bank',        isPacked: false, sortOrder: 2 },
        { tripId: trip.id, category: 'CLOTHING', label: 'Formal dinner shirt',  isPacked: false, sortOrder: 1 },
        { tripId: trip.id, category: 'CLOTHING', label: 'Walking shoes',        isPacked: true,  sortOrder: 2 },
        { tripId: trip.id, category: 'MEDICAL', label: 'First Aid Kit',         isPacked: false, sortOrder: 1 },
      ]
    });

    // Add notes
    await prisma.tripNote.createMany({
      data: [
        { tripId: trip.id, title: 'Paris restaurant picks', body: 'Try Le Comptoir du Relais for lunch. Book Septime for dinner on day 2.', dayNumber: 1 },
        { tripId: trip.id, title: 'Rome tips', body: 'Buy Vatican tickets online in advance. Visit Colosseum early morning to beat the crowds.', dayNumber: 6 },
      ]
    });

    // Add expenses
    await prisma.expense.createMany({
      data: [
        { tripId: trip.id, category: 'TRANSPORT', description: 'Flights Paris–Rome',  amount: 180, spentOn: new Date('2025-05-01') },
        { tripId: trip.id, category: 'STAY',      description: 'Hotel Montmartre 4N', amount: 600, spentOn: new Date('2025-06-01') },
        { tripId: trip.id, category: 'MEALS',     description: 'Paris dining budget', amount: 220, spentOn: new Date('2025-06-01') },
      ]
    });

    console.log(`  ✈️  Demo trip created: ${trip.name}`);
  }

  console.log('\n✅ TravelLoop seed complete!');
  console.log('📧 Admin login: admin@travelloop.com / Admin@1234');
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
