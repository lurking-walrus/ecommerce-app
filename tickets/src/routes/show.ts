import express, { Request, Response } from 'express';
import { NotFoundError } from '@kornorg/ecommerce-common';
import { Ticket } from '../models/ticket';
import { readLimiter } from '../middlewares/rate-limit';

const router = express.Router();

router.get('/api/tickets/:id', readLimiter, async (req: Request, res: Response) => {
  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
      throw new NotFoundError();
  }

  res.send(ticket);
});

export { router as showTicketRouter };