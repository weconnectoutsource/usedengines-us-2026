import {SITE} from './data.mjs';

const PUBLIC_HOSTS=new Set(['usedengines.us','www.usedengines.us']);

export function siteBase(host=''){
  const name=String(host||'').split(',')[0].trim().split(':')[0].toLowerCase();
  if(PUBLIC_HOSTS.has(name)) return SITE.url.replace(/\/$/,'');
  return String(process.env.SITE_URL||SITE.url).replace(/\/$/,'');
}
