const request = require('supertest');
const chai = require('chai');
const expect = chai.expect;
const fs = require('fs');
const path = require('path');
const app = require('../src/app');

const usersFile = path.join(__dirname, '../src/users.json');

describe('User API Tests', () => {
  let backup;

  before(() => {
    backup = fs.existsSync(usersFile) ? JSON.parse(fs.readFileSync(usersFile)) : [];
    // reset to a known baseline for deterministic tests
    fs.writeFileSync(usersFile, JSON.stringify([
      { id: 1, username: 'admin', password: 'admin123', email: 'admin@example.com' }
    ], null, 2));
  });

  after(() => {
    fs.writeFileSync(usersFile, JSON.stringify(backup, null, 2));
  });

  it('should return all users', async () => {
    const res = await request(app).get('/users');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(res.body.length).to.be.greaterThan(0);
  });

  it('should create a new user', async () => {
    const newUser = { username: 'testuser', password: 'testpass', email: 'test@example.com' };
    const res = await request(app).post('/users').send(newUser);
    expect(res.status).to.equal(201);
    expect(res.body).to.include({ username: 'testuser', email: 'test@example.com' });
    expect(res.body).to.have.property('id');
  });

  it('should get user by id', async () => {
    const created = await request(app).post('/users').send({ username: 'byid', password: 'x', email: 'byid@example.com' });
    const id = created.body.id;
    const res = await request(app).get(`/users/${id}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('id', id);
  });

  it('should update a user', async () => {
    const created = await request(app).post('/users').send({ username: 'toupdate', password: 'x', email: 'u@example.com' });
    const id = created.body.id;
    const res = await request(app).put(`/users/${id}`).send({ username: 'updated' });
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('username', 'updated');
  });

  it('should delete a user', async () => {
    const created = await request(app).post('/users').send({ username: 'todelete', password: 'x', email: 'd@example.com' });
    const id = created.body.id;
    const res = await request(app).delete(`/users/${id}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('message', 'User deleted');

    const verify = await request(app).get(`/users/${id}`);
    expect(verify.status).to.equal(404);
  });
});
