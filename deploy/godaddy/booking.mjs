import { createHash } from 'node:crypto';
import { createHostNotifier } from './booking-email.mjs';

const apiOrigin = 'https://api.calendly.com';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const day = 86400000;
const conflict = { error:'That time is no longer available. Refresh the calendar and choose another time.', refresh:true };
const ambiguous = { error:'The calendar did not return a confirmation. Check your email before trying again or choosing another time.', uncertain:true };

export function createBookingService(env=process.env, request=fetch, now=Date.now) {
  const mode = env.TTP_BOOKING_MODE || 'demo';
  if (mode === 'demo') {
    return {
      config: async () => [200, { mode:'demo' }],
      slots: async () => [409, { error:'Live scheduling is disabled.' }],
      book: async () => [409, { error:'Live scheduling is disabled.' }],
    };
  }

  const eventType = env.CALENDLY_EVENT_TYPE_URI;
  const token = env.CALENDLY_TOKEN;
  const timezone = env.TTP_BOOKING_TIMEZONE || 'America/Chicago';
  const availabilityDays = Number(env.TTP_BOOKING_WINDOW_DAYS || 14);
  const timezoneLabel = env.TTP_BOOKING_TIMEZONE_LABEL || (timezone === 'America/Chicago' ? 'Central Time' : timezone);
  Intl.DateTimeFormat('en-US', { timeZone:timezone });

  if (mode !== 'calendly' || !token || !/^https:\/\/api\.calendly\.com\/event_types\/[a-f0-9-]{36}$/i.test(eventType || '') ||
      !Number.isInteger(availabilityDays) || availabilityDays < 1 || availabilityDays > 30) {
    throw new Error('Invalid TTP booking configuration. Check mode, token, event type URI, and window.');
  }

  const testGuest = env.TTP_TEST_GUEST_EMAIL?.trim().toLowerCase();
  const notifyHost = createHostNotifier(env,request);
  let cachedEvent;
  const requests = new Map();
  const pendingSlots = new Set();

  async function provider(path, body) {
    const response = await request(apiOrigin+path, {
      method:body ? 'POST' : 'GET',
      headers:{
        Authorization:'Bearer '+token, Accept:'application/json',
        ...(body ? {'Content-Type':'application/json'} : {}),
      },
      ...(body ? {body:JSON.stringify(body)} : {}),
      redirect:'error',
      signal:AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw Object.assign(new Error('Calendar provider request failed'), { status:response.status });
    }
    return response.json();
  }

  async function event() {
    if (cachedEvent && cachedEvent.expires > now()) return cachedEvent.value;
    const { resource } = await provider(new URL(eventType).pathname);
    const locations = resource?.locations ?? [];
    const location = locations[0];
    const supportedKinds = ['google_conference','microsoft_teams_conference','zoom_conference','webex_conference','gotomeeting_conference'];
    const questions = (resource?.custom_questions ?? []).filter(question => question.enabled !== false);
    const intake = questions.find(question => question.name === env.CALENDLY_INTAKE_QUESTION);
    if (!resource?.active || resource.kind !== 'solo' || !Number.isInteger(resource.duration) || resource.duration < 1 ||
        locations.length>1 || (location && !supportedKinds.includes(location.kind)) ||
        questions.some(question => question.required && question !== intake) || (env.CALENDLY_INTAKE_QUESTION && !intake)) {
      throw new Error('The Calendly event must be active and one-on-one, with a supported meeting location and no unmapped required questions.');
    }
    const value = { durationMinutes:resource.duration, location, intake };
    cachedEvent = { value, expires:now()+60000 };
    return value;
  }

  async function available(start=now()+30000, end=now()+availabilityDays*day) {
    const query = new URLSearchParams({
      event_type:eventType, start_time:new Date(start).toISOString(), end_time:new Date(end).toISOString(),
    });
    const { collection } = await provider('/event_type_available_times?'+query);
    if (!Array.isArray(collection)) throw new Error('Unexpected response from calendar provider.');
    return [...new Set(collection.filter(slot => slot.status==='available' && slot.invitees_remaining>0)
      .map(slot=>Date.parse(slot.start_time)).filter(time=>Number.isFinite(time)&&time>=start&&time<=end)
      .map(time=>new Date(time).toISOString()))].sort();
  }

  async function config() {
    try {
      const { durationMinutes } = await event();
      return [200, {mode:'live',timezone,timezoneLabel,durationMinutes,collectIntake:Boolean(env.CALENDLY_INTAKE_QUESTION || notifyHost), testMode:Boolean(testGuest)}];
    } catch {
      return [503,{error:'Online booking is temporarily unavailable.'}];
    }
  }

  async function slots() {
    try {
      await event();
      return [200,{slots:await available()}];
    } catch {
      return [503,{error:'The calendar could not load. Try refreshing availability.'}];
    }
  }

  async function reserve({start,name,email,intake}) {
    let activeEvent;
    try {
      activeEvent = await event();
      const stamp = Date.parse(start);
      if (!(await available(now()+30000, Math.min(stamp+60000, now()+availabilityDays*day))).includes(start)) return [409,conflict];
    } catch {
      return [503, {error:'Availability could not be checked. Try refreshing the calendar.'}];
    }

    try {
      const { resource } = await provider('/invitees', {
        event_type:eventType, start_time:start, invitee:{name,email,timezone},
        ...(activeEvent.location ? {location:{kind:activeEvent.location.kind}} : {}),
        ...(activeEvent.intake ? {questions_and_answers:[{
          question:activeEvent.intake.name, position:activeEvent.intake.position, answer:intake,
        }]} : {}),
      });
      if (!resource?.event || resource.status !== 'active') return [502,ambiguous];
      if (notifyHost) await notifyHost({id:resource.uri || resource.event, name,email,start,timezone,intake,durationMinutes:activeEvent.durationMinutes});
      const calendlyLink = value => typeof value==='string' && /^https:\/\/calendly\.com\//i.test(value) ? value : undefined;
      return [201, {booked:true,rescheduleUrl:calendlyLink(resource.reschedule_url),cancelUrl:calendlyLink(resource.cancel_url)}];
    } catch(error) {
      if ([409,422].includes(error.status)) return [409,conflict];
      if ([400,401,403,404,429].includes(error.status)) return [503,{error:'The calendar declined this request. Please try again later.'}];
      return [502,ambiguous];
    }
  }

  async function book(body) {
    const start = typeof body?.start==='string' ? body.start : '';
    const timestamp = Date.parse(start);
    const name = typeof body?.name==='string' ? body.name.trim() : '';
    const email = typeof body?.email==='string' ? body.email.trim().toLowerCase() : '';
    const intake = typeof body?.intake==='string' ? body.intake.trim() : '';
    if (!name || name.length>120 || !emailPattern.test(email) || email.length>254 || intake.length>1600 ||
        (env.CALENDLY_INTAKE_QUESTION && !intake) || !Number.isFinite(timestamp) || new Date(timestamp).toISOString()!==start) {
      return [400,{error:'Check your name, email, and selected date and time.'}];
    }
    if (testGuest && email!==testGuest) return [403,{error:'This preview is restricted to the designated test guest.'}];
    for (const [id, entry] of requests) if (entry.expires<=now()) requests.delete(id);
    const id = createHash('sha256').update(start+'|'+email).digest('hex');
    const existing = requests.get(id);
    if (existing) return existing.result;
    if (timestamp < now()+30000 || timestamp >= now()+availabilityDays*day) return [409,conflict];
    if (pendingSlots.has(start)) return [409,{error:'That time is being booked. Wait a moment and try again.'}];

    pendingSlots.add(start);
    const result = reserve({start,name,email,intake}).finally(()=>pendingSlots.delete(start));
    const entry = {result,expires:Infinity};
    requests.set(id,entry);
    const response = await result;
    if ([201,502].includes(response[0])) entry.expires = now() + day;
    else requests.delete(id);
    return response;
  }

  return {config,slots,book};
}

export function createBookingHandler(service) {
  return async function booking(req,res,path) {
    const send = ([status,body]) => res.writeHead(status,{
      'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    }).end(JSON.stringify(body));
    if (path==='/api/booking/config' && req.method==='GET') return send(await service.config());
    if (path==='/api/booking/slots' && req.method==='GET') return send(await service.slots());
    if (path!=='/api/booking/reserve' || req.method!=='POST') return send([404,{error:'Booking endpoint not found.'}]);
    if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')){
      return send([415,{error:'A JSON request is required.'}]);
    }
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size <= 8192) chunks.push(chunk);
      }
      if (size>8192) return send([413,{error:'Booking request is too large.'}]);
      return send(await service.book(JSON.parse(Buffer.concat(chunks).toString('utf8'))));
    } catch {
      return send([400,{error:'The booking request could not be read.'}]);
    }
  };
}
