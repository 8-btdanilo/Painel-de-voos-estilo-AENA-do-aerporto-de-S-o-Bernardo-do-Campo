let flights = JSON.parse(localStorage.getItem('fids_aena_sbc_v7')) || [];
let currentMode = 'desembarque';
let autoCycle = true;
let cycleProgress = 0;
const CYCLE_SECONDS = 15;

// Cache de logos carregados (evita piscar na troca de tela)
const logoCache = {
  azul: null,
  latam: null,
  avianca: null,
  gol: null
};

// Pré-carrega os arquivos externos uma única vez ao abrir a página
function preloadLogos() {
  const companies = ['azul', 'latam', 'avianca', 'gol'];
  const extensions = [
    '.jpg', '.jpeg', '.png', '.webp',
    '.JPG', '.JPEG', '.PNG',
    '.jpg.jpg', '.jpeg.jpg', '.png.png'
  ];

  companies.forEach(comp => {
    let idx = 0;
    const testImg = new Image();

    testImg.onload = () => {
      logoCache[comp] = testImg.src;
      renderTable();
    };

    testImg.onerror = () => {
      idx++;
      if (idx < extensions.length) {
        testImg.src = comp + extensions[idx];
      } else {
        logoCache[comp] = 'FALLBACK';
      }
    };

    testImg.src = comp + extensions[0];
  });
}

// Relógio HH:MM estilo Aena
function updateClock() {
  const clockEl = document.getElementById('clock');
  if (!clockEl) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  clockEl.textContent = `${hh}:${mm}`;
}
setInterval(updateClock, 1000);
updateClock();

// Alternância automática entre Chegadas e Partidas
setInterval(() => {
  if (!autoCycle) return;
  cycleProgress += 0.25;
  const pct = Math.min((cycleProgress / CYCLE_SECONDS) * 100, 100);
  const bar = document.getElementById('cycle-bar');
  if (bar) bar.style.width = `${pct}%`;

  if (cycleProgress >= CYCLE_SECONDS) {
    cycleProgress = 0;
    setMode(currentMode === 'desembarque' ? 'embarque' : 'desembarque', false);
  }
}, 250);

function setMode(mode, resetTimer = true) {
  currentMode = mode;
  if (resetTimer) {
    cycleProgress = 0;
    const bar = document.getElementById('cycle-bar');
    if (bar) bar.style.width = '0%';
  }

  const header = document.getElementById('main-header');
  const isChegadas = mode === 'desembarque';

  if (header) header.classList.toggle('mode-embarque', !isChegadas);
  document.getElementById('mode-icon').textContent = isChegadas ? '🛬' : '🛫';
  document.getElementById('mode-title').innerHTML = isChegadas
    ? 'Chegadas <span class="en-slash">/ Arrivals</span>'
    : 'Partidas <span class="en-slash">/ Departures</span>';

  document.getElementById('col-city-header').innerHTML = isChegadas
    ? 'Procedência <span class="th-en">/ Origin</span>'
    : 'Destino <span class="th-en">/ Destination</span>';

  document.getElementById('col-bag-header').innerHTML = isChegadas
    ? 'Esteira <span class="th-en">/ Belt</span>'
    : 'Check-in <span class="th-en">/ Desk</span>';

  document.getElementById('btn-desembarque').classList.toggle('active', isChegadas);
  document.getElementById('btn-embarque').classList.toggle('active', !isChegadas);

  renderTable();
}

function toggleAutoCycle() {
  autoCycle = !autoCycle;
  cycleProgress = 0;
  document.getElementById('cycle-bar').style.width = '0%';
  const btn = document.getElementById('btn-autocycle');
  btn.textContent = autoCycle ? '🔄 Alternância Auto: ON' : '⏸️ Alternância Auto: OFF';
  btn.classList.toggle('active', autoCycle);
}

// Renderiza o logo externo usando o cache já carregado
function renderAirlineBadge(vooStr) {
  const parts = vooStr.trim().split(/\s+/);
  const airline = (parts[0] || 'VOO').toUpperCase();
  const num = parts.slice(1).join(' ');

  let key = '';
  let boxClass = '';

  if (airline.includes('AZUL')) {
    key = 'azul';
    boxClass = 'bg-azul';
  } else if (airline.includes('LATAM') || airline.includes('TAM')) {
    key = 'latam';
    boxClass = 'bg-latam';
  } else if (airline.includes('AVIANCA')) {
    key = 'avianca';
  } else if (airline.includes('GOL')) {
    key = 'gol';
  }

  const cachedSrc = key ? logoCache[key] : null;
  let logoHtml = '';

  if (cachedSrc && cachedSrc !== 'FALLBACK') {
    logoHtml = `<span class="airline-logo-box ${boxClass}">
                  <img src="${cachedSrc}" alt="${airline}" class="airline-logo-img">
                </span>`;
  } else {
    logoHtml = `<span class="airline-fallback">${airline}</span>`;
  }

  return `
    <div class="airline-cell">
      ${logoHtml}
      <span class="flight-num">${num}</span>
    </div>
  `;
}

