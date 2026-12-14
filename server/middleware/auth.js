import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tg-web-clone-dev-secret-2026';

export function signToken(user) {
  return jwt.sign(
    { id: user.id || user._id?.toString(), username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = header.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
