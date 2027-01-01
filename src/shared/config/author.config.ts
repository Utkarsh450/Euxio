export interface Author {
  name: string;
  role: string;
  /** Where the role leads. */
  portfolio: string;
  /** A square picture in `public`, such as `/people/author.webp`. Without one, the initials show. */
  photo: string | null;
}

/** Who makes this. Everyone can read this in the footer. */
export const author: Author = {
  name: 'Utkarsh Barnwal',
  role: 'Full stack AI engineer',
  portfolio: 'https://utkarshbarnwal.me',
  photo: '/people/author.webp',
};
