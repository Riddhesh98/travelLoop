import express from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/cities', async (req, res) => {
  const q = String(req.query.q || '');
  const country = req.query.country ? String(req.query.country) : undefined;
  const cities = await prisma.city.findMany({
    where: {
      country,
      OR: q ? [
        { name: { contains: q, mode: 'insensitive' } },
        { country: { contains: q, mode: 'insensitive' } },
        { region: { contains: q, mode: 'insensitive' } }
      ] : undefined
    },
    orderBy: [{ popularity: 'desc' }, { name: 'asc' }]
  });
  res.json(cities);
});

router.get('/activities', async (req, res) => {
  const q = String(req.query.q || '');
  const type = req.query.type ? String(req.query.type).toUpperCase() : undefined;
  const activities = await prisma.activity.findMany({
    where: {
      type,
      OR: q ? [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { city: { name: { contains: q, mode: 'insensitive' } } }
      ] : undefined
    },
    include: { city: true },
    orderBy: { baseCost: 'asc' }
  });
  res.json(activities);
});

router.post('/cities/:id/save', requireAuth, async (req, res, next) => {
  try {
    const cityId = req.params.id;
    const existing = await prisma.savedDestination.findUnique({ where: { userId_cityId: { userId: req.user.id, cityId } } });
    if (existing) {
      await prisma.savedDestination.delete({ where: { id: existing.id } });
      return res.json({ saved: false });
    }
    await prisma.savedDestination.create({ data: { userId: req.user.id, cityId } });
    res.json({ saved: true });
  } catch (error) { next(error); }
});

router.post('/activities/:id/save', requireAuth, async (req, res, next) => {
  try {
    const activityId = req.params.id;
    const existing = await prisma.savedActivity.findUnique({ where: { userId_activityId: { userId: req.user.id, activityId } } });
    if (existing) {
      await prisma.savedActivity.delete({ where: { id: existing.id } });
      return res.json({ saved: false });
    }
    await prisma.savedActivity.create({ data: { userId: req.user.id, activityId } });
    res.json({ saved: true });
  } catch (error) { next(error); }
});

router.get('/trips', async (req, res, next) => {
  try {
    const trips = await prisma.trip.findMany({
      where: { isPublic: true },
      include: {
        owner: { select: { firstName: true, lastName: true, city: true, country: true } },
        stops: { include: { city: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(trips);
  } catch (error) { next(error); }
});

export default router;
