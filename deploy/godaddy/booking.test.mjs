import assert from 'node:assert/strict';
import test from 'node:test';
import { createBookingService } from './booking.mjs';

const time = Date.parse('2027-01-04T15:00:00.000Z');
const start = '2027-01-05T15:00:00.000Z';
const eventPath = '/event_types/00000000-0000-0000-0000-000000000001';
const env = {
  TTP_BOOKING_MODE:'calendly', CALENDLY_TOKEN:'fixture-token',
  CALENDLY_EVENT_TYPE_URI:'https://api.calendly.com'+eventPath,
  TTP_TEST_GUEST_EMAIL:'guest@example.test', CALENDLY_INTAKE_QUESTION:'Consultation details',
  TTP_HOST_SUMMARY:'resend', RESEND_API_KEY:'fixture-mail-key',
  RESEND_FROM:'bookings@example.test', TTP_HOST_EMAIL:'host@example.test',
};
const booking = {start,name:'Test <Guest>',email:'guest@example.test',intake:'Need: <Coordinate> an initiative'};

function fixture({reserveStatus=201, mailStatus=200, open=true}={}) {
  const calls = [];
  const provider = async (url, request) => {
    const {pathname, searchParams} = new URL(url);
    const body = request.body ? JSON.parse(request.body) : undefined;
    calls.push({pathname,body,headers:request.headers});
    if(pathname===eventPath) return Response.json({resource:{
      active:true,kind:'solo',duration:30,locations:[{kind:'google_conference'}],
      custom_questions:[{name:'Consultation details',position:0,required:true,enabled:true}],
    }});
    if(pathname==='/event_type_available_times'){
      assert.equal(searchParams.get('event_type'),env.CALENDLY_EVENT_TYPE_URI);
      return Response.json({collection:open?[{status:'available',invitees_remaining:1,start_time:start}]:[]});
    }
    if(pathname==='/invitees') return Response.json({resource:{event:'https://api.calendly.com/scheduled_events/test',
      uri:'https://api.calendly.com/scheduled_events/test/invitees/test',status:'active',
      reschedule_url:'https://calendly.com/resched/test',cancel_url:'https://calendly.com/cancel/test',
    }},{status:reserveStatus});
    if(pathname==='/emails') return Response.json({id:'mail-test'},{status:mailStatus});
    throw Error('Unrecognized provider request');
  };
  return {calls,service:createBookingService(env,provider,()=>time)};
}

test('Demo mode has no live availability or reservation',async()=>{
  const demo=createBookingService({},()=>assert.fail('Unexpected external request'));
  assert.deepEqual(await demo.config(),[200,{mode:'demo'}]);
  assert.equal((await demo.book(booking))[0],409);
});

test('Calendly booking sends one idempotent host summary and validates the guest',async()=>{
  const {service,calls}=fixture();
  assert.deepEqual(await service.config(),[200,{mode:'live',timezone:'America/Chicago',timezoneLabel:'Central Time',durationMinutes:30,collectIntake:true,testMode:true}]);
  assert.deepEqual(await service.slots(),[200,{slots:[start]}]);
  assert.equal((await service.book({...booking,email:'other@example.test'}))[0],403);
  const [a,b] = await Promise.all([service.book(booking),service.book(booking)]);
  assert.deepEqual(a,b);
  assert.equal(a[0],201);
  assert.equal(a[1].rescheduleUrl,'https://calendly.com/resched/test');
  const invitees=calls.filter(call=>call.pathname==='/invitees');
  const emails=calls.filter(call=>call.pathname==='/emails');
  assert.equal(invitees.length,1);
  assert.equal(invitees[0].body.invitee.email,booking.email);
  assert.equal(invitees[0].body.questions_and_answers[0].answer,booking.intake);
  assert.equal(emails.length,1);
  assert.deepEqual(emails[0].body.to,['host@example.test']);
  assert.match(emails[0].headers['Idempotency-Key'],/^ttp-booking\/[a-f0-9]{64}$/);
  assert.match(emails[0].body.html,/&lt;Coordinate&gt;/);
});

test('An unavailable or conflicting time never sends a host summary',async()=>{
  const unavailable=fixture({open:false});
  assert.equal((await unavailable.service.book(booking))[0],409);
  assert.equal(unavailable.calls.filter(call=>call.pathname==='/invitees').length,0);
  const conflict=fixture({reserveStatus:409});
  assert.equal((await conflict.service.book(booking))[0],409);
  assert.equal(conflict.calls.filter(call=>call.pathname==='/emails').length,0);
});

test('An ambiguous result blocks another provider submission for the same slot and guest',async()=>{
  const {service,calls}=fixture({reserveStatus:502});
  const result=await service.book(booking);
  assert.equal(result[0],502);
  assert.equal(result[1].uncertain,true);
  assert.deepEqual(await service.book(booking),result);
  assert.equal(calls.filter(call=>call.pathname==='/invitees').length,1);
});

test('An email rejection does not undo a confirmed calendar booking',async()=>{
  const {service,calls}=fixture({mailStatus:403});
  assert.equal((await service.book(booking))[0],201);
  assert.equal(calls.filter(call=>call.pathname==='/emails').length,1);
});
