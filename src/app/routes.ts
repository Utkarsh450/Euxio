import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

export default [
  index('routes/home.route.tsx'),
  layout('layout/library.layout.tsx', [
    route('components/:slug?', 'routes/component.route.tsx'),
    route('saved', 'routes/saved.route.tsx'),
    route('devices', 'routes/devices.route.tsx'),
    route('introduction', 'routes/introduction.route.tsx'),
    route('installation', 'routes/installation.route.tsx'),
    route('mcp', 'routes/mcp.route.tsx'),
    route('agent-kits', 'routes/agent-kits.route.tsx'),
    route('inspirational', 'routes/inspirational.route.tsx'),
  ]),
  route('request', 'routes/request.route.tsx'),
  route('review', 'routes/review.route.tsx'),
  route('errors', 'routes/errors.route.tsx'),
  route('pricing', 'routes/pricing.route.tsx'),
  route('privacy', 'routes/privacy.route.tsx'),
] satisfies RouteConfig;
