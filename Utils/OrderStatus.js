const OPEN_STATUSES = ["placed", "accepted", "ready", "on_the_way"];
const STATUSES = [...OPEN_STATUSES, "completed", "rejected", "cancelled", "expired"];
const RELEASED_STATUSES = ["rejected", "cancelled", "expired"];

const TRANSITIONS = {
  seller: {
    accepted: ["placed"],
    rejected: ["placed"],
    ready: ["accepted"],
    on_the_way: ["accepted"],
    completed: ["accepted", "ready", "on_the_way"],
    cancelled: ["accepted", "ready", "on_the_way"],
  },
  buyer: { cancelled: ["placed", "accepted"] },
};

module.exports = { OPEN_STATUSES, STATUSES, RELEASED_STATUSES, TRANSITIONS };
