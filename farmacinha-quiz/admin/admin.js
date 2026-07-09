const PASSWORD_KEY = "farmacinha_admin_password";

const loginPanel = document.querySelector("#login-panel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#login-form");
const passwordInput = document.querySelector("#admin-password");
const loginStatus = document.querySelector("#login-status");
const rangeSelect = document.querySelector("#range-select");
const refreshButton = document.querySelector("#refresh-button");
const logoutButton = document.querySelector("#logout-button");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = passwordInput.value.trim();
  if (!password) return;
  sessionStorage.setItem(PASSWORD_KEY, password);
  await loadDashboard();
});

refreshButton.addEventListener("click", () => loadDashboard());
rangeSelect.addEventListener("change", () => loadDashboard());
logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem(PASSWORD_KEY);
  dashboard.classList.add("is-hidden");
  loginPanel.classList.remove("is-hidden");
  passwordInput.value = "";
  passwordInput.focus();
});

const savedPassword = sessionStorage.getItem(PASSWORD_KEY);
if (savedPassword) {
  passwordInput.value = savedPassword;
  loadDashboard();
}

async function loadDashboard() {
  const password = sessionStorage.getItem(PASSWORD_KEY) || passwordInput.value.trim();
  const days = rangeSelect.value;
  loginStatus.textContent = "Carregando...";

  try {
    const response = await fetch(`/api/metrics?days=${encodeURIComponent(days)}`, {
      headers: {
        "X-Admin-Password": password,
      },
    });

    if (response.status === 401) {
      sessionStorage.removeItem(PASSWORD_KEY);
      loginStatus.textContent = "Senha inválida.";
      return;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || "Falha ao carregar métricas.");
    }

    const data = await response.json();
    sessionStorage.setItem(PASSWORD_KEY, password);
    loginPanel.classList.add("is-hidden");
    dashboard.classList.remove("is-hidden");
    loginStatus.textContent = "";
    renderDashboard(data);
  } catch (error) {
    loginStatus.textContent = error.message;
  }
}

function renderDashboard(data) {
  document.querySelector("#updated-at").textContent = `Atualizado em ${formatDateTime(data.generated_at)} | Período: ${data.range_days} dias`;
  renderMetricCards(data.totals);
  renderFunnel(data.funnel);
  renderAnswers(data.answers);
  renderUtms(data.utms);
  renderRecent(data.recent);
}

function renderMetricCards(totals) {
  const cards = [
    ["Sessões", totals.sessions],
    ["Visitantes", totals.visitors],
    ["Ofertas vistas", totals.offer_views],
    ["Cliques CTA", totals.cta_clicks],
    ["Start → Oferta", `${totals.start_to_offer_rate}%`],
    ["Oferta → Clique", `${totals.offer_to_cta_rate}%`],
    ["Eventos", totals.events],
    ["Starts", totals.quiz_starts],
  ];

  document.querySelector("#metric-grid").innerHTML = cards
    .map(([label, value]) => `
      <article class="metric-card">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
      </article>
    `)
    .join("");
}

function renderFunnel(funnel) {
  const max = Math.max(...funnel.map((item) => item.sessions), 1);
  document.querySelector("#funnel-list").innerHTML = funnel
    .map((item) => {
      const width = Math.max(4, Math.round((item.sessions / max) * 100));
      return `
        <article class="funnel-item">
          <div class="funnel-row">
            <strong>${item.step_index}. ${escapeHtml(item.title)}</strong>
            <span>${item.sessions} sessões</span>
          </div>
          <div class="bar"><span style="--width: ${width}%"></span></div>
        </article>
      `;
    })
    .join("");
}

function renderAnswers(groups) {
  document.querySelector("#answers-list").innerHTML = groups
    .map((group) => `
      <article class="answer-card">
        <h3>${group.step_index}. ${escapeHtml(group.title)}</h3>
        ${group.options
          .map((option) => `
            <div class="answer-option">
              <span>${escapeHtml(option.answer)}</span>
              <strong>${option.count}</strong>
            </div>
          `)
          .join("")}
      </article>
    `)
    .join("");
}

function renderUtms(utms) {
  document.querySelector("#utm-table").innerHTML = utms
    .map((utm) => `
      <tr>
        <td>${escapeHtml(utm.source)}</td>
        <td>${escapeHtml(utm.campaign)}</td>
        <td>${utm.sessions}</td>
        <td>${utm.offer_views}</td>
        <td>${utm.cta_clicks}</td>
        <td>${utm.offer_to_cta_rate}%</td>
      </tr>
    `)
    .join("");
}

function renderRecent(events) {
  document.querySelector("#recent-list").innerHTML = events
    .map((event) => `
      <article class="recent-item">
        <time>${formatDateTime(event.created_at)}</time>
        <div>
          <strong>${escapeHtml(event.event_name)}</strong>
          <div>${escapeHtml(event.step_title || "")}${event.answer_text ? ` | ${escapeHtml(event.answer_text)}` : ""}</div>
          <small>${escapeHtml(event.utm_source || "(sem utm)")}${event.utm_campaign ? ` / ${escapeHtml(event.utm_campaign)}` : ""}</small>
        </div>
      </article>
    `)
    .join("");
}

function formatDateTime(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
