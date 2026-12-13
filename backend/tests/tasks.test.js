const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectDB } = require('../src/config/db');
const { Task } = require('../src/models/Task');

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/taskboard_lite_test';

let server;
let baseUrl;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('TaskBoard Lite API Integration Tests', () => {
  before(async () => {
    await connectDB(TEST_MONGO_URI);
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  beforeEach(async () => {
    await Task.deleteMany({});
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health confirms Express and MongoDB are up', async () => {
    const { status, body } = await request('/api/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'UP');
    assert.equal(body.database, 'connected');
  });

  it('POST /api/tasks creates a task with defaults and persists in MongoDB', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Fix header alignment on mobile',
        description: 'Navbar wraps awkwardly below 480px',
        priority: 'High',
        type: 'Bug',
        assignee: 'Amarnadh',
      }),
    });

    assert.equal(status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.title, 'Fix header alignment on mobile');
    assert.equal(body.data.status, 'To Do');
    assert.equal(body.data.priorityRank, 3);

    const savedInDb = await Task.findById(body.data._id);
    assert.ok(savedInDb);
    assert.equal(savedInDb.assignee, 'Amarnadh');
  });

  it('POST /api/tasks rejects invalid title, enum, and dueDate with 400', async () => {
    const { status, body } = await request('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Hi',
        priority: 'Urgent',
        dueDate: 'not-a-date',
      }),
    });

    assert.equal(status, 400);
    assert.equal(body.success, false);
    assert.ok(body.details.title);
    assert.ok(body.details.priority);
    assert.ok(body.details.dueDate);
  });

  it('GET /api/tasks supports status, priority, type, safe regex search, and priority sort', async () => {
    await Task.insertMany([
      {
        title: 'Low priority cleanup',
        priority: 'Low',
        status: 'To Do',
        type: 'Improvement',
      },
      {
        title: 'Crash in (payment) webhook',
        priority: 'High',
        status: 'In Progress',
        type: 'Bug',
        assignee: 'Priya',
      },
      {
        title: 'Add dark theme toggle',
        priority: 'Medium',
        status: 'Done',
        type: 'Feature',
      },
    ]);

    const sorted = await request('/api/tasks?sort=priority');
    assert.equal(sorted.status, 200);
    assert.equal(sorted.body.count, 3);
    assert.deepEqual(
      sorted.body.data.map((t) => t.priority),
      ['High', 'Medium', 'Low']
    );

    // Parentheses in search must not throw a RegExp syntax error.
    const searched = await request('/api/tasks?search=(payment)&type=Bug');
    assert.equal(searched.status, 200);
    assert.equal(searched.body.count, 1);
    assert.equal(searched.body.data[0].title, 'Crash in (payment) webhook');
  });

  it('GET /api/tasks/stats returns accurate aggregate counts including overdue', async () => {
    const now = new Date();
    const yesterday = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - 1)
    );

    await Task.insertMany([
      { title: 'Overdue critical bug', status: 'To Do', priority: 'High', dueDate: yesterday },
      { title: 'Active feature', status: 'In Progress', priority: 'Medium' },
      { title: 'Finished earlier', status: 'Done', priority: 'High', dueDate: yesterday },
    ]);

    const { status, body } = await request('/api/tasks/stats');
    assert.equal(status, 200);
    assert.deepEqual(body.data, {
      total: 3,
      todo: 1,
      inProgress: 1,
      done: 1,
      highPriorityOpen: 1,
      overdue: 1,
    });
  });

  it('PATCH /api/tasks/:id updates status and handles bad/missing IDs properly', async () => {
    const created = await Task.create({
      title: 'Implement unit test suite',
      status: 'To Do',
      priority: 'Medium',
    });

    const updated = await request(`/api/tasks/${created._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Done', priority: 'High' }),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.status, 'Done');
    assert.equal(updated.body.data.priorityRank, 3);

    const emptyUpdate = await request(`/api/tasks/${created._id}`, {
      method: 'PATCH',
      body: JSON.stringify({}),
    });
    assert.equal(emptyUpdate.status, 400);

    const badId = await request('/api/tasks/not-an-object-id', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Done' }),
    });
    assert.equal(badId.status, 400);

    const missingId = new mongoose.Types.ObjectId();
    const notFound = await request(`/api/tasks/${missingId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Done' }),
    });
    assert.equal(notFound.status, 404);
  });

  it('DELETE /api/tasks/:id deletes the task and returns 404 afterwards', async () => {
    const created = await Task.create({ title: 'Temporary test task' });

    const del = await request(`/api/tasks/${created._id}`, { method: 'DELETE' });
    assert.equal(del.status, 200);

    const afterDel = await request(`/api/tasks/${created._id}`);
    assert.equal(afterDel.status, 404);
  });

  it('Unknown API route returns 404 JSON response', async () => {
    const { status, body } = await request('/api/unknown-endpoint');
    assert.equal(status, 404);
    assert.equal(body.success, false);
  });
});
