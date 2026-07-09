const REQUIRED_ENV = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return response(204, "");
  if (event.httpMethod !== "POST") return response(405, { error: "method_not_allowed" });

  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    return response(500, { error: "missing_env", missing });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return response(400, { error: "invalid_json" });
  }

  const row = normalizeEvent(payload, event.headers || {});
  if (!row.event_id || !row.visitor_id || !row.session_id || !row.event_name) {
    return response(400, { error: "missing_required_fields" });
  }

  const supabaseUrl = process.env.SUPABASE_URL.replace(/\/$/, "");
  const insertUrl = `${supabaseUrl}/rest/v1/quiz_events?on_conflict=event_id`;

  const result = await fetch(insertUrl, {
    method: "POST",
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify(row),
  });

  if (!result.ok) {
    const details = await result.text();
    return response(502, { error: "supabase_insert_failed", details });
  }

  return response(200, { ok: true });
};

function normalizeEvent(payload, headers) {
  const attribution = payload.attribution || {};
  const device = payload.device || {};
  const page = payload.page || {};
  const eventData = payload.event_data || {};

  return {
    event_id: stringOrNull(payload.event_id),
    visitor_id: stringOrNull(payload.visitor_id),
    session_id: stringOrNull(payload.session_id),
    event_name: stringOrNull(payload.event_name),
    step_index: numberOrNull(payload.step_index),
    step_type: stringOrNull(payload.step_type),
    step_title: stringOrNull(payload.step_title),
    answer_index: numberOrNull(payload.answer_index),
    answer_text: stringOrNull(payload.answer_text),
    page_url: stringOrNull(page.url),
    page_path: stringOrNull(page.path),
    referrer: stringOrNull(page.referrer),
    utm_source: stringOrNull(attribution.utm_source),
    utm_medium: stringOrNull(attribution.utm_medium),
    utm_campaign: stringOrNull(attribution.utm_campaign),
    utm_content: stringOrNull(attribution.utm_content),
    utm_term: stringOrNull(attribution.utm_term),
    utm_id: stringOrNull(attribution.utm_id),
    click_id: stringOrNull(attribution.click_id),
    first_url: stringOrNull(attribution.first_url),
    landing_path: stringOrNull(attribution.landing_path),
    device_type: stringOrNull(device.type),
    viewport_width: numberOrNull(device.viewport_width),
    viewport_height: numberOrNull(device.viewport_height),
    user_agent: stringOrNull(headers["user-agent"] || headers["User-Agent"]),
    event_data: eventData && typeof eventData === "object" ? eventData : {},
  };
}

function stringOrNull(value) {
  if (value === undefined || value === null) return null;
  const normalized = String(value).trim();
  return normalized.length > 0 ? normalized.slice(0, 1000) : null;
}

function numberOrNull(value) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Content-Type": "application/json",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  };
}
