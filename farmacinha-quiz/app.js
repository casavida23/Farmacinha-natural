const ASSET = "./assets/";

const steps = [
  {
    type: "intro",
    progress: 7,
  },
  {
    type: "image-grid",
    progress: 14,
    title: "Quantos filhos você tem?",
    options: [
      { label: "01", image: "kids-one.png" },
      { label: "02", image: "kids-two.png" },
      { label: "03", image: "kids-three.png" },
      { label: "04 ou mais", image: "kids-four.png" },
    ],
  },
  {
    type: "image-grid",
    progress: 21,
    title: "Qual é a idade do seu filho mais novo?",
    options: [
      { label: "Até 2 anos", image: "age-baby.png" },
      { label: "3 a 7 anos", image: "age-young.png" },
      { label: "8 a 12 anos", image: "age-kid.png" },
      { label: "13 anos ou mais", image: "age-teen.png" },
    ],
  },
  {
    type: "choice",
    progress: 29,
    title: "Seu filho fica doente com frequência?",
    options: [
      { label: "No mínimo 1 vez por mês", icon: "😭" },
      { label: "Quase todo mês", icon: "😩" },
      { label: "Gostaria que ficasse menos doente", icon: "😔" },
      { label: "Não, mas quero aprender mais sobre remédios caseiros", icon: "😁" },
    ],
  },
  {
    type: "choice",
    progress: 34,
    title: "Qual problema mais se repete com seu filho?",
    options: [
      { label: "Tosse que vai e volta", icon: "🤧" },
      { label: "Gripe ou resfriado frequente", icon: "🤒" },
      { label: "Garganta inflamada ou dor de ouvido", icon: "😣" },
      { label: "Rinite, sinusite ou nariz escorrendo", icon: "😪" },
      { label: "Bronquite, asma ou chiado no peito", icon: "😮‍💨" },
      { label: "Febre, intestino, pele ou outros sintomas", icon: "🌡️" },
    ],
  },
  {
    type: "choice",
    progress: 39,
    title: "Quando aparece o primeiro sinal, o que você costuma fazer?",
    options: [
      { label: "Espero para ver se passa" },
      { label: "Vou direto na farmácia" },
      { label: "Procuro no Google e fico mais confusa" },
      { label: "Mando mensagem para o pediatra" },
      { label: "Tento alguma receita caseira" },
      { label: "Fico sem saber o que fazer primeiro" },
    ],
  },
  {
    type: "choice",
    progress: 44,
    title: "Quando adoece, ele demora para melhorar?",
    options: [
      { label: "Sim, demora bastante" },
      { label: "Demora um pouco, quero que seja mais rápido" },
    ],
  },
  {
    type: "choice",
    progress: 49,
    title: "Qual o seu gasto médio com remédios de farmácia por mês?",
    options: [
      { label: "Menos de R$50", icon: "$" },
      { label: "De R$50 a R$150", icon: "💸" },
      { label: "Mais de R$150", icon: "💰" },
    ],
  },
  {
    type: "choice",
    progress: 54,
    title: "Seu filho costuma ter crises de garganta, ouvido ou tosse?",
    options: [
      { label: "Estamos na luta agora 😪" },
      { label: "É bem frequente, e sempre termina em antibiótico ou corticóide" },
    ],
  },
  {
    type: "choice",
    progress: 59,
    title: "Como você se sente quando seu filho fica doente?",
    options: [
      { label: "Me sinto impotente, sem saber o que fazer" },
      { label: "Fico com medo de piorar e precisar correr pro hospital" },
      { label: "É desesperador ver ele sofrer e não conseguir aliviar" },
      { label: "Me dá culpa, acho que fiz algo errado" },
      { label: "Me sinto exausta de repetir o mesmo ciclo de remédios" },
      { label: "Me sinto sozinha, sem apoio e cheia de dúvidas" },
    ],
  },
  {
    type: "choice",
    progress: 65,
    title: "Quando isso acontece, quais são, na sua opinião, as consequências negativas?",
    options: [
      { label: "A imunidade dele fica ainda mais baixa" },
      { label: "Ele perde dias de escola e fica mais atrasado" },
      { label: "A rotina da família vira um caos" },
      { label: "Com tantos remédios ele pode desenvolver uma doença autoimune" },
      { label: "Ele fica abatido, sem energia nem apetite" },
      { label: "Eu acabo ficando sobrecarregada e ansiosa também" },
    ],
  },
  {
    type: "loading",
    progress: 72,
  },
  {
    type: "choice",
    progress: 79,
    title: "Qual o seu maior objetivo para a saúde do seu filho?",
    options: [
      { label: "Quero que ele fique mais resistente às doenças e se recupere rápido" },
      { label: "Quero que ele tome menos remédios" },
      { label: "Quero que ele tenha uma infância saudável e cheia de energia." },
      { label: "Quero cuidar da saúde dele de forma mais natural" },
      { label: "Quero que ele não precise viver em hospitais e emergências" },
    ],
  },
  {
    type: "result",
    progress: 86,
  },
  {
    type: "choice",
    progress: 93,
    title: "Se existisse um app que mostrasse o cuidado natural certo nos primeiros sintomas, você usaria para evitar que tudo virasse mais uma crise?",
    options: [
      { label: "Sim, preciso disso agora" },
      { label: "Quero ver como funciona" },
      { label: "Tenho dúvidas, mas isso me interessa muito" },
    ],
  },
  {
    type: "offer",
  },
];

