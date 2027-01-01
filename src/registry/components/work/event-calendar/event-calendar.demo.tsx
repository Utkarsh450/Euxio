import { Cake, Clapperboard, Music, Plane, Rocket, Users } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { EventCalendar } from './event-calendar.component';
import { eventCalendarMeta } from './event-calendar.meta';

const events = [
  {
    id: 'crit',
    date: '2027-01-05',
    title: 'Design review',
    text: 'Room 4, at 3 pm',
    icon: <Users />,
    color: '#5b4be0',
  },
  {
    id: 'film',
    date: '2027-01-14',
    title: 'Film night',
    text: 'Bring popcorn and a friend',
    icon: <Clapperboard />,
    color: '#c92a4b',
  },
  {
    id: 'cake',
    date: '2027-01-14',
    title: 'Lena turns 30',
    text: 'Cake at noon',
    icon: <Cake />,
    color: '#c2410c',
  },
  {
    id: 'trip',
    date: '2027-01-20',
    title: 'Flight to Lisbon',
    text: 'Leaves at 9:40, gate B12',
    icon: <Plane />,
    color: '#0b7285',
  },
  {
    id: 'show',
    date: '2027-01-23',
    title: 'Harbor Lights, live',
    text: 'Doors open at 8 pm',
    icon: <Music />,
    color: '#9c2fb5',
  },
  {
    id: 'ship',
    date: '2027-01-27',
    title: 'Launch day',
    text: 'Everything goes out at 10 am',
    icon: <Rocket />,
    color: '#187a3f',
  },
  {
    id: 'next',
    date: '2027-02-10',
    title: 'Team lunch',
    text: 'The place by the river',
    icon: <Users />,
    color: '#5b4be0',
  },
];

export function EventCalendarDemo() {
  const [monday, setMonday] = useState(true);
  return (
    <DemoStage
      name={eventCalendarMeta.name}
      settings={
        <label className={setting.row}>
          Start on Monday
          <input
            type="checkbox"
            checked={monday}
            onChange={(event) => setMonday(event.target.checked)}
            className={setting.checkbox}
          />
        </label>
      }
    >
      <EventCalendar
        events={events}
        defaultMonth="2027-01-01"
        today="2027-01-12"
        weekStartsOn={monday ? 1 : 0}
      />
    </DemoStage>
  );
}