function getStatusClass(status) {
  const s = status.toLowerCase();
  if (s.includes('encerrado')) return 'status-encerrado';
  if (s.includes('próximo') || s.includes('proximo')) return 'status-proximo';
  if (s.includes('pousou') || s.includes('embarque')) return 'status-pousou';
  if (s.includes('atrasado') || s.includes('cancelado') || s.includes('última')) return 'status-atrasado';
  return 'status-horario';
}

function renderTable() {
  localStorage.setItem('fids_aena_sbc_v7', JSON.stringify(flights));

  const filtered = flights
    .map((f, originalIndex) => ({ ...f, originalIndex }))
    .filter(f => (f.tipo || 'desembarque').toLowerCase() === currentMode)
    .sort((a, b) => a.prev.localeCompare(b.prev));

  const tbody = document.getElementById('flights-body');

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 36px 18px; color: #94a3b8; font-size: 1.05rem; letter-spacing: 0.5px;">
          Nenhum voo programado no momento <span style="font-style: italic; opacity: 0.75;">/ No flights scheduled at this time</span>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(f => `
    <tr>
      <td class="time-prev">${f.prev}</td>
      <td class="time-real ${f.real ? '' : 'empty'}">${f.real || '--:--'}</td>
      <td>${renderAirlineBadge(f.voo)}</td>
      <td class="city-name">${f.cidade}</td>
      <td><span class="gate-box">${f.portao || '-'}</span></td>
      <td><span class="gate-box">${f.esteira || '-'}</span></td>
      <td><span class="status ${getStatusClass(f.status)}">${f.status}</span></td>
      <td class="col-actions">
        <button class="action-btn" onclick="openFlightModal(${f.originalIndex})">Editar</button>
        <button class="action-btn del" onclick="deleteFlight(${f.originalIndex})">Excluir</button>
      </td>
    </tr>
  `).join('');
}

// Modal de Voos
function openFlightModal(index = -1) {
  document.getElementById('edit-index').value = index;
  const title = document.getElementById('modal-title');

  if (index >= 0) {
    const f = flights[index];
    title.textContent = 'Editar Voo';
    document.getElementById('f-tipo').value = f.tipo || 'desembarque';
    document.getElementById('f-voo').value = f.voo;
    document.getElementById('f-cidade').value = f.cidade;
    document.getElementById('f-prev').value = f.prev;
    document.getElementById('f-real').value = f.real;
    document.getElementById('f-portao').value = f.portao;
    document.getElementById('f-esteira').value = f.esteira;
    document.getElementById('f-status').value = f.status;
  } else {
    title.textContent = 'Adicionar Voo';
    document.getElementById('flight-form').reset();
    document.getElementById('f-tipo').value = currentMode;
  }
  document.getElementById('flight-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('flight-modal').classList.remove('open');
}

function saveFlight(e) {
  e.preventDefault();
  const index = parseInt(document.getElementById('edit-index').value, 10);
  const data = {
    tipo: document.getElementById('f-tipo').value,
    voo: document.getElementById('f-voo').value.toUpperCase(),
    cidade: document.getElementById('f-cidade').value,
    prev: document.getElementById('f-prev').value,
    real: document.getElementById('f-real').value,
    portao: document.getElementById('f-portao').value,
    esteira: document.getElementById('f-esteira').value,
    status: document.getElementById('f-status').value
  };

  if (index >= 0) flights[index] = data;
  else flights.push(data);

  closeModal();
  setMode(data.tipo);
}

function deleteFlight(index) {
  if (confirm('Remover este voo do painel?')) {
    flights.splice(index, 1);
    renderTable();
  }
}

function resetDefault() {
  if (confirm('Limpar todos os voos do painel?')) {
    flights = [];
    renderTable();
  }
}

// Modo TV (Tela Cheia)
function toggleTVMode() {
  document.body.classList.toggle('tv-mode');
  if (document.body.classList.contains('tv-mode') && document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.body.classList.remove('tv-mode');
    closeModal();
  }
});

// Inicialização
preloadLogos();
renderTable();
