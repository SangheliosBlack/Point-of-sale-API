const buildPath = (apiVersion, routePath) => `${apiVersion}${routePath}`;

const apiVersion = '/api';

export default {
  auth:          buildPath(apiVersion,'/auth'),
  users:         buildPath(apiVersion, '/users'),
  clients:       buildPath(apiVersion, '/clients'),
  categories:    buildPath(apiVersion, '/categories'),
  products:      buildPath(apiVersion, '/products'),
  inventory:     buildPath(apiVersion, '/inventory'),
  paymentMethods: buildPath(apiVersion, '/payment-methods'),
  cashRegisters: buildPath(apiVersion, '/cash-registers'),
  orders:        buildPath(apiVersion, '/orders'),
  tables:        buildPath(apiVersion, '/tables'),
  reports:       buildPath(apiVersion, '/reports'),
  settings:      buildPath(apiVersion, '/settings'),
  sms:           buildPath(apiVersion,'/sms'),
  notifications: buildPath(apiVersion,'/notifications')
  ,point: buildPath(apiVersion, '/point')
};