import express from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/itineraries/:slug', async (req, res) => {
  const trip = await prisma.trip.findFirst({
    where: { publicSlug: req.params.slug, isPublic: true },
    include: {
      owner: { select: { firstName: true, lastName: true, city: true, country: true } },
      stops: { include: { city: true, items: true }, orderBy: { sortOrder: 'asc' } },
      expenses: true
    }
  });
  if (!trip) return res.status(404).json({ message: 'Public itinerary not found.' });
  res.json(trip);
});

router.get('/community', async (_req, res) => {
  const posts = await prisma.communityPost.findMany({
    include: {
      user: { select: { firstName: true, lastName: true, photoUrl: true } },
      trip: { select: { name: true, publicSlug: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
  res.json(posts);
});

router.post('/community', requireAuth, async (req, res, next) => {
  try {
    const { title, body, tripId, rating, imageUrl } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Title and body are required' });
    
    const post = await prisma.communityPost.create({
      data: {
        userId: req.user.id,
        tripId: tripId || null,
        title,
        body,
        rating: rating ? Number(rating) : null,
        imageUrl: imageUrl || null
      },
      include: {
        user: { select: { firstName: true, lastName: true, photoUrl: true } },
        trip: { select: { name: true, publicSlug: true } }
      }
    });
    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
});

export default router;
