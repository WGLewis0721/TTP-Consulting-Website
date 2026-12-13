import { renderToString } from 'react-dom/server';
import { App } from './app';
import { founder, services, site } from './content/site';

export const renderPage = (route: string) => renderToString(<App route={route} staticBooking/>);
export const searchContent = {
  organization: site.name,
  legalName: site.legalName,
  shareImage: site.images.hero,
  founder: { name: founder.name, jobTitle: founder.title },
  services: services.map(({id, name, scope}) => ({ id, name, description: scope })),
};
