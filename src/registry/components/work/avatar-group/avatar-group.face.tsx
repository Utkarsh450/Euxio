import { motion } from 'motion/react';
import { initialsOf } from './avatar-group.places';
import { avatarGroupStyles as styles } from './avatar-group.styles';
import type { AvatarPerson } from './avatar-group.types';

interface AvatarFaceProps {
  person: AvatarPerson;
  /** Faces with an id fly between the group and the list. */
  flightId?: string | undefined;
}

export function AvatarFace({ person, flightId }: AvatarFaceProps) {
  return (
    <motion.span
      aria-hidden
      {...(flightId ? { layoutId: flightId } : {})}
      style={{ borderRadius: 20 }}
      className={styles.face}
    >
      {person.avatar ?? <span className={styles.initials}>{initialsOf(person.name)}</span>}
    </motion.span>
  );
}