const app = document.querySelector("#app");
const answers = [];
let currentStep = 0;
let loadingTimer = null;
let isFlushingQueue = false;
const tracking = createTrackingState();

trackQuizStart();
window.addEventListener("online", flushQueuedEvents);

function render() {
  clearTimeout(loadingTimer);
  const step = steps[currentStep];
  document.body.classList.toggle("is-offer", step.type === "offer");
  window.scrollTo({ top: 0, behavior: "auto" });

  if (step.type === "offer") {
    app.innerHTML = renderOffer();
    trackEvent("offer_view", getStepPayload(step));
    bindOffer();
    return;
  }

  app.innerHTML = `
    <section class="quiz-shell">
      ${renderHeader(step.progress)}
      ${renderStep(step)}
    </section>
  `;

  bindStep(step);
  trackStepView(step);
}

function renderHeader(progress) {
  return `
    <header class="quiz-header">
      <img class="brand-logo" src="${ASSET}logo.png" alt="Farmacinha Natural" />
      <div class="top-progress" aria-hidden="true">
        <span class="top-progress__bar" style="--progress: ${progress}%"></span>
      </div>
    </header>
  `;
}

function renderStep(step) {
  if (step.type === "intro") return renderIntro();
  if (step.type === "image-grid") return renderImageGrid(step);
  if (step.type === "choice") return renderChoice(step);
  if (step.type === "loading") return renderLoading();
  if (step.type === "result") return renderResult();
  return "";
}

function renderIntro() {
  return `
    <div class="screen screen--intro">
      <h1 class="headline">
        Quer aumentar a imunidade do seu filho <span class="green">de forma natural</span>?
      </h1>
      <p class="intro-copy">
        Descubra o que as farmácias não querem que você saiba e aumente a imunidade do seu filho
      </p>
      <div class="intro-time">(Leva só 1 minuto)</div>
      <img class="hero-image" src="${ASSET}hero-child.png" alt="Criança sentada em um parque" />
      <button class="primary-button" type="button" data-next>Continuar</button>
      <p class="legal-copy">
        Ao clicar em continuar, você concorda com os
        <strong>Termos de utilização e serviço</strong>,
        <strong>Política de privacidade</strong>,
        <strong>Política de subscrição</strong> e
        <strong>Política de cookies</strong>
      </p>
    </div>
  `;
}

