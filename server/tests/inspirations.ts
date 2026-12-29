import { webp } from './pictures.ts';
import { ada, type TestApp } from './test-app.ts';
import { webOrigin } from './test-env.ts';

export const design = (more: object = {}) => ({
  title: 'Glass clock',
  url: 'https://ada.design/clock',
  idea: 'A clock where the light moves',
  maker: 'Ada Studio',
  makerUrl: 'https://social.design/@ada',
  picture: { type: 'image/webp', data: webp().toString('base64') },
  mayShow: true,
  ...more,
});

/** Short ways to ask, for people by their session. */
export function askFor({ app, database, people, login }: TestApp) {
  type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  const ask = async (method: Method, path: string, session?: string, payload?: object, ip = '') =>
    app.inject({
      method,
      url: `/inspirations${path}`,
      headers: { origin: webOrigin },
      cookies: session ? { library_session: session } : {},
      ...(payload && { payload }),
      ...(ip && { remoteAddress: ip }),
    });
  async function person(name: string, role = 'member') {
    const email = `${name}@example.com`;
    people.set(name, { ...ada, providerUserId: `google-${name}`, email, name });
    await login(name);
    await database.query('update users set role = $2 where email = $1', [email, role]);
    return (await login(name)).session;
  }
  /** Sends a request and approves it. Returns its slug. */
  async function publish(session: string | undefined, admin: string | undefined, more: object) {
    const sent = await ask('POST', '/requests', session, design(more));
    if (sent.statusCode !== 204) throw new Error(sent.body);
    const { rows } = await database.query<{ slug: string }>(
      'select slug from inspirations order by created_at desc limit 1',
    );
    const slug = rows[0]?.slug ?? '';
    await ask('PATCH', `/${slug}`, admin, { decision: 'approve' });
    return slug;
  }
  return { ask, person, publish };
}
