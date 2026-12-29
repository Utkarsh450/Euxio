import { takesDesigns } from '@/shared/config/design-uploads';
import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';

export const meta = () =>
  pageMeta({
    title: 'Privacy',
    description: 'What this website saves, why, and how to remove it.',
    path: '/privacy',
  });

const sections = [
  {
    title: 'What’s saved in your browser',
    text: 'If you change the theme or turn the sounds off, we save it. If you answer the cookie notice, we save your answer. If you save a component, we keep its name. The search remembers the last ten components you opened, and Clear in the search removes them. Without a login all of it stays on your device, and clearing your browser data removes it.',
  },
  {
    title: 'Voice note demo',
    text: 'The demo uses your microphone only while you record. The recording stays in the page, is never uploaded, and is gone when you delete it or leave.',
  },
  {
    title: 'If you log in',
    text: 'Login is optional and uses Google. We keep your name, email address, the address of your profile picture and Google’s id for you, so we recognize you next time. We also keep the names of the components you save, so you find them on every device. For each device you log in on, we note the browser, when you logged in and when it was last used, but not where you are. You see them under Your devices and can log each one out. One cookie keeps a device logged in for 30 days, and logging out ends it at once. We never see your Google password.',
  },
  {
    title: 'Views and likes',
    text: 'Under Inspirational we count how often each design is seen, once a day per visitor. To avoid counting you twice, we keep a scrambled code made from your account or network address. It changes every day, can’t be read back without our server’s secret key, and is deleted within a few days of new visits. Only the total stays. If you like a design, we keep that with your account. Others see only the number.',
  },
  ...(takesDesigns
    ? [
        {
          title: 'If you request a design',
          text: 'We keep what you send: the name, the picture or video, who made it with their social link, and our answer. We remove hidden details, such as the place, from a picture or an MP4 video before it leaves your browser. If we approve it, everyone sees it with the name and link you gave. If we decline it, we delete the picture and the video.',
        },
      ]
    : []),
  {
    title: 'If something breaks',
    text: 'When a part of this website fails, it tells our server what went wrong, on which page, and in which browser, so we can fix it. We leave out who you are and your network address, and remove email addresses from the text. A problem that has not happened for 90 days is deleted when we next look, or when something new breaks.',
  },
  {
    title: 'Backups',
    text: 'We keep copies of our database, so an accident does not lose your saved components. Each copy is deleted after about two weeks.',
  },
  {
    title: 'What we don’t collect',
    text: 'Apart from those counts and problems, this site has no visitor statistics, and no ads or tracking.',
  },
  {
    title: 'If that changes',
    text: 'If we add visitor statistics, we’ll update this page first and only include people who chose Accept.',
  },
];

export default function PrivacyRoute() {
  return <SimplePage title="Privacy" sections={sections} />;
}
