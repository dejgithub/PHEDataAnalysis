/**
 * koboService.js - KoboToolbox integration (future-ready).
 *
 * The Interface sheet of the workbook links two Kobo forms:
 *   Afaan Oromo: https://ee.kobotoolbox.org/x/02lhOePh
 *   English    : https://ee.kobotoolbox.org/x/cGSkgn6v
 *
 * When enabled, submissions can be pulled through the Kobo API v2 and fed into
 * the same normalizeRow() pipeline used for Excel uploads, so the calculation
 * engine needs no changes.
 */

const env = require('../config/env');

async function fetchSubmissions({ formId, token, since }) {
  if (!env.koboBaseUrl || !token || !formId) {
    const e = new Error('KoboToolbox integration is not configured (KOBO_BASE_URL / KOBO_API_TOKEN)');
    e.status = 501;
    throw e;
  }
  const url = `${env.koboBaseUrl}/v2/assets/${formId}/data/?format=json${since ? `&query={"_submission_time":{"$gte":"${since}"}}` : ''}`;
  const res = await fetch(url, { headers: { Authorization: `Token ${token}` } });
  if (!res.ok) {
    const e = new Error(`KoboToolbox API error ${res.status}`);
    e.status = 502;
    throw e;
  }
  return res.json();
}

module.exports = { fetchSubmissions };
