import request from 'supertest';
import { app } from '../../app';

const createTicket = () => {
    return request(app)
      .post('/api/tickets')
      .set('Cookie', global.getAuthCookie())
      .send({
          title: 'alsdkjf',
          price: 20
      });
}

it('can fetch a list of tickets', async () =>{
    await createTicket();
    await createTicket();
    await createTicket();

    const response = await request(app)
      .get('/api/tickets')
      .send()
      .expect(200);

    expect(response.body.length).toEqual(3);
});

it('rate limits repeated reads from one client address', async () => {
    const list = (address: string) =>
      request(app).get('/api/tickets').set('X-Forwarded-For', address);

    for (let i = 0; i < 300; i++) {
        await list('203.0.113.1').expect(200);
    }
    await list('203.0.113.1').expect(429);
    await list('203.0.113.2').expect(200);
});
