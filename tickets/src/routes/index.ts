import express, { Request, Response } from 'express';
import { Ticket } from '../models/ticket';
import { readLimiter } from '../middlewares/rate-limit';

const router = express.Router();

router.get('/api/tickets', readLimiter, async (req: Request, res: Response) => {
    const tickets = await Ticket.find({});

    res.send(tickets);
});

export { router as indexTicketRouter };