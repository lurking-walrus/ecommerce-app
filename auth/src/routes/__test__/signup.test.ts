// Supertest allows us to fake a request to Express app

// Supertest uses HTTP, not HTTPS
// Because we want to test cookies, need to set the "secure" option in app.ts
// to an env var that changes to "false" when using jest

import request from 'supertest';
import { app } from '../../app';

it('returns a 201 on successful signup', async () => {
    return request(app)
        .post('/api/users/signup')
        .send({
            email: 'test@test.com',
            password: 'password'
        })
        .expect(201);
});

it('returns a 400 with an invalid email', async () => {
    return request(app)
        .post('/api/users/signup')
        .send({
            email: 'lakjsdflj',
            password: 'password'
        })
        .expect(400);
});

it('returns a 400 with an invalid password', async () => {
    return request(app)
        .post('/api/users/signup')
        .send({
            email: 'test@test.com',
            password: 'p'
        })
        .expect(400);
});

it('returns a 400 with missing email and password', async () => {
    await request(app)
        .post('/api/users/signup')
        .send({
            email: 'test@test.com'
        })
        .expect(400);

    await request(app)
        .post('/api/users/signup')
        .send({
            password: 'alskjdffs'
        })
        .expect(400);

    await request(app)
        .post('/api/users/signup')
        .send({})
        .expect(400);
});

it('disallows duplicate emails', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({
          email: 'test@test.com',
          password:'password'
      })
      .expect(201);

    await request(app)
      .post('/api/users/signup')
      .send({
          email: 'test@test.com',
          password:'password'
      })
      .expect(400);
      
});

// This will fail unless 'secure' option for cookieSession
// is set to false in app.ts
it('sets a cookie after successful signup', async () => {
    const response = await request(app)
      .post('/api/users/signup')
      .send({
          email: 'test@test.com',
          password:'password'
      })
      .expect(201);
    
    expect(response.get('Set-Cookie')).toBeDefined();
});

it('rejects an email that is not a string', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({ email: 'test@test.com', password: 'password' })
      .expect(201);

    const response = await request(app)
      .post('/api/users/signup')
      .send({
          email: ['other@test.com', 'test@test.com'],
          password: 'password'
      })
      .expect(400);

    // must not reveal whether any address in the list is registered
    expect(response.body.errors[0].message).toEqual('Email must be valid');
});

it('rejects a password that is not a string', async () => {
    await request(app)
      .post('/api/users/signup')
      .send({ email: 'test@test.com', password: ['password'] })
      .expect(400);
});

it('rate limits each client address separately', async () => {
    const signup = (forwardedFor: string) =>
      request(app)
        .post('/api/users/signup')
        .set('X-Forwarded-For', forwardedFor)
        .send({});

    for (let i = 0; i < 100; i++) {
        await signup('203.0.113.1').expect(400);
    }
    await signup('203.0.113.1').expect(429);

    // only the entry added by the proxy (the last one) identifies the client
    await signup('198.51.100.9, 203.0.113.1').expect(429);
    await signup('203.0.113.2').expect(400);
});
