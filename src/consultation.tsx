import { pagePath } from './paths';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { createDemoCalendar } from './calendar';
import type { Slot } from './calendar';
import { Icon } from './components';
import { ConfirmationCard } from './confirmation-card';
import { goals } from './content/site';
import { scheduling, stages, timelines, packageOutcomes } from './content/scheduling';
import { BookingError, getBookingMode, getLiveSlots, reserveSlot } from './live-booking';
import type { BookingMode, Receipt } from './live-booking';
import './consultation.css';

const steps = [
  { label:'Support', title:'What would you like help with?', next:'your stage', mobileNext:'Stage', description:'Choose the area that best matches your goal.' },
  { label:'Stage', title:'Where are you in the process?', next:'your primary need', mobileNext:'Need', description:'Choose the stage that best describes your work today.' },
  { label:'Need', title:'What would help most right now?', next:'timing', mobileNext:'Timing', description:'Choose the outcome you would like to work toward first.' },
  { label:'Timing', title:'When do you need support?', next:'your recommendation', mobileNext:'Package' },
  { label:'Recommendation', title:'Your preliminary recommendation', next:'contact details', mobileNext:'Details' },
  { label:'Contact', title:'How can we reach you?', next:'date and time', mobileNext:'Time' },
  { label:'Schedule', title:'Choose a sample date and time' },
  { label:'Confirmation', title:'Demo consultation complete' },
] as const;
const phases = ['Your need','Recommendation','Date & time','Confirm'];
const intake = steps.slice(0,4).map(item=>item.label);
const goalMarks = ['layers','chart','institution','calendar','people','gear','compass'];
const stageMarks = ['layers','chart','institution','calendar','people'];
const needMarks = ['target','chart','compass'];

type Answers = { goal:string; stage:string; need:string; timeline:string; details:string; name:string; email:string; organization:string; date:string; time:string };
type IntakeKey = 'goal' | 'stage' | 'need' | 'timeline';
type Errors = Partial<Record<keyof Answers | 'form',string>>;
const empty:Answers = {goal:'',stage:'',need:'',timeline:'',details:'',name:'',email:'',organization:'',date:'',time:''};
type Choice = { value:string; label:string; icon?:string; display?:ReactNode };
type ChoiceLayout = 'stack' | 'goals' | 'timing' | 'dates' | 'times';
const options = (values:readonly string[], icons:readonly string[]=[]) => values.map((value,index)=>({value,label:value,icon:icons[index]}));
const choiceFields:IntakeKey[] = ['goal','stage','need','timeline'];
const weekdays = new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'UTC'});
const months = new Intl.DateTimeFormat('en-US',{month:'short',timeZone:'UTC'});

function Progress({step}:{step:number}) {
  const phase = step<4 ? 0 : step<6 ? 1 : step-4;
  const progressList = (labels: readonly string[], active:number, className:string) => <ol className={'consultation-progress '+className}>{labels.map((label,index)=><li key={label} data-complete={index<active} aria-current={index===active?'step':undefined}><span aria-hidden="true">{index+1}</span><small>{label}</small></li>)}</ol>;
  return <nav className="booking-progress" aria-label="Consultation progress">
    {progressList(phases,phase,step<4?'progress-phases progress-desktop':'progress-phases')}
    {step<4&&progressList(intake,step,'progress-mobile')}
  </nav>;
}
function Choices({name,legend,choices,value,onChange,layout='stack'}:{
  name:string; legend:string; choices:Choice[]; value:string; onChange:(value:string)=>void; layout?:ChoiceLayout;
}) {
  return <fieldset className="consultation-choices"><legend>{legend}</legend>
    <div className={'consultation-options options-'+layout}>
      {choices.map(choice=><label className={'consultation-option'+(choice.value==='unsure'?' option-unsure':'')} key={choice.value}>
        <input type="radio" name={name} value={choice.value} checked={choice.value===value} onChange={()=>onChange(choice.value)}/>
        {choice.icon&&<Icon name={choice.icon}/>}
        {choice.display?<><span className="sr-only">{choice.label}</span><span aria-hidden="true" className="option-date">{choice.display}</span></>:<span>{choice.label}</span>}
      </label>)}
    </div>
  </fieldset>;
}
const slotId = (slot:Slot) => slot.start ?? slot.time;

