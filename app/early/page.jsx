import EarlyClient from '@/components/EarlyClient';
import { LightTheme } from '@/components/AppLight';

export const metadata = {
  title: 'Early | Beam',
  description:
    'Beam Early Access — complete Wave I & II quests, claim your early card, and invite builders.',
};

export default function EarlyPage() {
  return (
    <>
      <LightTheme />
      <EarlyClient />
    </>
  );
}
