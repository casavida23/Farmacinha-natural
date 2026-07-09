const REQUIRED_ENV = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "ADMIN_PASSWORD"];

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return response(204, "");
  if (event.httpMethod !== "GET") return response(405, { error: "method_not_allowed" });

  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) return response(500, { error: "missing_env", missing });

  const password = event.headers["x-admin-password"] || event.headers["X-Admin-Password"];
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return response(401, { error: "unauthorized" });
  }

  try {
    const days = clamp(Number(event.queryStringParameters?.days || 30), 1, 180);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const rows = await fetchEvents(since);
    const metrics = buildMetrics(rows, days);
    return response(200, metrics);
  } catch (error) {
    return response(502, { error: "metrics_read_failed", details: error.message });
  }
};

async function fetchEvents(since) {
  const supabaseUrl = process.env.SUPABASE_URL.replace(/\/$/, "");
  const columns = [
    "created_at",
    "event_id",
    "visitor_id",
    "session_id",
    "event_name",
    "step_index",
    "step_type",
    "step_title",
    "answer_index",
    "answer_text",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "device_type",
  ].join(",");
  const url = `${supabaseUrl}/rest/v1/quiz_events?select=${columns}&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&limit=10000`;

  const result = await fetch(url, {
    headers: {
      apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });

  if (!result.ok) {
    const details = await result.text();
    throw new Error(`Supabase read failed: ${details}`);
  }

  return result.json();
}

function buildMetrics(rows, days) {
  const sessions = new Set(rows.map((row) => row.session_id).filter(Boolean));
  const visitors = new Set(rows.map((row) => row.visitor_id).filter(Boolean));
  const eventCounts = countBy(rows, (row) => row.event_name || "unknown");
  const ctaSessions = uniqueSessions(rows.filter((row) => row.event_name === "cta_click"));
  const offerSessions = uniqueSessions(rows.filter((row) => row.event_name === "offer_view"));
  const startSessions = uniqueSessions(rows.filter((row) => row.event_name === "quiz_start"));

  return {
    generated_at: new Date().toISOString(),
    range_days: days,
    totals: {
      events: rows.length,
      visitors: visitors.size,
      sessions: sessions.size,
      quiz_starts: startSessions.size,
      offer_views: offerSessions.size,
      cta_clicks: ctaSessions.size,
      offer_to_cta_rate: rate(ctaSessions.size, offerSessions.size),
      start_to_offer_rate: rate(offerSessions.size, startSessions.size),
    },
    events: Object.entries(eventCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
    funnel: buildFunnel(rows),
    answers: buildAnswers(rows),
    utms: buildUtmBreakdown(rows),
    recent: rows.slice(0, 80),
  };
}

function buildFunnel(rows) {
  const stepViews = rows.filter((row) => row.event_name === "step_view");
  const grouped = groupBy(stepViews, (row) => `${pad(row.step_index)}|${row.step_title || row.step_type || "Sem titulo"}`);
  return Object.entries(grouped)
    .map(([key, events]) => {
      const [index, title] = key.split("|");
      return {
        step_index: Number(index),
        title,
        views: events.length,
        sessions: uniqueSessions(events).size,
      };
    })
    .sort((a, b) => a.step_index - b.step_index);
}

function buildAnswers(rows) {
  const answers = rows.filter((row) => row.event_name === "answer_click");
  const grouped = groupBy(answers, (row) => `${pad(row.step_index)}|${row.step_title || "Pergunta"}`);
  return Object.entries(grouped)
    .map(([key, events]) => {
      const [index, title] = key.split("|");
      const options = Object.entries(countBy(events, (row) => row.answer_text || "Sem resposta"))
        .map(([answer, count]) => ({ answer, count }))
        .sort((a, b) => b.count - a.count);
      return {
        step_index: Number(index),
        title,
        total: events.length,
        options,
      };
    })
    .sort((a, b) => a.step_index - b.step_index);
}

function buildUtmBreakdown(rows) {
  const sessionsByUtm = new Map();
  rows.forEach((row) => {
    const key = [
      row.utm_source || "(sem utm)",
      row.utm_campaign || "(sem campanha)",
      row.utm_medium || "",
      row.utm_content || "",
    ].join("|");
    if (!sessionsByUtm.has(key)) {
      sessionsByUtm.set(key, { rows: [], sessions: new Set(), offers: new Set(), ctas: new Set() });
    }
    const bucket = sessionsByUtm.get(key);
    bucket.rows.push(row);
    if (row.session_id) bucket.sessions.add(row.session_id);
    if (row.event_name === "offer_view" && row.session_id) bucket.offers.add(row.session_id);
    if (row.event_name === "cta_click" && row.session_id) bucket.ctas.add(row.session_id);
  });

  return Array.from(sessionsByUtm.entries())
    .map(([key, bucket]) => {
      const [source, campaign, medium, content] = key.split("|");
      return {
        source,
        campaign,
        medium,
        content,
        sessions: bucket.sessions.size,
        offer_views: bucket.offers.size,
        cta_clicks: bucket.ctas.size,
        offer_to_cta_rate: rate(bucket.ctas.size, bucket.offers.size),
      };
    })
    .sort((a, b) => b.sessions - a.sessions)
    .slice(0, 50);
}

function countBy(items, getKey) {
  return items.reduce((acc, item) => {
    const key = getKey(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function groupBy(items, getKey) {
  return items.reduce((acc, item) => {
    const key = getKey(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

function uniqueSessions(rows) {
  return new Set(rows.map((row) => row.session_id).filter(Boolean));
}

function rate(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 1000) / 10;
}

function pad(value) {
  return String(value ?? 999).padStart(3, "0");
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, X-Admin-Password",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Content-Type": "application/json",
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  };
}
