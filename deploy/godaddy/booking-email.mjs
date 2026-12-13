import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const escape = value => value.replace(/[&<>"']/g, character=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;',
}[character]));

export function buildHostEmail({from,to,name,email,start,timezone,durationMinutes,intake}) {
  const date = new Intl.DateTimeFormat('en-US',{
    timeZone:timezone,weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short',
  }).format(new Date(start));
  const fields = ['Guest: '+name+' ('+email+')', 'Time: '+date+' · '+durationMinutes+' minutes', intake ? 'Intake\n'+intake : ''].filter(Boolean);
  return {
    from,to:[to],reply_to:email,subject:'TTP Consulting | New consultation',
    text:'A consultation was booked.\n\n'+fields.join('\n\n'),
    html:'<html lang="en"><body><h1>New TTP consultation</h1>'+
      fields.map(field=>'<p>'+escape(field).replaceAll('\n','<br>')+'</p>').join('')+'</body></html>',
  };
}

export function createHostNotifier(env, request=fetch) {
  if (env.TTP_HOST_SUMMARY !== 'resend') return null;
  const from=env.RESEND_FROM;
  const to=env.TTP_HOST_EMAIL;
  const token=env.RESEND_API_KEY;
  if (!from || !to || !token) throw new Error('Missing Resend host summary settings.');
  return async function notify(booking) {
    const key = createHash('sha256').update(booking.id).digest('hex');
    const body = JSON.stringify(buildHostEmail({...booking,from,to}));
    for (let attempt=0; attempt<2; attempt++) {
      try {
        const response = await request('https://api.resend.com/emails',{
          method:'POST',redirect:'error',signal:AbortSignal.timeout(3500),
          headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':'ttp-booking/'+key},
          body,
        });
        if(response.ok) return;
        await response.body?.cancel();
        if(response.status<500 && response.status!==429) break;
      } catch {
        // A transient error may be retried with the same idempotency key.
      }
      if(attempt===0) await sleep(350);
    }
    console.warn('TTP host summary did not send. Calendar booking remains confirmed.');
  };
}
