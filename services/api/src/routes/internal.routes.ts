import { Router } from 'express';
import { io } from '../socket';
import { env } from '../config/env';
import { Events } from '@wariplus/event-contracts';

const router = Router();

router.post('/broadcast', (req, res) => {
    // Basic auth check
    const auth = req.headers.authorization;
    if (auth !== `Bearer ${env.JWT_SECRET}`) return res.status(401).send('Unauthorized');

    const { event, payload, rooms } = req.body;
    let sender = io.to('admin');
    if (rooms) {
        for (const room of rooms) sender = sender.to(room);
    }
    
    sender.emit(event, payload);
    res.json({ success: true });
});

export default router;
