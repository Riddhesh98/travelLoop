import express from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { prisma } from '../prisma.js';

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/analytics', async (_req, res) => {
  const [users, trips, publicTrips, cities, activities] = await Promise.all([
    prisma.user.count(),
    prisma.trip.count(),
    prisma.trip.count({ where: { isPublic: true } }),
    prisma.city.findMany({ orderBy: { popularity: 'desc' }, take: 5 }),
    prisma.activity.groupBy({ by: ['type'], _count: true, orderBy: { _count: { type: 'desc' } } })
  ]);

  res.json({ users, trips, publicTrips, topCities: cities, activityTypes: activities });
});

export default router;