function renderImageGrid(step) {
  return `
    <div class="screen screen--top">
      <h1 class="headline">${step.title}</h1>
      <div class="image-options">
        ${step.options
          .map(
            (option, index) => `
              <button class="image-card" type="button" data-option="${index}">
                <img class="image-card__image" src="${ASSET}${option.image}" alt="" />
                <span class="image-card__footer">
                  <span class="radio" aria-hidden="true"></span>
                  <span class="image-card__label">${option.label}</span>
                </span>
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderChoice(step) {
  return `
    <div class="screen">
      <h1 class="headline">${step.title}</h1>
      <div class="option-list">
        ${step.options
          .map((option, index) => {
            const hasIcon = Boolean(option.icon);
            return `
              <button class="option-card ${hasIcon ? "" : "option-card--plain"}" type="button" data-option="${index}">
                ${hasIcon ? `<span class="option-card__emoji" aria-hidden="true">${option.icon}</span>` : ""}
                <span class="radio" aria-hidden="true"></span>
                <span class="option-card__text">${option.label}</span>
              </button>
            `;
          })
          .join("")}
      </div>
    </div>
  `;
}

function renderLoading() {
  return `
    <div class="screen screen--top">
      <h1 class="headline">
        Depoimentos de mães que usam a Farmacinha Natural
      </h1>
      <p class="review-subtitle">
        Hoje somos mais de 8.000 mães e recebemos depoimentos diariamente de vidas transformadas através do nosso método.
      </p>
      <div class="analysis-row">
        <span>Analisando suas respostas...</span>
        <span id="analysis-percent">58%</span>
      </div>
      <div class="analysis-progress" aria-hidden="true">
        <span id="analysis-bar" class="analysis-progress__bar" style="--analysis: 58%"></span>
      </div>
      <div class="reviews">
        ${renderReview("avatar-clelia.png", "Clelia Kestner", "@cleliakestner_rodrigo", "Meu filho foi curado da asma e tosse com a Farmacinha.")}
        ${renderReview("avatar-karina.png", "Karina Silva", "@karina_silva88", "Um ano de Farmacinha Natural = Um ano sem uso de medicamentos e um ano vendo meu amado Miguel muito mais forte.")}
      </div>
    </div>
  `;
}

function renderReview(avatar, name, handle, text) {
  return `
    <article class="review-card">
      <img class="review-card__avatar" src="${ASSET}${avatar}" alt="" />
      <div>
        <div class="stars" aria-label="5 estrelas">★★★★★</div>
        <div class="review-card__name">${name}</div>
        <div class="review-card__handle">${handle}</div>
        <p class="review-card__text">${text}</p>
      </div>
    </article>
  `;
}

function renderResult() {
  return `
    <div class="screen screen--result">
      <h1 class="headline headline--result">Farmacinha Natural</h1>
      <p class="result-copy">
        Pelo que você respondeu, <span class="orange">o maior problema não é falta de cuidado</span>.
        É falta de clareza no primeiro sinal. Você precisa de um caminho simples para saber o que fazer
        antes que tosse, febre, garganta ou ouvido virem mais uma crise, farmácia ou pronto-socorro.
      </p>
      <div class="result-graph" aria-label="Evolução de vulnerável para à prova de doenças">
        ${renderGraph()}
      </div>
      <button class="primary-button" type="button" data-next>Continuar</button>
    </div>
  `;
}

function renderGraph() {
  return `
    <svg viewBox="0 0 900 520" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="lineGradient" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#e12726" />
          <stop offset="42%" stop-color="#f7b91e" />
          <stop offset="100%" stop-color="#22b657" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#b6b6b6" stroke-dasharray="6 8" stroke-width="2">
        <line x1="64" y1="52" x2="872" y2="52" />
        <line x1="64" y1="156" x2="872" y2="156" />
        <line x1="64" y1="260" x2="872" y2="260" />
        <line x1="64" y1="364" x2="872" y2="364" />
        <line x1="64" y1="468" x2="872" y2="468" />
      </g>
      <g fill="#39445d" font-family="Avenir Next, Arial, sans-serif" font-size="24">
        <text x="0" y="66">100</text>
        <text x="12" y="170">75</text>
        <text x="12" y="274">50</text>
        <text x="12" y="378">25</text>
        <text x="28" y="482">0</text>
      </g>
      <path
        d="M 64 406 C 220 382, 328 344, 466 302 S 715 160, 872 52"
        fill="none"
        stroke="url(#lineGradient)"
        stroke-linecap="round"
        stroke-width="8"
      />
      <g>
        <circle cx="64" cy="406" r="36" fill="#e5e5e5" opacity=".9" />
        <circle cx="64" cy="406" r="17" fill="#d91e27" />
        <rect x="-56" y="310" width="244" height="58" rx="12" fill="#e8262a" />
        <text x="-35" y="348" fill="#fff" font-family="Avenir Next, Arial, sans-serif" font-size="30" font-weight="800">Seu Filho Hoje</text>
      </g>
      <g>
        <circle cx="466" cy="302" r="36" fill="#e5e5e5" opacity=".9" />
        <circle cx="466" cy="302" r="17" fill="#ecb719" />
        <rect x="374" y="207" width="188" height="58" rx="12" fill="#ffc21c" />
        <text x="392" y="245" fill="#000" font-family="Avenir Next, Arial, sans-serif" font-size="30" font-weight="800">Em 14 dias</text>
      </g>
      <g>
        <circle cx="872" cy="52" r="36" fill="#e5e5e5" opacity=".9" />
        <circle cx="872" cy="52" r="17" fill="#22b657" />
        <rect x="778" y="-45" width="188" height="58" rx="12" fill="#21bf55" />
        <text x="797" y="-7" fill="#fff" font-family="Avenir Next, Arial, sans-serif" font-size="30" font-weight="800">Em 28 dias</text>
      </g>
      <g fill="#39445d" font-family="Avenir Next, Arial, sans-serif" font-size="26">
        <text x="64" y="510">Vúlnerável</text>
        <text x="374" y="510">Mais Resistente</text>
        <text x="660" y="510">À Prova de Doenças</text>
      </g>
    </svg>
  `;
}

function renderOffer() {
  return `
    <section class="offer-page" aria-label="Oferta Farmacinha Natural App">
      <div class="offer-wrap">
        <header class="offer-hero">
          <img class="offer-logo" src="${ASSET}logo.png" alt="Farmacinha Natural" />
          <div class="offer-rule"></div>

          <p class="offer-kicker">Você pode começar agora!</p>
        </header>

        <section class="offer-section offer-compare">
          <div class="compare-grid">
            <div class="compare-panel compare-panel--before">
              <h3>Antes</h3>
              ${renderMetric("Imunidade da Criança", "Vulnerável", "10%", "low")}
              ${renderMetric("Autonomia da Mãe", "Baixa", "20%", "low")}
              ${renderMetric("Segurança no cuidado", "Baixa", "14%", "low")}
              ${renderMetric("Qualidade de vida", "Comprometida", "18%", "low")}
            </div>
            <div class="compare-panel compare-panel--after">
              <h3>Depois</h3>
              ${renderMetric("Imunidade da Criança", "À Prova de Doenças", "92%", "high")}
              ${renderMetric("Autonomia da Mãe", "Alta", "88%", "high")}
              ${renderMetric("Segurança no cuidado", "Forte", "96%", "high")}
              ${renderMetric("Qualidade de vida", "Transformada", "100%", "high")}
            </div>
          </div>
        </section>

        <section class="offer-section recipe-promise">
          <p><strong>Receitas naturais para agir cedo, ajudar seu filho a adoecer menos e depender menos de remédios.</strong></p>
        </section>

        <section class="offer-section offer-receive">
          <h2>O que você vai receber?</h2>
          <div class="offer-cards visual-products">
            ${renderFeatureTile("📱", "Aplicativo Farmacinha Natural", [
              "Abra o celular no primeiro sinal, escolha o sintoma e veja qual cuidado natural usar.",
              "Pare de pesquisar no Google ou tentar lembrar receitas quando está nervosa.",
              "Tenha uma Farmacinha Natural no bolso para tosse, febre, garganta, ouvido, gripe, rinite, bronquite, cólica, diarreia, vômito e mais.",
            ], "wide")}
            ${renderFeatureTile("🌿", "30 Receitas Poderosas", [
              "30 cuidados naturais e medicinais organizados por sintomas comuns da infância.",
              "Cada receita mostra o que preparar, como usar e quando aplicar nos primeiros sinais.",
              "Uma resposta natural antes de correr para farmácia, antibiótico ou corticoide.",
            ])}
            ${renderFeatureTile("🍓", "Lanches Funcionais", [
              "Lanches saudáveis, gostosos e funcionais para fortalecer a imunidade na rotina.",
              "Opções práticas para escola, lanche da tarde e dias corridos.",
              "Alternativas a biscoitos, doces e industrializados que não ajudam o corpo da criança.",
            ])}
            ${renderFeatureTile("🛡️", "Guia para NÃO ficar doente", [
              "Um plano simples para deixar seu filho mais resistente no dia a dia.",
              "Pequenos hábitos que ajudam a reduzir gripes, crises, alergias e doenças recorrentes.",
              "A camada de prevenção: cuidar antes de adoecer.",
            ])}
            ${renderFeatureTile("👩‍👧", "Segurança e Confiança", [
              "Entenda quando o cuidado natural ajuda e quando é hora de buscar ajuda.",
              "Mais clareza para agir sem medo, sem improviso e sem tentativa e erro.",
              "Método Primeiro Sinal organizado para mães, com base no Ayurveda.",
            ])}
            ${renderFeatureTile("🍼", "Bebês com menos de 02 anos", [
              "Orientações para adaptar o cuidado natural em uma fase mais sensível.",
              "Mais segurança para mães de bebês e crianças pequenas.",
              "Ajuda para observar melhor os sinais antes de decidir o próximo passo.",
            ])}
            ${renderFeatureTile("🍯", "Uso seguro do mel e do açúcar", [
              "Aprenda quando usar, quando evitar e como substituir ingredientes sensíveis.",
              "Especialmente importante para crianças pequenas e rotinas com restrições.",
              "Mais controle para preparar receitas naturais com segurança.",
            ])}
          </div>
        </section>

        ${renderRecipesBlock()}

        <section class="offer-section app-flow">
          <h2>Como funciona o Aplicativo Farmacinha Natural</h2>
          <div class="action-steps">
            ${renderActionStep("01", "Percebeu o sinal", "Tosse, gripe, garganta, ouvido, febre, rinite ou outro sintoma comum.")}
            ${renderActionStep("02", "Abriu o app", "Você escolhe o sintoma e vê por onde começar.")}
            ${renderActionStep("03", "Usou a receita certa", "Um cuidado natural simples, explicado passo a passo.")}
            ${renderActionStep("04", "Agiu antes da crise", "Mais chance de evitar que o problema evolua.")}
          </div>

          <div class="warning-card">
            <span>Quando a mãe espera demais...</span>
            <p>A tosse piora, a febre sobe, a criança fica abatida e normalmente sobra o caminho que você já conhece: farmácia, antibiótico, corticoide, antialérgico, pediatra e pronto-socorro.</p>
          </div>

          <div class="app-mockup-row">
            ${renderAppMockup()}
            <div class="mockup-copy">
              <h3>A Farmacinha Natural foi criada para isso:</h3>
              <p><strong>te mostrar o que fazer nos primeiros sintomas, antes que o problema cresça.</strong></p>
            </div>
          </div>
        </section>

        <section class="offer-section">
          <h2>Veja o que as mães falam</h2>
          <div class="quote-list">
            ${renderOfferQuote("Kassandra Silva Satolo", "@mae_farmacinha", "Isso é vdd. antes de conhecer a Farmacinha natural meu esposo chegou a pagar na farmácia quase mil reais em menos de um mês e agora com a Farmacinha natural eu gasto menos de cinquenta reais.", `${ASSET}avatar-clelia.png`)}
            ${renderOfferQuote("Thamy Cordeiro", "@thamy.cuidado", "costumo dizer que o Farmacinha me deu liberdade. Aprendi muita coisa, saber usar a receita certa, no momento certo. Tivemos resfriado, ficamos só dia com os sintomas intensos. Liberdade 🥰", `${ASSET}avatar-karina.png`)}
          </div>
        </section>

        ${renderPricingBlock("09", "50", "Aplicativo Farmacinha Natural", "Receitas Naturais + Lanches Funcionais + Guia Prático de Rotina")}

        ${renderRecipesBlock()}

        <section class="offer-section visual-bonus">
          <div class="black-label">Mais bônus valiosos:</div>
          <div class="bonus-grid">
            <article>
              <span>∞</span>
              <strong>Acesso vitalício</strong>
              <p><strong>Pague uma vez, use para sempre!</strong> Sem mensalidade, sem assinatura e sem renovação.</p>
            </article>
            <article>
              <span>↗</span>
              <strong>Atualizações futuras</strong>
              <p>Todas as futuras atualizações também estarão incluídas.</p>
            </article>
            <article>
              <span>7</span>
              <strong>Garantia de 7 dias</strong>
              <p>Reembolso total do valor pago no prazo de até 7 dias após a compra.</p>
            </article>
          </div>
        </section>

        <section class="offer-section offer-center result-banner">
          <h2><span class="green">MAIS SAÚDE</span> e <span class="red">MENOS REMÉDIOS</span> com o Farmacinha Natural App</h2>
          <div class="result-pills">
            <span>menos crises</span>
            <span>menos farmácia</span>
            <span>mais autonomia</span>
          </div>
        </section>

        ${renderPricingBlock(null, null, "Aplicativo Farmacinha Natural", "Receitas Naturais + Lanches Funcionais + Guia Prático de Rotina")}

        <section class="offer-section">
          <h2>Milhares de mães estão muito mais tranquilas:</h2>
          <ul class="dash-list">
            <li>seus filhos ficam menos doentes,</li>
            <li>se recuperam mais rápido quando adoecem,</li>
            <li>e elas sabem o que fazer nos primeiros sintomas,</li>
            <li>sem precisar depender sempre de remédios da farmácia.</li>
          </ul>
        </section>

        <section class="offer-section offer-center">
          <h2>Ganhe <span class="green">AUTONOMIA</span> com a Farmacinha Natural</h2>
          <div class="social-proof-strip">
            <article><b>8.000+</b><span>mães</span></article>
            <article><b>14 dias</b><span>primeiros resultados</span></article>
            <article><b>menos</b><span>remédios e sustos</span></article>
          </div>
        </section>

        <section class="offer-section before-after">
          <div class="life-card life-card--bad">
            <h2>🌧️ A vida antes da Farmacinha Natural</h2>
            ${renderXList([
              "Seu filho vive adoecendo e você não sabe mais o que fazer",
              "A cada novo sintoma, bate o desespero e a corrida para o pronto-socorro",
              "Você espera para ver se passa, mas quando percebe, o problema já piorou",
              "Você já tentou de tudo, mas continua dependente de antibióticos e remédios da farmácia",
              "Gasta tempo e dinheiro com consultas, exames e medicamentos, sem resultados duradouros",
              "Se sente perdida, sem saber como agir diante dos primeiros sintomas",
              "Sofre vendo seu filho debilitado, sem energia e adoecendo sempre nos mesmos períodos",
              "A cada gripe, resfriado ou febre, sua rotina vira de cabeça pra baixo",
              "Fica insegura, sem saber o que pode ou não dar para o seu filho",
              "Se sente frustrada por não conseguir agir antes, só remediar depois",
            ])}
          </div>
          <div class="life-card life-card--good">
            <h2>🌿 A vida depois da Farmacinha Natural</h2>
            ${renderCheckList([
              "Você entende como agir diante dos primeiros sintomas e se sente segura para cuidar",
              "Abre o app, escolhe o sintoma e sabe qual cuidado natural usar",
              "Seu filho adoece menos e, quando adoece, se recupera mais rápido",
              "Os antibióticos deixam de ser regra e passam a ser exceção",
              "Os remédios caseiros viram seus aliados no cuidado diário",
              "Você tem clareza sobre o que funciona de verdade e como usar",
              "O ciclo de adoecer → remediar → adoecer de novo finalmente se quebra",
              "Sua casa vira um ambiente mais leve, com menos sofrimento e mais vitalidade",
              "Seu filho ganha mais saúde, energia e liberdade para brincar e viver a infância",
              "E você ganha mais autonomia, tranquilidade e confiança como mãe",
            ])}
          </div>
        </section>

        <section class="offer-section offer-center">
          <h2>Acesse agora o Farmacinha Natural App</h2>
          ${renderOfferCta()}
        </section>

        <section class="offer-section guarantee-block">
          <div class="guarantee-seal">7 dias</div>
          <h2>Garantia de 7 dias de devolução do dinheiro</h2>
          <p>O nosso método é apoiado por uma garantia de 100% de devolução do dinheiro.</p>
          <p>Estamos tão confiantes de que o Farmacinha Natural App vai te ajudar, que garantimos um reembolso total no prazo de 7 dias após a compra, caso você não goste do conteúdo.</p>
        </section>

        <section class="offer-section offer-center">
          <h2>Não param de chegar depoimentos de mães comemorando os resultados.</h2>
          <p>E agora você também pode ter uma Farmacinha Natural no seu celular.</p>
          <p>Para saber o que fazer nos primeiros sintomas.</p>
          <p>Para fortalecer seu filho no dia a dia.</p>
          <p>E para parar de depender sempre da farmácia quando uma tosse, febre, garganta ou ouvido começa.</p>
          <p><strong>Toque no botão abaixo e garanta seu acesso agora.</strong></p>
          ${renderOfferCta()}
        </section>
      </div>
    </section>
  `;
}

function renderActionStep(number, title, text) {
  return `
    <article class="action-step">
      <b>${number}</b>
      <strong>${title}</strong>
      <p>${text}</p>
    </article>
  `;
}

function renderAppMockup() {
  return `
    <div class="app-mockup" aria-label="Prévia do aplicativo Farmacinha Natural">
      <div class="app-mockup__top">Farmacinha Natural App</div>
      <div class="app-mockup__search">Buscar sintoma</div>
      <div class="app-mockup__chips">
        <span>Tosse</span>
        <span>Gripe</span>
        <span>Febre</span>
        <span>Garganta</span>
      </div>
      <div class="app-mockup__recipe">
        <small>Receita indicada</small>
        <strong>Xarope natural</strong>
        <p>passo a passo simples para agir no início</p>
      </div>
    </div>
  `;
}

function renderMetric(title, label, percent, tone) {
  return `
    <div class="metric metric--${tone}">
      <div>
        <strong>${title}</strong>
        <span>${label}</span>
      </div>
      <b>${percent}</b>
      <span class="metric-bar" aria-hidden="true"></span>
    </div>
  `;
}

function renderOfferQuote(name, handle, text, avatar) {
  return `
    <article class="offer-quote">
      <div class="quote-head">
        <img src="${avatar}" alt="" />
        <div>
          <div class="stars">★★★★★</div>
          <strong>${name}</strong>
          <span>${handle}</span>
        </div>
      </div>
      <p>${text}</p>
      <div class="quote-actions">♡  Responder  Compartilhar</div>
    </article>
  `;
}

function renderFeatureTile(icon, title, bullets, modifier = "") {
  return `
    <article class="offer-card ${modifier ? `offer-card--${modifier}` : ""}">
      <div class="feature-icon">${icon}</div>
      <h3>${title}</h3>
      <ul>
        ${bullets.map((bullet) => `<li>${bullet}</li>`).join("")}
      </ul>
    </article>
  `;
}

function renderPricingBlock(minutes, seconds, title, subtitle) {
  return `
    <section class="offer-section pricing-section">
      ${
        minutes && seconds
          ? `
            <div class="timer" aria-label="Tempo restante">
              <span><b>${minutes}</b><small>min</small></span>
              <i>:</i>
              <span><b>${seconds}</b><small>seg</small></span>
            </div>
          `
          : ""
      }
      <div class="price-box">
        <div class="price-ribbon">64% OFF - POR TEMPO LIMITADO</div>
        <div class="price-content">
          <div>
            <strong>Oferta EXCLUSIVA</strong>
            <h3>${title}</h3>
            <p>${subtitle}</p>
          </div>
          <div class="price-pill">
            <span>R$ 47 à vista</span>
            <small>ou</small>
            <b>R$ 7,80</b>
            <span>em 7x</span>
          </div>
        </div>
      </div>
      ${renderLifetimeBadge()}
      ${renderOfferCta()}
      <div class="safe-buy">Compra 100% segura</div>
    </section>
  `;
}

function renderOfferCta() {
  return `<button class="offer-cta" type="button">Quero Criar meu Filho à Prova de Doenças</button>`;
}

function renderLifetimeBadge() {
  return `<div class="lifetime-badge">Pague uma vez, use para sempre!</div>`;
}

function renderRecipesBlock() {
  return `
    <section class="offer-section offer-recipes">
      <h2>Você terá receitas para:</h2>
      ${renderRecipeGrid([
        "Asma", "Bronquite", "Cólicas", "Congestão", "Conjuntivite", "Dermatite",
        "Diarréia", "Dor de Garganta", "Febre", "Feridas", "Gripe", "Indigestão",
        "Otite", "Prisão de Ventre", "Resfriado", "Rinite", "Sinusite", "Tosse", "Vômito",
      ])}
    </section>
  `;
}

function renderCheckList(items) {
  return `
    <ul class="check-list">
      ${items.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function renderXList(items) {
  return `
    <ul class="x-list">
      ${items.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function renderRecipeGrid(items) {
  return `
    <div class="recipe-grid">
      ${items.map((item) => `<span>${item}</span>`).join("")}
    </div>
  `;
}

function bindStep(step) {
  document.querySelectorAll("[data-next]").forEach((button) => {
    button.addEventListener("click", () => {
      trackEvent("next_click", getStepPayload(step));
      advance();
    });
  });

  document.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-option]").forEach((item) => item.classList.remove("is-selected"));
      button.classList.add("is-selected");
      answers[currentStep] = button.textContent.trim().replace(/\s+/g, " ");
      trackEvent("answer_click", {
        ...getStepPayload(step),
        answer_index: Number(button.dataset.option),
        answer_text: answers[currentStep],
      });
      window.setTimeout(advance, 220);
    });
  });

  if (step.type === "loading") {
    const bar = document.querySelector("#analysis-bar");
    const percent = document.querySelector("#analysis-percent");
    window.setTimeout(() => {
      if (bar) bar.style.setProperty("--analysis", "100%");
    }, 120);

    const start = Date.now();
    const duration = 3700;
    const tick = () => {
      const elapsed = Date.now() - start;
      const ratio = Math.min(1, elapsed / duration);
      const value = Math.round(58 + ratio * 42);
      if (percent) percent.textContent = `${value}%`;
      if (ratio < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    loadingTimer = window.setTimeout(advance, 4100);
  }
}

function bindOffer() {
  document.querySelectorAll(".offer-cta").forEach((button, index) => {
    button.addEventListener("click", () => {
      trackEvent("cta_click", {
        ...getStepPayload(steps[currentStep]),
        event_data: {
          cta_index: index,
          cta_text: button.textContent.trim(),
        },
      });
    });
  });
}

function advance() {
  currentStep = Math.min(currentStep + 1, steps.length - 1);
  render();
}

function trackStepView(step) {
  trackEvent("step_view", getStepPayload(step));
  if (step.type === "result") trackEvent("result_view", getStepPayload(step));
}

function trackQuizStart() {
  if (sessionStorage.getItem("farmacinha_quiz_started") === "true") return;
  sessionStorage.setItem("farmacinha_quiz_started", "true");
  trackEvent("quiz_start", {
    step_index: 0,
    step_type: "intro",
    step_title: "Início do quiz",
  });
}

function getStepPayload(step) {
  return {
    step_index: currentStep,
    step_type: step.type,
    step_title: step.title || step.type,
  };
}

function createTrackingState() {
  const visitorId = getOrCreateStoredId("farmacinha_visitor_id", localStorage);
  const sessionId = getOrCreateStoredId("farmacinha_session_id", sessionStorage);
  const attribution = getAttribution();

  return {
    visitorId,
    sessionId,
    attribution,
    counter: 0,
  };
}

function getOrCreateStoredId(key, storage) {
  const existing = storage.getItem(key);
  if (existing) return existing;
  const id = createId();
  storage.setItem(key, id);
  return id;
}

function getAttribution() {
  const params = new URLSearchParams(window.location.search);
  const clickId = params.get("fbclid") || params.get("gclid") || params.get("ttclid") || params.get("utm_id") || "";
  const current = {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    utm_content: params.get("utm_content") || "",
    utm_term: params.get("utm_term") || "",
    utm_id: params.get("utm_id") || "",
    click_id: clickId,
    first_url: window.location.href,
    landing_path: window.location.pathname,
  };

  const saved = readJson("farmacinha_first_attribution");
  const hasUtm = Object.values(current).some(Boolean);
  if (!saved && hasUtm) {
    localStorage.setItem("farmacinha_first_attribution", JSON.stringify(current));
    return current;
  }

  const last = { ...saved, ...removeEmpty(current) };
  if (Object.keys(removeEmpty(current)).length > 0) {
    localStorage.setItem("farmacinha_last_attribution", JSON.stringify(last));
  }

  return saved || last || current;
}

function trackEvent(eventName, payload = {}) {
  const eventPayload = {
    event_id: `${tracking.sessionId}_${Date.now()}_${tracking.counter++}_${createId()}`,
    event_name: eventName,
    visitor_id: tracking.visitorId,
    session_id: tracking.sessionId,
    ...payload,
    page: {
      url: window.location.href,
      path: window.location.pathname,
      referrer: document.referrer,
    },
    attribution: tracking.attribution,
    device: {
      type: getDeviceType(),
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
    },
  };

  sendUtmfyEvent(eventName, eventPayload);
  sendInternalEvent(eventPayload);
}

function sendInternalEvent(payload) {
  flushQueuedEvents();
  postTrackingEvent(payload).catch(() => queueTrackingEvent(payload));
}

function postTrackingEvent(payload) {
  return fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).then((response) => {
    if (!response.ok) throw new Error("tracking_failed");
    return response;
  });
}

