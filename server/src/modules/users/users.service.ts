import type { Queryable } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import {
  findByIdentity,
  findOrAddByEmail,
  recordLogin,
  saveIdentity,
  type Profile,
} from './users.repository.ts';

/** The person behind a login. Call it inside a transaction. The provider must have checked the email. */
export async function signIn(db: Queryable, profile: Profile) {
  const user = (await findByIdentity(db, profile)) ?? (await findOrAddByEmail(db, profile));
  if (user.status === 'suspended') {
    throw new AppError(403, 'account_suspended', 'This account is suspended');
  }
  if (!(await saveIdentity(db, user.id, profile))) {
    throw new AppError(409, 'identity_taken', 'This login belongs to another account');
  }
  return recordLogin(db, user.id, profile);
}
