import { Flame, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { inGroup, showcaseItems } from '@/modules/library/showcase';
import { LibraryCard } from './library-card.component';
import { LibraryPreview } from './library-preview.component';
import { LibraryTiles } from './library-tiles.component';
import { libraryStyles as styles } from './library.styles';

const slugs = showcaseItems.map(({ slug }) => slug);
const controls = inGroup(showcaseItems, 'components').map(({ slug }) => slug);
const blocks = inGroup(showcaseItems, 'blocks').map(({ slug }) => slug);
const widgets = inGroup(showcaseItems, 'widgets');
/** Pictures that fill the wall with color. */
const wall = [
  'paper-marbling',
  'butterflies',
  'meadow',
  'sky-lanterns',
  'blinds-picture',
  'koi-pond',
  'dandelion',
  'zen-garden',
];
/** The ones that read best this small. */
const tiles = [
  'time-scrubber',
  'huddle',
  'image-compare',
  'usage-meter',
  'slide-to-confirm',
  'card-stack',
  'emoji-reactions',
  'checklist',
  'assignee-picker',
];
const artwork = [1, 5, 9, 2, 3, 7, 4, 6, 8];

export function Library() {
  return (
    <section id="library" aria-labelledby="library-title" className={styles.root}>
      <div className={styles.header}>
        <p className={styles.label}>Library</p>
        <h2 id="library-title" className={styles.title}>
          Every state,
          <br />
          already designed
        </h2>
        <p className={styles.lead}>Controls and blocks that look and move like one set.</p>
      </div>
      <ul className={styles.grid}>
        <LibraryCard
          title="Small controls and whole blocks"
          text={`${controls.length} components, ${blocks.length} blocks and ${widgets.length} widgets, each with its own install command.`}
          className={styles.narrow}
        >
          <div aria-hidden className={styles.wallFade}>
            <div className={styles.wall}>
              {wall.slice(0, 4).map((slug) => (
                <LibraryPreview key={slug} slug={slug} />
              ))}
              <div />
              {wall.slice(4).map((slug) => (
                <LibraryPreview key={slug} slug={slug} />
              ))}
            </div>
          </div>
          <div aria-hidden className={styles.count}>
            {slugs.length}
          </div>
        </LibraryCard>
        <LibraryCard
          title="Motion, ready to ship"
          text="Every movement can be interrupted, and rests for people who ask for less of it."
          className={styles.wide}
          snow
        >
          <div className={styles.film}>
            <img
              src="/art/flower.webp"
              alt=""
              width={1568}
              height={840}
              loading="lazy"
              className={styles.filmPicture}
            />
            <Link to="/components/card-stack" className={styles.pick}>
              <Flame aria-hidden className="size-3.5 fill-current" />
              <strong className="font-semibold">Our pick</strong>
              <span aria-hidden>·</span>
              <span className="text-[#48484c]">Card stack</span>
            </Link>
          </div>
        </LibraryCard>
        <LibraryCard
          title="Shown as it is"
          text="These are pictures of the real components, not mockups."
          className={styles.third}
          small
        >
          <LibraryTiles>
            {tiles.map((slug) => (
              <LibraryPreview key={slug} slug={slug} />
            ))}
          </LibraryTiles>
        </LibraryCard>
        <LibraryCard
          title="Swipe, drag or press a key"
          text="Gestures follow your finger, and each one has a keyboard way too."
          className={styles.third}
          small
        >
          <div aria-hidden className={styles.fan}>
            <div className={styles.fanShadow} />
            {['photo-left', 'photo-right', 'photo-front'].map((name, index) => (
              <img
                key={name}
                src={`/art/${name}.webp`}
                alt=""
                width={600}
                height={600}
                loading="lazy"
                className={`${styles.photo} ${styles.photos[index]}`}
              />
            ))}
          </div>
        </LibraryCard>
        <LibraryCard
          title="Free while we build"
          text="Everything here is open to try. No account and no card."
          className={styles.third}
          small
          snow
        >
          <LibraryTiles>
            {artwork.map((name) => (
              <div key={name} className={styles.preview}>
                <img
                  src={`/art/tiles/${name}.webp`}
                  alt=""
                  width={360}
                  height={270}
                  loading="lazy"
                  className={styles.picture}
                />
              </div>
            ))}
          </LibraryTiles>
          <Link to="/pricing" className={styles.plans}>
            <Zap aria-hidden className="size-4 fill-current" />
            See pricing
          </Link>
        </LibraryCard>
      </ul>
    </section>
  );
}
