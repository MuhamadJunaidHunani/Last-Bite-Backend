// Runs tasks with the same key one after another (within this server process)
const queues = new Map();

const withLock = (key, task) => {
  const run = (queues.get(key) ?? Promise.resolve()).then(task, task);
  const settled = run.catch(() => {});
  queues.set(key, settled);
  settled.then(() => queues.get(key) === settled && queues.delete(key));
  return run;
};

module.exports = withLock;