function CalendarChoices({dates,daySlots,answers,onChange,booking,loading,refresh}:{
  dates:Slot[]; daySlots:Slot[]; answers:Answers; onChange:(key:'date'|'time',value:string)=>void;
  booking:BookingMode | null; loading:boolean; refresh:()=>void;
}) {
  if(!booking) return <div className="booking-calendar"><p role="status">{loading?'Loading calendar settings…':'Online scheduling is temporarily unavailable.'}</p>
    {!loading&&<button type="button" className="button secondary" onClick={refresh}>Retry calendar</button>}</div>;
  const isLive = booking.mode==='live';
  const calendarInfo = isLive ? booking : scheduling;
  return <div className="booking-calendar">
    <p className="demo-note">{isLive?(booking.testMode?'Test calendar':'Live availability'):'Simulated availability'} · {calendarInfo.timezoneLabel} · {calendarInfo.durationMinutes} minutes</p>
    {loading?<p role="status">Loading available times…</p>:dates.length===0&&<p>No available times to display.</p>}
    {isLive&&<button type="button" className="edit" onClick={refresh} disabled={loading}>Refresh availability</button>}
    <Choices name="date" legend="Select a date" choices={dates.map(slot=>{
      const date=new Date(slot.dateId+'T00:00:00Z');
      return {value:slot.dateId,label:slot.dateLabel,display:<><small>{weekdays.format(date)}</small><strong>{date.getUTCDate()}</strong><small>{months.format(date)}</small></>};
    })} value={answers.date} onChange={value=>onChange('date',value)} layout="dates"/>
    {daySlots.length>0 ? <Choices name="time" legend={(isLive?'Available times':'Example times')+' · '+calendarInfo.timezoneLabel} choices={daySlots.map(slot=>({value:slotId(slot),label:slot.time}))}
      value={answers.time} onChange={value=>onChange('time',value)} layout="times"/>
      : dates.length>0&&<p className="calendar-hint">Select a date to see {isLive?'available':'sample'} times.</p>}
  </div>;
}
export function Consultation() {
  const [step,setStep] = useState(0);
  const [answers,setAnswers] = useState<Answers>(empty);
  const [errors,setErrors] = useState<Errors>({});
  const [validationAttempt,setValidationAttempt] = useState(0);
  const [calendar] = useState(()=>createDemoCalendar(new URLSearchParams(location.search).get('demo')==='retry'));
  const [sampleSlots] = useState(()=>calendar.available());
  const [liveSlots,setLiveSlots] = useState<Slot[]>([]);
  const [booking,setBooking] = useState<BookingMode | null>(()=>import.meta.env.DEV?{mode:'demo'}:null);
  const [calendarLoading,setCalendarLoading] = useState(!import.meta.env.DEV);
  const [bookingPending,setBookingPending] = useState(false);
  const [bookingUncertain,setBookingUncertain] = useState(false);
  const [receipt,setReceipt] = useState<Receipt | null>(null);
  const inFlight = useRef(false);
  const slots = booking?.mode==='live' ? liveSlots : booking?.mode==='demo' ? sampleSlots : [];
  const live = booking?.mode==='live';
  const info = live ? booking : scheduling;
  const [navigated,setNavigated] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const errorNotice = useRef<HTMLParagraphElement>(null);
  const goal = goals.find(item=>item.id===answers.goal);
  const dates = slots.filter((slot,index)=>index===0||slot.dateId!==slots[index-1].dateId);
  const appointment = slots.find(slot=>slot.dateId===answers.date&&slotId(slot)===answers.time);
  const daySlots = slots.filter(slot=>slot.dateId===answers.date);
  const current = steps[step];
  const answerField = choiceFields[step];
  const choiceOptions = [
    goals.map((item,index)=>({value:item.id,label:item.name,icon:goalMarks[index]})),
    options(stages,stageMarks),
    options(goal?.needs??[],needMarks),
    options(timelines,timelines.map(()=> 'calendar')),
  ];
  const summary = [
    {label:'Goal',value:goal?.name,index:0}, {label:'Stage',value:answers.stage,index:1},
    {label:'Need',value:answers.need,index:2}, {label:'Timing',value:answers.timeline,index:3},
    {label:'Details',value:answers.details,index:3},
  ];

  useEffect(()=>{
    if(import.meta.env.DEV) return;
    let active = true;
    getBookingMode().then(mode=>{if(active) setBooking(mode);}).catch(()=>{}).finally(()=>{if(active) setCalendarLoading(false);});
    return ()=>{active=false;};
  },[]);

  useEffect(()=>{
    if(step!==6 || booking?.mode!=='live') return;
    let active=true;
    setCalendarLoading(true);
    getLiveSlots(booking).then(slots=>{if(active) setLiveSlots(slots);}).catch(error=>{
      if(active) setErrors({form:error instanceof Error?error.message:'Availability could not be loaded.'});
    }).finally(()=>{if(active) setCalendarLoading(false);});
    return ()=>{active=false;};
  },[step,booking]);

  useEffect(()=>{
    if(navigated) heading.current?.focus();
  },[step,navigated]);
  useEffect(()=>{
    if(validationAttempt) errorNotice.current?.focus();
  },[validationAttempt]);

  function set(key:keyof Answers,value:string) {
    setAnswers(previous=>({
      ...previous, [key]:value,
      ...(key==='goal'&&value!==previous.goal?{need:''}:{}),
      ...(key==='date'&&value!==previous.date?{time:''}:{}),
    }));
    if(Object.keys(errors).length) setErrors(previous=>({...previous,[key]:undefined,form:undefined}));
  }
  function go(index:number) {
    setNavigated(true);
    setErrors({});
    setStep(index);
  }
  async function refreshAvailability() {
    setCalendarLoading(true);
    setErrors({});
    try {
      if(booking?.mode==='live') {
        const refreshed = await getLiveSlots(booking);
        setLiveSlots(refreshed);
        setAnswers(previous=>refreshed.some(slot=>slot.dateId===previous.date&&slotId(slot)===previous.time)
          ? previous : {...previous,time:'',date:refreshed.some(slot=>slot.dateId===previous.date)?previous.date:''});
      } else setBooking(await getBookingMode());
    } catch(error) {
      setErrors({form:error instanceof Error?error.message:'Availability could not be loaded.'});
      setValidationAttempt(attempt=>attempt+1);
    } finally {setCalendarLoading(false);}
  }

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const feedback:Errors={};
    if(step===0&&!answers.goal) feedback.form='Select a service area or choose Not sure yet.';
    if(step===1&&!answers.stage) feedback.form='Select the stage that best describes your work.';
    if(step===2&&!answers.need) feedback.form='Select your primary need.';
    if(step===3&&!answers.timeline) feedback.form='Select your timeline to continue.';
    if(step===5) {
      if(!answers.name.trim()) feedback.name='Enter your name.';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email.trim())) feedback.email='Enter a valid email address.';
    }
    if(step===6) {
      if(inFlight.current||bookingUncertain) return;
      if(!booking) feedback.form='Online scheduling is temporarily unavailable.';
      else if(!appointment) feedback.form=live?'Choose an available date and time.':'Choose a sample date and time.';
      else if(live && appointment.start) {
        inFlight.current=true;
        setBookingPending(true);
        const intake = booking.collectIntake ? [
          'Service: '+goal?.name,'Preliminary recommendation: '+goal?.package,
          'Stage: '+answers.stage,'Priority: '+answers.need,'Timing: '+answers.timeline,
          answers.organization?'Organization: '+answers.organization:'',
          answers.details?'Notes: '+answers.details:'',
        ].filter(Boolean).join('\n') : '';
        try {
          setReceipt(await reserveSlot(appointment.start,answers.name,answers.email,intake));
        } catch(error) {
          if(error instanceof BookingError && error.refresh) {
            await refreshAvailability();
            setAnswers(previous=>({...previous,time:''}));
          }
          if(error instanceof BookingError && error.uncertain) setBookingUncertain(true);
          feedback.form=error instanceof Error?error.message:'The booking could not be confirmed.';
        } finally {
          setBookingPending(false);
          inFlight.current=false;
        }
      } else if(booking.mode==='demo') {
        const result=calendar.confirm(appointment);
        if(!result.ok) feedback.form=result.message;
      } else feedback.form='Choose an available date and time.';
    }
    if(Object.keys(feedback).length) {
      setErrors(feedback);
      setValidationAttempt(attempt=>attempt+1);
    }
    else if(step<7) go(step+1);
  }
  const hasError = Object.values(errors).some(Boolean);
  return <div className="booking-page">
    <div className="wrap booking-layout">
      <section className="booking-intro"><h1>Book a Consultation</h1><p>A guided experience to help you find the right support.</p></section>
      <Progress step={step}/>
      <section className="booking-panel" data-step={step+1} aria-labelledby="booking-step-title">
        <div className="step-body" key={step}>
          <p className="step-index">Step {step+1} of {steps.length}</p>
          <h2 ref={heading} id="booking-step-title" tabIndex={-1}>{live&&step===6?'Choose a date and time':live&&step===7?'Your consultation is booked':current.title}</h2>
          {'description' in current&&<p className="step-description">{current.description}</p>}
          {step===7 ? <div className="confirmation">
            <span className="success-icon"><Icon name="check"/></span>
            <p>{live?'Look for your confirmation and calendar invitation in your inbox.':'You completed the local consultation demo. No appointment or email was created.'}</p>
            <dl><dt>Preliminary recommendation</dt><dd>{goal?.package}</dd><dt>{live?'Appointment':'Sample appointment'}</dt><dd>{appointment?.dateLabel} at {appointment?.time} {info.timezoneLabel} · {info.durationMinutes} minutes</dd></dl>
            {appointment&&<ConfirmationCard
              status={live?(booking.testMode?'Test booking':'Confirmed booking'):'Sample booking'}
              dateId={appointment.dateId}
              time={appointment.start&&live?new Intl.DateTimeFormat('en-US',{
                timeZone:booking.timezone,hour:'numeric',minute:'2-digit',
              }).format(new Date(appointment.start)):appointment.time}
              timezone={info.timezoneLabel}
              duration={info.durationMinutes}
            />}
            <div className="confirmation-next"><h3>What happens next?</h3><p>{live?'We’ll discuss your goals and next steps together.':'In a live consultation, you’d discuss your goals and next steps with TTP Consulting.'}</p></div>
            <div className="step-actions">{live?(receipt?.rescheduleUrl&&<a className="button secondary" href={receipt.rescheduleUrl}>Reschedule</a>):<button type="button" className="button secondary" onClick={()=>go(6)}>Change sample time</button>}<a href={pagePath('/')} className="button booking-home">Return home <Icon name="arrow"/></a></div>
            {live?(receipt?.cancelUrl&&<a className="edit" href={receipt.cancelUrl}>Cancel appointment</a>):<button type="button" className="edit" onClick={()=>{setAnswers(empty);go(0);}}>Start over</button>}
          </div> : <form noValidate onSubmit={submit}>
            {hasError&&<p role="alert" tabIndex={-1} ref={errorNotice} className="booking-error">{errors.form||'Check the highlighted contact fields.'}</p>}
            {answerField&&<Choices name={answerField} legend={current.title} choices={choiceOptions[step]} value={answers[answerField]}
              onChange={value=>set(answerField,value)} layout={step===0?'goals':step===3?'timing':'stack'}/>}
            {step===3&&<label className="booking-field">Project details <span>(optional)</span><textarea maxLength={1000} rows={3} placeholder="Share a brief note about your goals." value={answers.details} onChange={event=>set('details',event.target.value)}/></label>}
            {step===4&&goal&&<>
              <p className="step-description">Based on your answers, here is a starting point for your consultation.</p>
              <div className="recommendation"><Icon name={goalMarks[goals.indexOf(goal)]}/><div><p className="recommendation-label">Preliminary</p><h3>{goal.package}</h3><p>{packageOutcomes[goal.id]}</p></div></div>
              <div className="recommendation-fit"><h3>Why this fits</h3><p>Your priority is to {answers.need.toLocaleLowerCase()}. We’ll discuss what’s realistic for your current stage and timeline.</p></div>
              <details className="answer-review"><summary>Review or edit your answers</summary><dl className="summary">
                {summary.filter(item=>item.value).map(item=><div key={item.label}><dt>{item.label}</dt><dd>{item.value}<button type="button" className="edit" aria-label={'Edit '+item.label.toLowerCase()} onClick={()=>go(item.index)}>Edit</button></dd></div>)}
              </dl></details>
            </>}
            {step===5&&<>
              <p className="step-description">{live?(booking.testMode?'Use the designated guest email for this test.':'Enter the email address where you want the calendar invitation.'):'Use sample contact details for this preview.'}</p>
              {(['name','email','organization'] as const).map((key,index)=><label className="booking-field" key={key}>
                <span className="field-label" id={key+'-label'}>{['Name','Email address','Organization'][index]}{key==='organization'&&<span> (optional)</span>}</span>
                <input type={key==='email'?'email':'text'} name={key} aria-labelledby={key+'-label'} autoComplete="off"
                  placeholder={['Enter your full name','Enter your email address','Enter your organization'][index]}
                  maxLength={key==='email'?254:120} required={key!=='organization'} value={answers[key]}
                  onChange={event=>set(key,event.target.value)} aria-invalid={errors[key]?true:undefined} aria-describedby={errors[key]?key+'-error':undefined}/>
                {errors[key]&&<span className="field-error" id={key+'-error'}>{errors[key]}</span>}
              </label>)}
              <p className="contact-privacy">{live?'We use these details to arrange your consultation.':'Sample details stay on this page.'} <a href={pagePath('/privacy')} target="_blank" rel="noopener">Privacy notice (opens in a new tab)</a></p>
            </>}
            {step===6&&<CalendarChoices dates={dates} daySlots={daySlots} answers={answers} onChange={set} booking={booking} loading={calendarLoading||bookingPending} refresh={refreshAvailability}/>}
            <div className="step-actions">
              {step===0 ? <a href={pagePath('/')} className="booking-back"><Icon name="arrow"/> Back to home</a>
                : <button type="button" className="booking-back" disabled={bookingPending||bookingUncertain} onClick={()=>go(step-1)}><Icon name="arrow"/> Back</button>}
              <button type="submit" className="button primary" disabled={bookingPending||bookingUncertain||(step===6&&(calendarLoading||!booking))}>{'next' in current?<><span className="booking-next-desktop">Continue to {current.next}</span><span className="booking-next-mobile">Next: {current.mobileNext}</span></>:(bookingPending?'Confirming…':live?'Confirm booking':'Confirm demo time')} <Icon name="arrow"/></button>
            </div>
          </form>}
        </div>
      </section>
      {step<4&&<aside className="booking-aside"><span>Your next steps</span><h2>A recommendation shaped around your needs</h2><p>Tell us about your goal, stage, priority, and timing. We’ll suggest a preliminary direction.</p>{booking?.mode==='demo'&&<p>This is a demo. Use sample contact details.</p>}{live&&booking.testMode&&<p>This calendar only accepts the designated test guest.</p>}</aside>}
    </div>
    <svg className="booking-ribbon" viewBox="0 0 400 36" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 5C90 4 143 36 253 33C316 31 362 19 400 10V36H0Z" fill="#152A50"/>
      <path d="M0 4C82 7 119 26 216 36H0Z" fill="#593B60"/>
      <path d="M0 5C72 14 112 28 188 36" fill="none" stroke="#D69528" strokeWidth="1.5"/>
    </svg>
  </div>;
}
