/**
 * Strips MongoDB operator keys ($gt, $ne, ...) and dotted paths from incoming
 * data so a crafted body like { "email": { "$ne": null } } cannot be smuggled
 * into a query. Applied to body, query and params on every request.
 */
const scrub = (value) => {
  if (Array.isArray(value)) {
    return value.map(scrub);
  }
  if (value !== null && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) continue;
      clean[key] = scrub(val);
    }
    return clean;
  }
  return value;
};

export const sanitize = (req, res, next) => {
  if (req.body) req.body = scrub(req.body);

  // req.query and req.params are getter-backed on some Express versions, so
  // mutate in place rather than reassigning the whole object.
  for (const source of [req.query, req.params]) {
    if (!source) continue;
    for (const key of Object.keys(source)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete source[key];
      } else {
        source[key] = scrub(source[key]);
      }
    }
  }

  next();
};
