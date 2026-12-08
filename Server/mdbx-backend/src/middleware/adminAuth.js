const isAdmin = async (req, res, next) => {
  const adminId = process.env.ADMIN_USER_ID;

  if (!adminId) {
    return res.status(500).json({ status: 'error', message: 'Admin not configured' });
  }

  if (req.user.id !== adminId) {
    return res.status(403).json({ status: 'error', message: 'Access denied. Admin only.' });
  }

  next();
};

module.exports = isAdmin;