function queueTrackingEvent(payload) {
  const queue = readJson("farmacinha_tracking_queue") || [];
  queue.push(payload);
  localStorage.setItem("farmacinha_tracking_queue", JSON.stringify(queue.slice(-80)));
}

function flushQueuedEvents() {
  if (isFlushingQueue) return;
  const queue = readJson("farmacinha_tracking_queue") || [];
  if (queue.length === 0) return;

  isFlushingQueue = true;
  const nextBatch = queue.slice(0, 10);
  const remaining = queue.slice(10);
  localStorage.setItem("farmacinha_tracking_queue", JSON.stringify(remaining));

  Promise.allSettled(nextBatch.map((eventPayload) => postTrackingEvent(eventPayload)))
    .then((results) => {
      const failed = nextBatch.filter((_, index) => results[index].status === "rejected");
      if (failed.length > 0) {
        const current = readJson("farmacinha_tracking_queue") || [];
        localStorage.setItem("farmacinha_tracking_queue", JSON.stringify([...failed, ...current].slice(-80)));
      }
    })
    .finally(() => {
      isFlushingQueue = false;
    });
}

function sendUtmfyEvent(eventName, payload) {
  const utmfy = window.utmfy || window.UTMFY;
  if (utmfy && typeof utmfy.track === "function") {
    utmfy.track(eventName, payload);
  }
}

function getDeviceType() {
  if (window.innerWidth <= 520) return "mobile";
  if (window.innerWidth <= 920) return "tablet";
  return "desktop";
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

function readJson(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function removeEmpty(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => Boolean(value)));
}

render();
