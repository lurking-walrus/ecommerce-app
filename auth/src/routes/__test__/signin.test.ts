import request from 'supertest';
import { app } from '../../app';

it('fails when email that does not exist used', async () => {
    await request(app)
      .post('/api/users/signin')
      .send({
          email: 'test@test.com',
          password: 'password'
      })
      .expect(400);
});

it('fails when incorrect password used', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
          email: 'test@test.com',
          password: 'password'
      })
      .expect(201);

    await request(app)
      .post('/api/users/signin')
      .send({
          email: 'test@test.com',
          password: 'asdlkfjsdlkj'
      })
      .expect(400);
});

it('responds with a cookie when given valid credentials', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
          email: 'test@test.com',
          password: 'password'
      })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signin')
      .send({
          email: 'test@test.com',
          password: 'password'
      })
      .expect(200);
    
    expect(response.get('Set-Cookie')).toBeDefined();
});

it('does not sign in with a list of emails', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({ email: 'test@test.com', password: 'password' })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signin')
      .send({
          email: ['other@test.com', 'test@test.com'],
          password: 'password'
      })
      .expect(400);

    expect(response.get('Set-Cookie')).toBeUndefined();
});

it('rejects a query operator or a non-string password', async () => {
    await request(app)
      .post('/api/users/signin')
      .send({ email: { $ne: null }, password: 'password' })
      .expect(400);

    await request(app)
      .post('/api/users/signin')
      .send({ email: 'test@test.com', password: ['password'] })
      .expect(400);
});

it('rate limits failed attempts but not successful ones', async () => {
    const credentials = { email: 'test@test.com', password: 'password' };

    await request(app)
      .post('/api/users/signup')
      .send(credentials)
      .expect(201);

    const signin = (password: string) =>
      request(app)
        .post('/api/users/signin')
        .set('X-Forwarded-For', '203.0.113.1')
        .send({ ...credentials, password });

    for (let i = 0; i < 25; i++) {
        await signin('password').expect(200);
    }
    for (let i = 0; i < 20; i++) {
        await signin('wrong').expect(400);
    }

    const response = await signin('password').expect(429);
    expect(response.body.errors[0].message).toEqual(
      'Too many requests, please try again later'
    );
});
