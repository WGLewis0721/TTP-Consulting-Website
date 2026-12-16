import { pagePath, sitePath } from './paths';
import { lazy, Suspense } from 'react';
import { BookingLink, Closing, Footer, Header, Icon, Pathway, Portrait, ServiceRail, ServicesGrid, CurvedWorkspace } from './components';
import { founder, site, home, founderStrengths, founderApproach } from './content/site';
const Consultation = lazy(() => import('./consultation').then(module => ({ default: module.Consultation })));

function Home() {
  return <>
    <section className="hero concept-hero"><div className="wrap hero-inner">
      <div className="hero-copy">
        <span className="eyebrow">{home.eyebrow}</span>
        <h1>{site.headline}</h1>
        <p className="hero-statement">{site.tagline}</p>
        <p className="hero-intro">{site.problem}</p>
        <div className="hero-journey"><Pathway/><div className="hero-action"><BookingLink/></div></div>
      </div>
      <CurvedWorkspace/>
    </div></section>
    <ServiceRail/>
    <section className="founder-band"><div className="wrap founder-split"><Portrait loading="lazy"/><div className="founder-teaser">
      <span className="eyebrow">{home.founderEyebrow}</span><h2>{home.founderHeading}</h2>
      <p className="role">{founder.name} · {founder.title}</p>
      <ul className="founder-outcomes">{founderApproach.map(item=><li key={item.title}><Icon name={item.icon}/><div><h3>{item.title}</h3><p>{item.description}</p></div></li>)}</ul>
      <a className="text-link" href={pagePath('/about')}>{home.founderLink} <Icon name="arrow"/></a>
    </div></div></section>
    <section className="section wrap process"><img src={sitePath(site.images.planning.src)} width={site.images.planning.width} height={site.images.planning.height} loading="lazy" alt={site.images.planning.alt}/><div><span className="eyebrow">{home.processEyebrow}</span><h2>{home.processHeading}</h2><ol>{site.process.map(([title,description])=><li key={title}><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol></div></section>
    <Closing title={home.closingTitle}/>
  </>;
}
function Services() {
  return <>
    <section className="service-hero concept-hero"><div className="wrap detail-hero">
      <div className="hero-copy"><span className="eyebrow">Services</span><h1>End-to-end support for high-impact initiatives.</h1><p>{site.problem}</p><BookingLink/></div>
      <CurvedWorkspace image={site.images.servicesHero}/>
    </div></section>
    <section className="section wrap service-directory" aria-labelledby="service-directory-title"><h2 id="service-directory-title" className="sr-only">Six ways we can support your team</h2><ServicesGrid/></section>
  </>;
}
function About() {
  return <>
    <section className="about-feature"><div className="wrap about-top">
      <div className="founder-identity" id="brittany-lee"><span className="eyebrow">Meet the founder</span><h1>{founder.name}</h1><p className="role">{founder.title}</p></div>
      <Portrait/>
      <div className="founder-bio">{founder.bio.slice(0,2).map(p=><p key={p}>{p}</p>)}</div>
      <blockquote><p>“{founder.quote}”</p><cite>{founder.name}</cite></blockquote>
    </div></section>
    <section className="strengths"><div className="wrap strengths-inner">
      <div><span className="eyebrow">Key strengths</span><h2>A multidisciplinary partner.</h2></div>
      <ul>{founderStrengths.map(item=><li key={item.title}><Icon name={item.icon}/><h3>{item.title}</h3><p>{item.description}</p></li>)}</ul>
    </div></section>
    <section className="wrap approach">
      <div><span className="eyebrow">My approach</span><h2>Strategy, expertise, and purposeful execution.</h2><BookingLink/></div>
      <ul>{founderApproach.map(item=><li key={item.title}><span className="service-icon"><Icon name={item.icon}/></span><h3>{item.title}</h3><p>{item.description}</p></li>)}</ul>
    </section>
    <section className="section wrap biography"><h2>Leading with purpose.</h2><div>{founder.bio.slice(2).map(p=><p key={p}>{p}</p>)}</div></section>
  </>;
}
function Privacy() {
  return <section className="section wrap legal">
    <h1>Privacy</h1>
    <h2>Consultation information</h2>
    <p>In demo mode, answers and contact details stay in the current page’s memory. Leaving or reloading the page clears them. The demo sends no emails or appointments.</p>
    <p>When live booking is enabled, we send your name, email, and selected time to Calendly to arrange the appointment and send scheduling messages. The booking summary may also include your consultation answers and details you chose to share. When enabled, Resend delivers the host summary to TTP Consulting.</p>
    <h2>Analytics</h2><p>This website does not use third-party analytics or tracking cookies.</p>
  </section>;
}
function NotFound() {
  return <section className="section wrap legal"><h1>Page not found</h1><p>The page you requested is unavailable.</p><a className="text-link" href={pagePath('/')}>Return home <Icon name="arrow"/></a></section>;
}
const routes = {'/':Home, '/services':Services, '/about':About, '/book-a-consultation':Consultation, '/privacy':Privacy};

function BookingIntro() {
  return <section className="booking-page"><div className="wrap booking-intro">
    <h1>Book a Consultation</h1><p>A guided experience to help you find the right support.</p>
    <noscript><p>Enable JavaScript to use the consultation questionnaire and scheduling calendar.</p></noscript>
  </div></section>;
}

export function App({route,staticBooking=false}:{route:string;staticBooking?:boolean}) {
  const Page = routes[route as keyof typeof routes] ?? NotFound;
  return <><Header route={route}/><main id="main" tabIndex={-1}>
    {staticBooking&&route==='/book-a-consultation' ? <BookingIntro/> :
      <Suspense fallback={<BookingIntro/>}><Page/></Suspense>}
  </main><Footer route={route}/></>;
}
