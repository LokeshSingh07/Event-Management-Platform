const Event = require('../models/Event');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'event';

const generateUniqueSlug = async (name) => {
  const base = slugify(name);
  let candidate = base;
  let count = 1;

  while (await Event.exists({ slug: candidate })) {
    candidate = `${base}-${count}`;
    count += 1;
  }
  return candidate;
};

module.exports = { generateUniqueSlug };
