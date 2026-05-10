import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { prisma } from '../prisma.js';

const router = express.Router();
router.use(requireAuth);

const tripSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  budget: z.coerce.number().nonnegative(),
  coverPhotoUrl: z.string().url().optional(),
  isPublic: z.boolean().optional()
});

router.get('/', async (req, res) => {
  const trips = await prisma.trip.findMany({
    where: { ownerId: req.user.id },
    include: {
      stops: { include: { city: true, items: true }, orderBy: { sortOrder: 'asc' } },
      expenses: true,
      checklistItems: true,
      notes: true
    },
    orderBy: { startDate: 'asc' }
  });
  res.json(trips);
});

router.post('/', async (req, res, next) => {
  try {
    const data = tripSchema.parse(req.body);
    const trip = await prisma.trip.create({
      data: {
        ownerId: req.user.id,
        ...data,
        budget: data.budget
      }
    });
    res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res) => {
  const trip = await prisma.trip.findFirst({
    where: { id: req.params.id, OR: [{ ownerId: req.user.id }, { isPublic: true }] },
    include: {
      stops: { include: { city: true, items: true }, orderBy: { sortOrder: 'asc' } },
      expenses: true,
      checklistItems: true,
      notes: true,
      invoices: { include: { items: true } }
    }
  });
  if (!trip) return res.status(404).json({ message: 'Trip not found.' });
  res.json(trip);
});

router.patch('/:id', async (req, res, next) => {
  try {
    const data = tripSchema.partial().parse(req.body);
    const existing = await prisma.trip.findFirst({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!existing) return res.status(404).json({ message: 'Trip not found.' });
    const trip = await prisma.trip.update({
      where: { id: req.params.id },
      data
    });
    res.json(trip);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res) => {
  const existing = await prisma.trip.findFirst({ where: { id: req.params.id, ownerId: req.user.id } });
  if (!existing) return res.status(404).json({ message: 'Trip not found.' });
  await prisma.trip.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

router.post('/:id/clone', async (req, res, next) => {
  try {
    const original = await prisma.trip.findFirst({
      where: { id: req.params.id, OR: [{ ownerId: req.user.id }, { isPublic: true }] },
      include: { stops: { include: { items: true } } }
    });
    if (!original) return res.status(404).json({ message: 'Trip not found.' });

    const trip = await prisma.trip.create({
      data: {
        ownerId: req.user.id,
        name: `Copy of ${original.name}`,
        description: original.description,
        startDate: original.startDate,
        endDate: original.endDate,
        budget: original.budget,
        coverPhotoUrl: original.coverPhotoUrl,
        isPublic: false,
        stops: {
          create: original.stops.map(stop => ({
            cityId: stop.cityId,
            startDate: stop.startDate,
            endDate: stop.endDate,
            sortOrder: stop.sortOrder,
            notes: stop.notes,
            stayCost: stop.stayCost,
            travelCost: stop.travelCost,
            items: {
              create: stop.items.map(item => ({
                activityId: item.activityId,
                title: item.title,
                dayNumber: item.dayNumber,
                startTime: item.startTime,
                durationMin: item.durationMin,
                cost: item.cost,
                notes: item.notes
              }))
            }
          }))
        }
      }
    });
    res.status(201).json(trip);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/stops', async (req, res, next) => {
  try {
    const data = z.object({
      cityId: z.string().uuid(),
      startDate: z.coerce.date(),
      endDate: z.coerce.date(),
      sortOrder: z.number().int(),
      notes: z.string().optional(),
      stayCost: z.coerce.number().default(0),
      travelCost: z.coerce.number().default(0)
    }).parse(req.body);
    const stop = await prisma.tripStop.create({
      data: { ...data, tripId: req.params.id },
      include: { city: true }
    });
    res.status(201).json(stop);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/checklist', async (req, res, next) => {
  try {
    const data = z.object({
      category: z.string(),
      label: z.string().min(1),
      isPacked: z.boolean().default(false)
    }).parse(req.body);
    const item = await prisma.packingItem.create({ data: { ...data, tripId: req.params.id } });
    res.status(201).json(item);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/notes', async (req, res, next) => {
  try {
    const data = z.object({
      stopId: z.string().uuid().optional(),
      title: z.string().min(1),
      body: z.string().min(1),
      dayNumber: z.number().int().optional()
    }).parse(req.body);
    const note = await prisma.tripNote.create({ data: { ...data, tripId: req.params.id } });
    res.status(201).json(note);
  } catch (error) {
    next(error);
  }
});

export default router;
