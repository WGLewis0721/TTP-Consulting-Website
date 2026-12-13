import { scheduling } from './content/scheduling';

export type Slot = { dateId: string; dateLabel: string; time: string; start?:string };
export type DemoCalendar = {
  available(): Slot[];
  confirm(slot: Slot): { ok: true } | { ok: false; message: string };
};
export function createDemoCalendar(failFirst = false): DemoCalendar {
  let rejectNext = failFirst;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: scheduling.timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(today.find(item => item.type === type)?.value);
  const date = new Date(Date.UTC(part('year'), part('month') - 1, part('day')));
  const label = new Intl.DateTimeFormat('en-US', { weekday:'long', month:'long', day:'numeric', timeZone:'UTC' });
  const slots: Slot[] = [];
  for (let day = 0; day < scheduling.days;) {
    date.setUTCDate(date.getUTCDate() + 1);
    if ([0,6].includes(date.getUTCDay())) continue;
    const dateId = date.toISOString().slice(0,10);
    slots.push(...scheduling.times.map(time => ({ dateId, dateLabel:label.format(date), time })));
    day++;
  }
  return {
    available: () => slots.map(slot => ({ ...slot })),
    confirm: slot => {
      if (rejectNext) {
        rejectNext = false;
        return { ok:false, message:'The simulated calendar could not confirm that time. Try again or choose another time.' };
      }
      return slots.some(item => item.dateId === slot.dateId && item.time === slot.time)
        ? { ok:true }
        : { ok:false, message:'This sample time is unavailable. Choose another time.' };
    },
  };
}
