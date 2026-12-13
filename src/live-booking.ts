import type { Slot } from './calendar';

export type LiveConfig = { mode:'live'; timezone:string; timezoneLabel:string; durationMinutes:number; collectIntake:boolean; testMode:boolean };
export type BookingMode = {mode:'demo'} | LiveConfig;
export type Receipt = {booked:true; rescheduleUrl?:string; cancelUrl?:string};

export class BookingError extends Error {
  constructor(message:string, public refresh=false, public uncertain=false) {
    super(message);
  }
}

async function call<T>(path:string, body?:object):Promise<T> {
  const response = await fetch('/api/booking/'+path, {
    cache:'no-store',
    ...(body ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {}),
  }).catch(()=>{
    throw new BookingError(body ? 'Booking could not be verified. Check your email before trying another time.' :
      'The calendar is temporarily unavailable. Please try again.',false,Boolean(body));
  });
  if (path==='config' && response.status===404) return {mode:'demo'} as T;
  const data = await response.json().catch(()=>null);
  if (!response.ok || !data) throw new BookingError(
    data?.error ?? (body ? 'Booking could not be verified. Check your email before trying another time.' :'The calendar is temporarily unavailable.'),
    data?.refresh===true, data?.uncertain===true || (Boolean(body)&&!data),
  );
  return data;
}

export async function getBookingMode():Promise<BookingMode> {
  if(import.meta.env.DEV || import.meta.env.BASE_URL !== '/') return {mode:'demo'};
  const result = await call<BookingMode>('config');
  if(result.mode==='demo'||result.mode==='live') return result;
  throw new BookingError('Scheduling is temporarily unavailable.');
}

export async function getLiveSlots(config:LiveConfig):Promise<Slot[]> {
  const {slots} = await call<{slots:string[]}>('slots');
  const dateParts = new Intl.DateTimeFormat('en-US',{timeZone:config.timezone,year:'numeric',month:'2-digit',day:'2-digit'});
  const dateLabel = new Intl.DateTimeFormat('en-US',{timeZone:config.timezone,weekday:'long',month:'long',day:'numeric'});
  const timeLabel = new Intl.DateTimeFormat('en-US',{timeZone:config.timezone,hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  return slots.map(start=>{
    const date = new Date(start);
    const parts = dateParts.formatToParts(date);
    const part = (key:Intl.DateTimeFormatPartTypes) => parts.find(item=>item.type===key)?.value;
    return {start,dateId:[part('year'),part('month'),part('day')].join('-'),dateLabel:dateLabel.format(date),time:timeLabel.format(date)};
  });
}

export async function reserveSlot(start:string, name:string, email:string, intake:string):Promise<Receipt> {
  const receipt = await call<Receipt>('reserve',{start,name,email,intake});
  if(receipt.booked!==true) throw new BookingError('Booking could not be verified. Check your email before trying another time.',false,true);
  return receipt;
}
