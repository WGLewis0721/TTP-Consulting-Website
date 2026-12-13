// Developer-owned mappings. Edit the JSON files, not this module.
import home from './home.json' with { type: "json" };
import about from './about.json' with { type: "json" };
import serviceCopy from './services.json' with { type: "json" };
import business from './business.json' with { type: "json" };
import images from './images.json' with { type: "json" };

export {home,business};
export const bookUrl = '/book-a-consultation';
export const site = {name: "TTP Consulting", legalName:"Trust The Process Consulting LLC", footerTagline:"Trust The Process", tagline:home.tagline, headline:home.headline, problem:home.problem, images, process:home.process.map(({title,description})=>[title,description])};
const serviceDefinitions = [
  {
    "id": "projects",
    "icon": "roadmap",
    "name": "Project & Program Management",
    "package": "Project Delivery Partnership",
    "needs": [
      "Define a roadmap and milestones",
      "Align stakeholders and workstreams",
      "Get a project back on track"
    ]
  },
  {
    "id": "strategy",
    "icon": "compass",
    "name": "Strategic Consulting",
    "package": "Strategic Alignment",
    "needs": [
      "Clarify priorities and direction",
      "Turn a strategy into an action plan",
      "Support organizational change"
    ]
  },
  {
    "id": "government",
    "icon": "document",
    "name": "Government Contracting & Proposals",
    "package": "Proposal & Contract Support",
    "needs": [
      "Research relevant RFPs",
      "Develop or coordinate a proposal",
      "Organize compliance requirements"
    ]
  },
  {
    "id": "events",
    "icon": "calendar",
    "name": "Event & Special Project Management",
    "package": "Event & Initiative Delivery",
    "needs": [
      "Create an event plan and timeline",
      "Coordinate vendors and stakeholders",
      "Support delivery of a special initiative"
    ]
  },
  {
    "id": "operations",
    "icon": "workflow",
    "name": "Operations Management",
    "package": "Operations Improvement",
    "needs": [
      "Map and improve an existing process",
      "Organize administrative systems",
      "Make day-to-day workflows clearer"
    ]
  },
  {
    "id": "technical",
    "icon": "nodes",
    "name": "Technical Project Coordination",
    "package": "Technical Coordination",
    "needs": [
      "Coordinate technical teams and dependencies",
      "Organize technical documentation",
      "Support a complex technical initiative"
    ]
  }
] as const;
export const services = serviceDefinitions.map(service=>({...service,scope:serviceCopy.descriptions[service.id]}));
export const unsure = { id:'unsure', icon:'compass', name:'Not sure yet', package:'Discovery & Alignment', needs:['Clarify the problem and priorities','Find the right kind of support','Identify a practical next step'] } as const;
export const goals = [...services, unsure];
export const founder = {name:"Brittany Lee",title:about.title,quote:about.quote,values:["Empowered","Technical","Resilient","Refined"],bio:about.bio};
export const founderStrengths = ["target","layers","people","compass","gear"].map((icon,index)=>({icon,...about.strengths[index]}));
export const founderApproach = ["target","chart","layers"].map((icon,index)=>({icon,...about.approach[index]}));
