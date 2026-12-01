export default async function loadRoutes(app, routes) {
  const routeModules = [
    ['auth', './routes/autentificacion.js'],
    ['users', './routes/userRoutes.js'],
    ['sms', './routes/sms.js'],
    ['upload', './routes/upload.js'],
    ['notifications', './routes/notifications.js'],
  ];

  for (const [routeName, modulePath] of routeModules) {
    const routeModule = await import(modulePath);
    app.use(routes[routeName], routeModule.default);
  }
}
