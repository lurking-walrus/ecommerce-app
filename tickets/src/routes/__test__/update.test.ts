import request from 'supertest';
import { app } from '../../app';
import mongoose from 'mongoose';
import cookieSession from 'cookie-session';

it('returns a 404 if the provided id does not exist', async () => {
    const id = new mongoose.Types.ObjectId().toHexString();
    await request(app)
      .put(`/api/tickets/${id}`)
      .set('Cookie', global.getAuthCookie())
      .send({
          title: 'aslkdjf',
          price: 20
      })
      .expect(404);
});

it('returns a 401 if the user is not authenticated', async () => {
    const id = new mongoose.Types.ObjectId().toHexString();
    await request(app)
      .put(`/api/tickets/${id}`)
      .send({
          title: 'aslkdjf',
          price: 20
      })
      .expect(401);
});

it('returns a 401 if the user does not own the ticket', async () => {
  const response = await request(app)
    .post('/api/tickets')
    .set('Cookie', global.getAuthCookie())
    .send({
        title: 'asdlkfj',
        price: 20
    });

    await request(app)
      .put(`/api/tickets/${response.body.id}`)
      // a different user
      .set('Cookie', global.getAuthCookie())
      .send({
          title: 'lksljklkj',
          price: 100
      })
      .expect(401);


});

it('returns a 400 if the user provides an invalid title or price', async () => {
    const cookie = global.getAuthCookie();

    const response = await request(app)
        .post('/api/tickets')
        .set('Cookie', cookie)
        .send({
            title: 'asdlkfj',
            price: 20
        });
    
    await request(app)
      .put(`/api/tickets/${response.body.id}`)
      // same user
      .set('Cookie', cookie)
      .send({
          title: '',
          price: 20
      })
      .expect(400);

    await request(app)
      .put(`/api/tickets/${response.body.id}`)
      // same user
      .set('Cookie', cookie)
      .send({
          title: 'asdffsdf',
          price: -20
      })
      .expect(400);
});

it('updates the ticket provided valid inputs', async () => {
    const cookie = global.getAuthCookie();

    const response = await request(app)
        .post('/api/tickets')
        .set('Cookie', cookie)
        .send({
            title: 'asdlkfj',
            price: 20
        });

    await request(app)
      .put(`/api/tickets/${response.body.id}`)
      .set('Cookie', cookie)
      .send({
          title: 'new title',
          price: 100
      })
      .expect(200);

    // fetch ticket after update
    const ticketResponse = await request(app)
      .get(`/api/tickets/${response.body.id}`)
      .send();

    expect(ticketResponse.body.title).toEqual('new title');
    expect(ticketResponse.body.price).toEqual(100);
});

it('rate limits repeated updates from one client address', async () => {
    const update = () =>
      request(app)
        .put(`/api/tickets/${new mongoose.Types.ObjectId().toHexString()}`)
        .set('X-Forwarded-For', '203.0.113.1')
        .send({ title: 'title', price: 10 });

    for (let i = 0; i < 60; i++) {
        await update().expect(401);
    }
    await update().expect(429);
});
