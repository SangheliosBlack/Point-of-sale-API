const buildPath = (apiVersion, routePath) => `${apiVersion}${routePath}`;

const apiVersion = `/api/${process.env.API_VERSION || 'v1'}`;

export default {
  auth:          buildPath(apiVersion,'/auth'),
  users:         buildPath(apiVersion, '/users'),
  sms:           buildPath(apiVersion,'/sms'),
  upload:        buildPath(apiVersion,'/upload'),
  notifications: buildPath(apiVersion,'/notifications')
};