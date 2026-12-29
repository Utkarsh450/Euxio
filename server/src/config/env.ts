import { z } from 'zod';

const origin = z.url({ protocol: /^https?$/ }).transform((value) => new URL(value).origin);

/** Names for the usual private networks, which `proxy-addr` knows. */
const NETWORKS = ['loopback', 'linklocal', 'uniquelocal'];
const address = z.union([z.enum(NETWORKS), z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()], {
  error: 'Use addresses, ranges such as 10.0.0.0/8, or "none"',
});

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().min(1).default('localhost'),
    PORT: z.coerce.number().int().min(1).max(65_535).default(4100),
    LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
    WEB_ORIGINS: z
      .string()
      .transform((value) => value.split(',').map((part) => part.trim()))
      .pipe(z.array(origin).min(1)),
    /**
     * The proxies of the host, separated by commas. Only they are believed when they say who a
     * visitor is. "none" when visitors reach this server directly. "hops:2" believes the last two
     * proxies, whatever their address: only right when everyone comes through them.
     */
    TRUSTED_PROXIES: z
      .union([
        // Hosts whose proxies change their addresses can only be counted.
        z
          .string()
          .regex(/^hops:[1-5]$/)
          .transform((value) => Number(value.slice(5))),
        z
          .string()
          .transform((value) => value.split(',').map((part) => part.trim()))
          .transform((parts) => (parts.join() === 'none' ? [] : parts))
          .pipe(
            z.array(
              // Everyone could then pretend to be someone else.
              address.refine((value) => !value.endsWith('/0'), 'This trusts everyone'),
            ),
          ),
      ])
      .optional(),
    /** "off" takes no designs from people. */
    DESIGN_UPLOADS: z.enum(['on', 'off']).default('on'),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    /** At the same time, for each copy of the server. */
    DATABASE_CONNECTIONS: z.coerce.number().int().min(1).max(50).default(10),
    /** Optional. Without it, every answer comes from the database. */
    REDIS_URL: z.url({ protocol: /^rediss?$/ }).optional(),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    GOOGLE_REDIRECT_URI: z.url({ protocol: /^https?$/ }),
    COOKIE_SECRET: z.string().min(32),
    /** Optional: proves that a request was passed on by the host of the website. */
    PROXY_SECRET: z.string().min(32).optional(),
    /** Optional: a Slack or Discord webhook that hears about new problems. */
    ERROR_WEBHOOK_URL: z.url({ protocol: /^https$/ }).optional(),
  })
  .refine(
    ({ NODE_ENV, GOOGLE_REDIRECT_URI }) =>
      NODE_ENV !== 'production' || GOOGLE_REDIRECT_URI.startsWith('https://'),
    { path: ['GOOGLE_REDIRECT_URI'], message: 'Must use https in production' },
  )
  // Without it, all visitors behind a proxy would share one limit, and nobody would notice why.
  .refine(
    ({ NODE_ENV, TRUSTED_PROXIES }) => NODE_ENV !== 'production' || TRUSTED_PROXIES !== undefined,
    { path: ['TRUSTED_PROXIES'], message: 'Name the proxies of your host, or "none"' },
  );

/** Everything the server can be told from outside, checked once at the start. */
export function readEnv(source: NodeJS.ProcessEnv) {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    // Names and reasons only. The values may be secret.
    const problems = result.error.issues.map(
      ({ path, message }) => `${path.join('.')}: ${message}`,
    );
    throw new Error(`Check server/.env\n${problems.join('\n')}`);
  }
  const { data } = result;
  return {
    isProduction: data.NODE_ENV === 'production',
    host: data.HOST,
    port: data.PORT,
    logLevel: data.LOG_LEVEL,
    webOrigins: data.WEB_ORIGINS,
    /** People return here after the login. */
    webOrigin: data.WEB_ORIGINS[0] ?? '',
    trustedProxies: data.TRUSTED_PROXIES ?? [],
    takesDesigns: data.DESIGN_UPLOADS === 'on',
    databaseUrl: data.DATABASE_URL,
    databaseConnections: data.DATABASE_CONNECTIONS,
    redisUrl: data.REDIS_URL ?? null,
    cookieSecret: data.COOKIE_SECRET,
    proxySecret: data.PROXY_SECRET ?? null,
    errorWebhookUrl: data.ERROR_WEBHOOK_URL ?? null,
    google: {
      clientId: data.GOOGLE_CLIENT_ID,
      clientSecret: data.GOOGLE_CLIENT_SECRET,
      redirectUri: data.GOOGLE_REDIRECT_URI,
    },
  };
}

export type Env = ReturnType<typeof readEnv>;
