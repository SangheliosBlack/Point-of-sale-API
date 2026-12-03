export default async function loadRoutes(app, routes) {
  const routeModules = [
    ['auth', './routes/autentificacion.js'],
    ['users', './routes/userRoutes.js'],
    ['clients', './routes/clientsRoutes.js'],
    ['categories', './routes/categoriesRoutes.js'],
    ['products', './routes/productsRoutes.js'],
    ['inventory', './routes/inventoryRoutes.js'],
    ['paymentMethods', './routes/paymentMethodsRoutes.js'],
    ['cashRegisters', './routes/cashRegistersRoutes.js'],
    ['orders', './routes/ordersRoutes.js'],
    ['tables', './routes/tableManagementRoutes.js'],
    ['reports', './routes/reportsRoutes.js'],
    ['settings', './routes/businessSettingsRoutes.js'],
    ['sms', './routes/sms.js'],
    ['notifications', './routes/notifications.js'],
    ['point', './routes/pointWebhooksRoutes.js'],
  ];

  for (const [routeName, modulePath] of routeModules) {
    const routeModule = await import(modulePath);
    app.use(routes[routeName], routeModule.default);
  }
}
