import { pagePath, sitePath } from './paths';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { bookUrl, site, services, business } from './content/site';

const shapes: Record<string, ReactNode> = {
  layers: <path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>,
  chart: <path d="M4 20v-6h3v6zm6 0V10h3v10zm6 0V4h3v16z"/>,
  institution: <path d="m3 8 9-5 9 5zM3 21h18M5 18h14M7 9v9m5-9v9m5-9v9"/>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2zm13-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5v1h-3"/></>,
  target: <><path d="M20 11a8 8 0 1 1-7-7m4 9a5 5 0 1 1-6-5m1 4 8-8m-3 2V3m1 3h3"/><circle cx="12" cy="12" r="1"/></>,
  gear: <><path d="M10 3h4l.6 2.4 1.4.6 2.1-1.2 2.8 2.8-1.2 2.1.6 1.4 2.4.6v3.6l-2.4.6-.6 1.4 1.2 2.1-2.8 2.8-2.1-1.2-1.4.6-.6 2.4h-4l-.6-2.4-1.4-.6-2.1 1.2-2.8-2.8 1.2-2.1-.6-1.4-2.4-.6v-3.6l2.4-.6.6-1.4-1.2-2.1 2.8-2.8L8 6l1.4-.6z" transform="translate(2 1) scale(.8)"/><circle cx="12" cy="11.8" r="3" /></>,
  roadmap: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></>,
  document: <><path d="M6 3h8l4 4v14H6zM14 3v5h4m-9 6 2 2 4-4"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m3 0h2m3 0h1"/></>,
  workflow: <><rect x="3" y="3" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M9 5.5h8a2 2 0 0 1 2 2V12M15 18.5H7a2 2 0 0 1-2-2V12m11-3 3 3 3-3M2 15l3-3 3 3"/></>,
  nodes: <><circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m11 7-5 9m7-9 5 9M7 18h10"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  check: <path d="m5 12 5 5 9-10"/>,
};
export function Icon({ name }: {name:string}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
export function BookingLink() {
  return <a href={pagePath(bookUrl)} className="button primary">Book a Consultation <Icon name="arrow" /></a>;
}
const navItems = [['/', 'Home'], ['/services', 'Services'], ['/about', 'About']];
function Logo() {
  return <a className="logo" href={pagePath('/')}><img src={sitePath('/brand/monogram.svg')} alt="" width="47" height="44"/><span><strong>TTP Consulting</strong></span></a>;
}
export function Header({route}:{route:string}) {
  const [open,setOpen]=useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        document.getElementById('menu-button')?.focus();
      }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  return <><a className="skip" href="#main">Skip to content</a><header className={route==='/'||route==='/services'?'header header-curve':'header'}><div className="wrap header-inner">
    <Logo/>
    <button type="button" className="menu-button" id="menu-button" aria-controls="main-menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close':'Menu'} <span aria-hidden="true">{open?'×':'☰'}</span></button>
    <nav aria-label="Main navigation" id="main-menu" className={open?'nav open':'nav'}>{navItems.map(([href,label])=><a key={href} href={pagePath(href)} aria-current={route===href?'page':undefined}>{label}</a>)}
      <a href={pagePath(bookUrl)} className="button primary nav-book" aria-current={route===bookUrl?'page':undefined}>Book a Consultation <Icon name="arrow"/></a>
    </nav>
  </div></header></>;
}
export function Footer({route}:{route:string}) {
  return <footer className={route==='/'?'footer footer-feature':'footer'}><div className="wrap footer-inner"><Logo/><p>{site.footerTagline}</p>{(business.email || business.phone || business.contactNote) && <div className="footer-contact">{business.email && <a href={"mailto:"+business.email}>{business.email}</a>}{business.phone && <a href={"tel:"+business.phone.replace(/[^+0-9]/g,"")}>{business.phone}</a>}{business.contactNote && <p>{business.contactNote}</p>}</div>}<nav aria-label="Footer navigation">
    {route!=='/services'&&navItems.map(([href,label])=><a key={href} href={pagePath(href)}>{label}</a>)}<a href={pagePath('/privacy')}>Privacy</a>
  </nav></div></footer>;
}
const serviceMarks = ['layers', 'chart', 'institution', 'calendar', 'people', 'gear'];

