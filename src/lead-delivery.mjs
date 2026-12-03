import nodemailer from 'nodemailer';

const SOURCE_BY_UTM = {
  PPC: '62',
  Social: '65',
  GMB: '64',
  CPC: '80',
  'Facebook+Lead': '88',
  'Facebook+Awareness': '89',
  GMC: '91',
  UE_PPC: '96',
  bing: '99'
};

export async function loadDotEnv(file, readFile) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return;
    throw e;
  }
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (process.env[key] !== undefined) continue;
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    process.env[key] = value;
  }
}

export function deliveryEnabled() {
  return Boolean(process.env.CRM_ENDPOINT && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function buildCrmFields(lead) {
  const attr = lead.attribution || {};
  const utm = attr.utm_source || '';
  return {
    name: lead.name || '',
    email: lead.email || '',
    mobile: lead.phone || '',
    source: SOURCE_BY_UTM[utm] || process.env.CRM_SOURCE || '63',
    stage_id: process.env.CRM_STAGE_ID || '42',
    sales_rep: process.env.CRM_SALES_REP || '5',
    year: lead.year || '',
    yearTransmission: lead.year || '',
    make: lead.make || '',
    model: lead.model || '',
    partnew: lead.part || '',
    size_engine: lead.variant || '',
    utm_source: utm,
    utm_medium: attr.utm_medium || '',
    utm_campaign: attr.utm_campaign || '',
    gclid: attr.gclid || '',
    is_live: '1',
    web_name: process.env.CRM_WEB_NAME || 'usedengines.us',
    ip_address: lead.ip || '',
    userTimezone: '',
    contactTime: '',
    transmissionVariant: lead.variant || '',
    policy: '1',
    leadStatus: 'Open'
  };
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
}

async function postCrm(lead) {
  const res = await fetch(process.env.CRM_ENDPOINT, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams(buildCrmFields(lead)),
    signal: AbortSignal.timeout(20000)
  });
  const text = await res.text();
  let decoded = null;
  try { decoded = JSON.parse(text); } catch { decoded = null; }
  const saved = Boolean(decoded && (decoded.statusCode === 'TXN' || decoded.status == 1));
  if (!res.ok || !saved) {
    const reason = decoded && typeof decoded.status === 'string' ? decoded.status : 'CRM returned ' + res.status;
    throw Error(reason);
  }
  return String(decoded.data?.id || decoded.id || '');
}

async function sendAdminEmail(lead) {
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    requireTLS: true,
    auth: {user: process.env.SMTP_USER, pass: process.env.SMTP_PASS}
  });
  const rows = [
    ['Name', lead.name],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Part', lead.part],
    ['Year', lead.year],
    ['Make', lead.make],
    ['Model', lead.model],
    ['Variant', lead.variant || ''],
    ['Website', process.env.CRM_WEB_NAME || 'usedengines.us'],
    ['IP address', lead.ip || ''],
    ['UTM source', lead.attribution?.utm_source || ''],
    ['UTM medium', lead.attribution?.utm_medium || ''],
    ['UTM campaign', lead.attribution?.utm_campaign || ''],
    ['GCLID', lead.attribution?.gclid || ''],
    ['CRM lead', lead.crmId || '']
  ];
  const to = process.env.EMAIL_TO || 'info@usedengines.us';
  await transport.sendMail({
    from: `"Used Engines Inc." <${process.env.SMTP_USER}>`,
    to,
    replyTo: lead.email,
    subject: 'New Enquiry Received LEA' + (lead.crmId || ''),
    html: '<h2>New Enquiry detail is below</h2>' + rows.map(([label, value]) => `<p><strong>${esc(label)}:</strong> ${esc(value)}</p>`).join('')
  });
}

export async function deliverLead(lead) {
  if (!lead.delivery) lead.delivery = {crm: 'pending', email: 'pending'};
  if (lead.delivery.crm !== 'sent') {
    lead.crmId = await postCrm(lead);
    lead.delivery.crm = 'sent';
  }
  if (lead.delivery.email !== 'sent') {
    await sendAdminEmail(lead);
    lead.delivery.email = 'sent';
  }
  lead.mode = 'live';
  lead.nextAttempt = 0;
}
