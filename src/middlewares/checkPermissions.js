// checkPermissions.js
import defineAbilitiesFor from '../config/caslConfig.js';

const checkPermissions = (action, subject) => (req, res, next) => {
  const user = req.user;

  if (!user) {
    console.warn(`[PERMISSION] Unauthorized access attempt to ${action} on ${subject} - no user`);
    return res.status(401).json({ error: 'User not authenticated' });
  }

  const ability = defineAbilitiesFor(user);

  if (ability.can(action, subject)) {
    return next();
  } else {
    console.warn(
      `[PERMISSION] User ${user.id || user.email || 'unknown'} (IP: ${req.ip}) tried ${action} on ${subject} without permission`
    );

    return res.status(403).json({
      error: 'Access denied',
      action,
      subject,
      // optional: rules: ability.rules // only for debugging
    });
  }
};

export default checkPermissions;