export function ServiceRail() {
  return <section className="service-rail" aria-label="Consulting services"><ul className="wrap">
    {services.map((service,index)=><li key={service.id}><a href={pagePath('/services#'+service.id)}>
      <Icon name={serviceMarks[index]}/><span>{service.name}</span>
    </a></li>)}
  </ul></section>;
}
export function ServicesGrid() {
  const [selected, setSelected] = useState('');
  useEffect(() => {
    function followFragment() {
      const target = services.find(service => location.hash === '#' + service.id);
      setSelected(target?.id ?? '');
      if (target) {
        const card = document.getElementById(target.id);
        card?.focus({ preventScroll: true });
        card?.scrollIntoView({ block: 'nearest' });
      }
    }
    followFragment();
    window.addEventListener('hashchange', followFragment);
    return () => window.removeEventListener('hashchange', followFragment);
  }, []);
  return <div className="service-grid">{services.map((service,index)=><article key={service.id} id={service.id} tabIndex={-1} className={'service-card'+(selected===service.id?' service-selected':'')}>
    <span className="service-icon"><Icon name={serviceMarks[index]}/></span><div><h3>{service.name}</h3><p>{service.scope}</p></div>
  </article>)}</div>;
}
export function Pathway() {
  return <div className="pathway">
    <svg aria-hidden="true" viewBox="0 0 510 112" preserveAspectRatio="none" className="pathway-art">
      <path className="path-track" d="M0 42H53C111 42 136 18 225 18S344 51 411 51H442Q491 51 491 103"/>
      <path className="path-draw" pathLength="1" d="M0 42H53C111 42 136 18 225 18S344 51 411 51H442Q491 51 491 103"/>
      <path className="path-tip" d="m484 96 7 8 7-8"/>
      <circle cx="53" cy="42" r="4"/><circle cx="225" cy="18" r="4"/><circle cx="411" cy="51" r="4"/>
    </svg>
    <ol aria-label="The TTP process"><li>Vision</li><li>Strategy</li><li>Execution</li></ol>
  </div>;
}
export function Workspace({priority=false, image=site.images.hero}:{priority?:boolean;image?:typeof site.images.hero}) {
  return <img className="workspace-photo" src={sitePath(image.src)} alt={image.alt} width={image.width} height={image.height} fetchPriority={priority?'high':'auto'} />;
}
export function CurvedWorkspace({image=site.images.hero}:{image?:typeof site.images.hero}) {
  return <div className="concept-media">
    <svg className="hero-clip-defs" aria-hidden="true" width="0" height="0">
      <defs>
        <clipPath id="hero-photo-edge" clipPathUnits="objectBoundingBox">
          <path d="M.57 0H1V1H.02C.14 .56 .35 .21 .57 0Z"/>
        </clipPath>
        <clipPath id="hero-photo-crop" clipPathUnits="objectBoundingBox">
          <path d="M.584 0H1V1H.028C.148 .56 .36 .21 .584 0Z"/>
        </clipPath>
      </defs>
    </svg>
    <Workspace priority image={image}/>
  </div>;
}
export function Portrait({loading='eager'}:{loading?:'eager'|'lazy'}) {
  return <div className="founder-photo"><img {...site.images.headshot} src={sitePath(site.images.headshot.src)} loading={loading}/></div>;
}
export function Closing({title='Let’s talk about what’s next.'}:{title?:string}) {
  return <section className="closing"><div className="wrap closing-inner"><h2>{title}</h2><BookingLink/></div></section>;
}
