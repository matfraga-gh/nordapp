/* BUILD: NORDAPP v0.1.0 · 2026-11-23 · Fase 1 setup */

(function(){
'use strict';

console.log("NORDAPP v0.20.0 · Reservas isoladas (nordapp_reservas) · 2026-12-02");

// ── SUPABASE (mesma BD da app atual) ──────────────────────────────────
var SB_URL = "https://cmtbmpzklorhmgkwvcfa.supabase.co";
var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtdGJtcHprbG9yaG1na3d2Y2ZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwNjAxMjEsImV4cCI6MjA5MjYzNjEyMX0.K0dLwCoof_61Hfn2BnQndaeilMtiaIeX32-l3ZgO3kk";
var H = {
  "Content-Type":"application/json",
  "apikey": SB_KEY,
  "Authorization":"Bearer "+SB_KEY,
  "Prefer":"return=representation"
};

// ── ROLES E PERMISSÕES ────────────────────────────────────────────────
// Mapeia 'rol' do app atual para o novo sistema de roles.
// Compatibilidade: a tabela usuarios da app atual tem rol diferente, mapeamos aqui.
var ROLE_MAP = {
  "master": "master",
  "administrativa": "administracao",
  "comercial": "reservas",
  "checkin": "reservas",
  "auditor": "auditor",
  "propietario": "auditor",
  "housekeeping": "reservas"
};

var ROLE_LABELS = {
  "master": "👑 Master",
  "administracao": "💼 Administração",
  "reservas": "📅 Reservas",
  "auditor": "🔍 Auditor"
};

// ── TIPOS DE FORNECEDOR ───────────────────────────────────────────────
// 12 tipos de fornecedor seguindo padrão contábil brasileiro (NBC/CPC)
var FORNECEDOR_TIPOS = [
  { id: 'empregado',          label: 'Funcionário',       emoji: '👤' },
  { id: 'prestador_pj',       label: 'Prestador PJ',      emoji: '🔧' },
  { id: 'bens_consumo',       label: 'Bens / Produtos',   emoji: '📦' },
  { id: 'utilidade',          label: 'Concessionária',    emoji: '💡' },
  { id: 'financeira',         label: 'Financeira',        emoji: '🏦' },
  { id: 'governo',            label: 'Governo',           emoji: '🏛' },
  { id: 'canal_venda',        label: 'Canal (OTA)',       emoji: '🌐' },
  { id: 'agente_comercial',   label: 'Agente',            emoji: '🤝' },
  { id: 'condominio',         label: 'Condomínio',        emoji: '🏢' },
  { id: 'parte_relacionada',  label: 'Sócios',            emoji: '👑' },
  { id: 'credor_financeiro',  label: 'Empréstimo',        emoji: '💳' },
  { id: 'outros',             label: 'Outros',            emoji: '•'  }
];
function tipoLabel(tipoId){
  var t = FORNECEDOR_TIPOS.find(function(x){return x.id === tipoId;});
  return t ? (t.emoji + ' ' + t.label) : null;
}
// Sugere tipo baseado na categoria legacy do app antigo
function sugerirTipoDeCategoria(cat, nome){
  // Nome tem prioridade sobre categoria quando é claro
  var n = (nome || '').toLowerCase();
  if(n.indexOf('bradesco') >= 0 || n.indexOf('itau') >= 0 || n.indexOf('inter') >= 0 || n.indexOf('santander') >= 0 ||
     n.indexOf('caixa econ') >= 0 || n.indexOf('stone') >= 0 || n.indexOf('stripe') >= 0 || n.indexOf('mercado pago') >= 0 ||
     n.indexOf('booking pagamentos') >= 0 || n.indexOf('pagseguro') >= 0) return 'financeira';
  if(n === 'matias' || n === 'lao' || n === 'eze' || n === 'ezequiel') return 'parte_relacionada';
  // Empréstimos específicos (credor financeiro, distinto do banco normal)
  if(n.indexOf('empréstimo') >= 0 || n.indexOf('emprestimo') >= 0 || n.indexOf('financiamento') >= 0) return 'credor_financeiro';

  if(!cat) return 'outros';
  var c = cat.toLowerCase();

  // Financeiras primeiro (antes de comiss genérico)
  if(c.indexOf('cartao') >= 0 || c.indexOf('banca') >= 0 || c.indexOf('cartão') >= 0) return 'financeira';
  if(c.indexOf('comissoes booking') >= 0 || c.indexOf('comisoes booking') >= 0) return 'canal_venda';
  if(c.indexOf('emprestimo') >= 0 || c.indexOf('empréstimo') >= 0 || c.indexOf('parcela emprestimo') >= 0) return 'credor_financeiro';

  if(c.indexOf('salar') >= 0 || c.indexOf('fgts') >= 0 || c.indexOf('inss') >= 0 || c.indexOf('vale') >= 0) return 'empregado';
  if(c.indexOf('conta') >= 0 || c.indexOf('honorar') >= 0 || c.indexOf('advo') >= 0) return 'prestador_pj';
  if(c.indexOf('energia') >= 0 || c.indexOf('gas') >= 0 || c.indexOf('agua') >= 0 || c.indexOf('internet') >= 0 || c.indexOf('telefo') >= 0 || c.indexOf('hosting') >= 0 || c.indexOf('sistema') >= 0) return 'utilidade';
  if(c.indexOf('consorcio') >= 0 || c.indexOf('condomin') >= 0) return 'condominio';
  if(c.indexOf('produto') >= 0 || c.indexOf('material') >= 0 || c.indexOf('suprim') >= 0 || c.indexOf('bens') >= 0 || c.indexOf('substitui') >= 0 || c.indexOf('fardamento') >= 0 || c.indexOf('frete') >= 0) return 'bens_consumo';
  if(c.indexOf('simples') >= 0 || c.indexOf('impost') >= 0 || c.indexOf('iptu') >= 0 || c.indexOf('receita federal') >= 0 || c.indexOf('parcelamento') >= 0 || c.indexOf('taxa') >= 0) return 'governo';
  if(c.indexOf('booking') >= 0 || c.indexOf('airbnb') >= 0) return 'canal_venda';
  if(c.indexOf('agente') >= 0 || c.indexOf('comiss') >= 0) return 'agente_comercial';
  if(c.indexOf('manuten') >= 0 || c.indexOf('reparo') >= 0 || c.indexOf('lavander') >= 0 || c.indexOf('cafe') >= 0 || c.indexOf('limpeza') >= 0) return 'prestador_pj';
  if(c.indexOf('lanche') >= 0 || c.indexOf('publicidade') >= 0 || c.indexOf('propaganda') >= 0 || c.indexOf('devoluc') >= 0) return 'outros';
  return 'outros';
}


// ── ACCESS por área ───────────────────────────────────────────────────
function getAccess(role){
  // Retorna quais tiles aparecem no Painel principal para cada role.
  var access = { vendas:false, despesas:false, reportes:false, admin:false };
  switch(role){
    case "master":
      access = { vendas:true, despesas:true, reportes:true, admin:true };
      break;
    case "administracao":
      access = { vendas:true, despesas:true, reportes:true, admin:true };
      break;
    case "reservas":
      access = { vendas:true, despesas:true, reportes:true, admin:false };
      break;
    case "auditor":
      access = { vendas:true, despesas:true, reportes:true, admin:false };
      break;
  }
  return access;
}

// ── STATE ─────────────────────────────────────────────────────────────
var currentUser = null;
var currentRole = null;

// ── API HELPER ────────────────────────────────────────────────────────
window._lastApiError = null;
async function api(path, method, body){
  method = method || "GET";
  var opts = { method: method, headers: H };
  if(body) opts.body = JSON.stringify(body);
  try {
    var r = await fetch(SB_URL + "/rest/v1/" + path, opts);
    if(!r.ok){
      var txt = await r.text();
      window._lastApiError = "[" + r.status + "] " + path + " :: " + (txt.slice(0,200) || "(vazio)");
      console.error("API error:", window._lastApiError);
      return null;
    }
    if(method === "DELETE" || r.status === 204) return true;
    return await r.json();
  } catch(e){
    window._lastApiError = "Rede/timeout :: " + (e && e.message || e);
    console.error("API exception:", window._lastApiError);
    return null;
  }
}

async function sha256(msg){
  var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(buf)).map(function(b){ return b.toString(16).padStart(2,"0"); }).join("");
}

// ── UI helpers ────────────────────────────────────────────────────────
function showToast(msg){
  var t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  var dur = msg && msg.length > 60 ? 6000 : 2500;
  setTimeout(function(){ t.classList.remove("show"); }, dur);
}

function showView(id){
  document.querySelectorAll(".view").forEach(function(v){ v.classList.remove("active"); });
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
}

// ── LOGIN ─────────────────────────────────────────────────────────────
async function doLogin(){
  var user = document.getElementById("loginUser").value.trim().toLowerCase();
  var pass = document.getElementById("loginPass").value;
  var errEl = document.getElementById("loginErr");
  errEl.style.display = "none";
  if(!user || !pass){
    errEl.textContent = "Preencha usuário e senha";
    errEl.style.display = "block";
    return;
  }
  var hash = await sha256(pass);
  var res = await api("usuarios?usuario=eq." + encodeURIComponent(user) + "&senha_hash=eq." + hash + "&ativo=eq.true&select=id,nome,usuario,rol");
  if(!res || !res.length){
    errEl.textContent = "Usuário ou senha incorretos";
    errEl.style.display = "block";
    return;
  }
  currentUser = res[0];
  currentRole = ROLE_MAP[currentUser.rol] || "reservas";
  sessionStorage.setItem("nordapp_user", JSON.stringify(currentUser));
  sessionStorage.setItem("nordapp_role", currentRole);
  goToPainel();
}

function doLogout(){
  sessionStorage.removeItem("nordapp_user");
  sessionStorage.removeItem("nordapp_role");
  currentUser = null;
  currentRole = null;
  document.getElementById("loginUser").value = "";
  document.getElementById("loginPass").value = "";
  showView("viewLogin");
}

// ── PAINEL ────────────────────────────────────────────────────────────
function getGreeting(hour){
  if(hour < 6) return { text: "Boa madrugada", emoji: "🌙" };
  if(hour < 12) return { text: "Bom dia", emoji: "☀" };
  if(hour < 18) return { text: "Boa tarde", emoji: "🌤" };
  return { text: "Boa noite", emoji: "🌙" };
}

function getInitials(nome){
  if(!nome) return "?";
  var parts = String(nome).trim().split(/\s+/);
  if(parts.length === 1) return parts[0].slice(0,2).toUpperCase();
  return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
}

function formatDatePtBR(d){
  var days = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
  var months = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  var hh = String(d.getHours()).padStart(2,"0");
  var mm = String(d.getMinutes()).padStart(2,"0");
  return days[d.getDay()] + ", " + d.getDate() + " " + months[d.getMonth()] + " · " + hh + ":" + mm;
}

function updatePainelHeader(){
  var now = new Date();
  // Datetime compacto
  document.getElementById("painelDate").textContent = formatDatePtBR(now);
  // Greeting según hora
  var g = getGreeting(now.getHours());
  var firstName = currentUser ? String(currentUser.nome).split(/\s+/)[0] : "";
  document.getElementById("greetingText").textContent = g.text + (firstName ? ", " + firstName : "");
  document.getElementById("greetingEmoji").textContent = g.emoji;
  // User pill
  if(currentUser){
    document.getElementById("userPillAvatar").textContent = getInitials(currentUser.nome);
    document.getElementById("userPillName").textContent = currentUser.nome;
    document.getElementById("userPillRole").textContent = (ROLE_LABELS[currentRole] || currentRole).replace(/^[^\s]+\s/, "");
  }
  // Build stamp
  document.getElementById("buildStamp").textContent = "NORDAPP v0.20.0 · build 2026-12-02";
}

function renderPainelGrid(){
  var access = getAccess(currentRole);
  var tiles = [];
  if(access.vendas){
    tiles.push({ id:"hubVendas", icon:"📅", title:"Vendas", sub:"Reservas, hóspedes" });
  }
  if(access.despesas){
    tiles.push({ id:"hubDespesas", icon:"💸", title:"Despesas", sub:"Compras, pagos, sócios" });
  }
  if(access.reportes){
    tiles.push({ id:"hubReportes", icon:"📊", title:"Reportes", sub:"Resultados, análise" });
  }
  if(access.admin){
    tiles.push({ id:"hubAdmin", icon:"⚙", title:"Admin", sub:"Usuários, config" });
  }
  var h = tiles.map(function(t){
    return '<div class="painel-tile" data-target="'+t.id+'">' +
             '<div class="painel-tile-icon">'+t.icon+'</div>' +
             '<div class="painel-tile-title">'+t.title+'</div>' +
             '<div class="painel-tile-sub">'+t.sub+'</div>' +
           '</div>';
  }).join("");
  document.getElementById("painelGrid").innerHTML = h;
  document.querySelectorAll("#painelGrid .painel-tile").forEach(function(el){
    el.addEventListener("click", function(){ goToHub(el.dataset.target); });
  });
}

function goToPainel(){
  updatePainelHeader();
  renderPainelGrid();
  showView("viewPainel");
}

// ── HUBS (nivel 2) ────────────────────────────────────────────────────
var HUB_CONFIG = {
  hubVendas: {
    view: "viewHubVendas",
    tiles: [
      { id:"bandeja", icon:"🔔", title:"Bandeja", sub:"Pre-reservas e pendentes", badge:"bandejaBadge" },
      { id:"disponibilidade", icon:"📅", title:"Disponibilidade", sub:"Calendário" },
      { id:"hospedes", icon:"👥", title:"Hóspedes", sub:"CRM e histórico" },
      { id:"comunicacoes", icon:"💬", title:"Comunicações", sub:"Templates WhatsApp" }
    ]
  },
  hubDespesas: {
    view: "viewHubDespesas",
    tiles: [
      { id:"comprobantes", icon:"🧾", title:"Comprobantes", sub:"Carregar e consultar" },
      { id:"pagos", icon:"💳", title:"Pagos", sub:"Bandeja e estado de conta" },
      { id:"conciliacao", icon:"🔗", title:"Conciliação", sub:"Extratos bancários" },
      { id:"fornecedores", icon:"🏢", title:"Fornecedores", sub:"CRUD e estado de conta" },
      { id:"pessoal", icon:"👤", title:"Pessoal", sub:"Empregados e salários" }
    ]
  },
  hubReportes: {
    view: "viewHubReportes",
    tiles: [
      { id:"painel_resultados", icon:"📊", title:"Painel de Resultados", sub:"DRE accrual", onlyRoles:["master","administracao","auditor"] },
      { id:"caixa", icon:"🏦", title:"Caixa", sub:"Saldos e fluxo", onlyRoles:["master","administracao","auditor"] },
      { id:"ingresos", icon:"📈", title:"Ingresos", sub:"Vendas e ocupação" },
      { id:"egresos", icon:"📉", title:"Egresos", sub:"Análise de gastos", onlyRoles:["master","administracao","auditor"] },
      { id:"retiros_socios", icon:"💼", title:"Retiros Sócios", sub:"Distribuições", onlyRoles:["master","administracao","auditor"] },
      { id:"receita_antecipada", icon:"⏳", title:"Receita Antecipada", sub:"Antecipos stays futuras", onlyRoles:["master","administracao","auditor"] },
      { id:"simples_nacional", icon:"🧾", title:"Simples Nacional", sub:"Base DAS", onlyRoles:["master","administracao","auditor"] },
      { id:"comissoes", icon:"💰", title:"Comissões", sub:"Por canal / agente" }
    ]
  },
  hubAdmin: {
    view: "viewHubAdmin",
    tiles: [
      { id:"categorias", icon:"🗂", title:"Categorias", sub:"Gastos (DRE)" },
      { id:"anulados", icon:"🗑", title:"Anulados", sub:"Auditoria de movimentos apagados", onlyRoles:["master","administracao","auditor"] },
      { id:"usuarios", icon:"👥", title:"Usuários", sub:"CRUD", onlyRoles:["master"] },
      { id:"permissoes", icon:"🔐", title:"Permissões", sub:"Por role", onlyRoles:["master"] },
      { id:"configuracoes", icon:"⚙", title:"Configurações", sub:"Regime SN, taxas, dados LG" }
    ]
  }
};

function renderHub(hubId){
  var cfg = HUB_CONFIG[hubId];
  if(!cfg) return;
  var tiles = cfg.tiles.filter(function(t){
    if(!t.onlyRoles) return true;
    return t.onlyRoles.indexOf(currentRole) >= 0;
  });
  var h = tiles.map(function(t){
    return '<div class="painel-tile" data-module="'+t.id+'" data-parent="'+hubId+'">' +
             '<div class="painel-tile-icon">'+t.icon+'</div>' +
             '<div class="painel-tile-title">'+t.title+'</div>' +
             '<div class="painel-tile-sub">'+t.sub+'</div>' +
           '</div>';
  }).join("");
  var gridId = hubId + "Grid";
  document.getElementById(gridId).innerHTML = h;
  document.querySelectorAll("#" + gridId + " .painel-tile").forEach(function(el){
    el.addEventListener("click", function(){
      goToModule(el.dataset.module, el.dataset.parent, el.querySelector(".painel-tile-title").textContent);
    });
  });
}

function goToHub(hubId){
  renderHub(hubId);
  showView(HUB_CONFIG[hubId].view);
}

function goToModule(moduleId, parentHubId, title){
  // Módulos já implementados
  if(moduleId === "fornecedores"){ goToFornecedores(); return; }
  if(moduleId === "comprobantes"){ goToComprobantes(); return; }
  if(moduleId === "categorias"){ goToCategorias(); return; }
  if(moduleId === "pagos"){ goToPagos(); return; }
  if(moduleId === "painel_resultados"){ goToDRE(); return; }
  if(moduleId === "ingresos"){ goToIngresos(); return; }
  if(moduleId === "disponibilidade"){ goToCalendario(); return; }
  if(moduleId === "bandeja"){ goToBandejaReservas(); return; }
  if(moduleId === "comunicacoes"){ goToComunicacoes(); return; }
  if(moduleId === "hospedes"){ goToHospedes(); return; }
  if(moduleId === "caixa"){ goToCaixa(); return; }
  if(moduleId === "egresos"){ goToEgresos(); return; }
  if(moduleId === "retiros_socios"){ goToRetiros(); return; }
  if(moduleId === "conciliacao"){ goToConciliacao(); return; }
  if(moduleId === "pessoal"){ goToPessoal(); return; }
  if(moduleId === "anulados"){ goToAnulados(); return; }
  if(moduleId === "simples_nacional"){ goToSimples(); return; }
  if(moduleId === "comissoes"){ goToComissoes(); return; }
  // Fase 1: demais módulos mostram placeholder "em construção"
  document.getElementById("emConstrucaoTitle").textContent = title;
  document.getElementById("emConstrucaoBack").dataset.parent = parentHubId || "painel";
  showView("viewEmConstrucao");
}

// ── NAVEGAÇÃO GENÉRICA ────────────────────────────────────────────────
function handleNav(target){
  if(target === "painel") goToPainel();
  else if(HUB_CONFIG[target]) goToHub(target);
  else goToPainel();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO FORNECEDORES
// ═════════════════════════════════════════════════════════════════════
var _allFornecedores = [];
var _editingFornecedorId = null;

function canEditFornecedores(){
  return currentRole === 'master' || currentRole === 'administracao';
}

async function loadFornecedores(){
  var el = document.getElementById("forneList");
  el.innerHTML = '<div class="loading">Carregando...</div>';
  var data = await api("fornecedores?select=*&order=nome.asc");
  if(!data){
    el.innerHTML = '<div class="empty"><div class="empty-icon">⚠</div>Erro ao carregar. Verifique conexão.</div>';
    return;
  }
  _allFornecedores = data;
  renderFornecedoresList();
  document.getElementById("forneSubtitle").textContent = data.length + " fornecedor" + (data.length !== 1 ? "es" : "") + " cadastrado" + (data.length !== 1 ? "s" : "");
}

function renderFornecedoresList(){
  var search = (document.getElementById("forneSearch").value || "").toLowerCase().trim();
  var tipoFilter = document.getElementById("forneTipoFilter").value;
  var orderBy = document.getElementById("forneOrderBy").value;

  var list = _allFornecedores.slice();

  // Filtros
  if(search){
    list = list.filter(function(f){
      return (f.nome || "").toLowerCase().indexOf(search) >= 0
          || (f.cnpj_cpf || "").toLowerCase().indexOf(search) >= 0
          || (f.email || "").toLowerCase().indexOf(search) >= 0
          || (f.categoria || "").toLowerCase().indexOf(search) >= 0;
    });
  }
  if(tipoFilter){
    list = list.filter(function(f){ return (f.tipo || sugerirTipoDeCategoria(f.categoria, f.nome)) === tipoFilter; });
  }

  // Detectar duplicados por nome (case insensitive, trim)
  var nomeCount = {};
  _allFornecedores.forEach(function(f){
    var key = (f.nome || "").toLowerCase().trim();
    nomeCount[key] = (nomeCount[key] || 0) + 1;
  });

  // Ordenar
  if(orderBy === 'tipo'){
    list.sort(function(a,b){
      var ta = (a.tipo || sugerirTipoDeCategoria(a.categoria));
      var tb = (b.tipo || sugerirTipoDeCategoria(b.categoria));
      if(ta !== tb) return ta.localeCompare(tb);
      return (a.nome || "").localeCompare(b.nome || "");
    });
  } else if(orderBy === 'recentes'){
    list.sort(function(a,b){ return (b.id || 0) - (a.id || 0); });
  } else {
    list.sort(function(a,b){ return (a.nome || "").localeCompare(b.nome || ""); });
  }

  var el = document.getElementById("forneList");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">📭</div>Nenhum fornecedor encontrado</div>';
    return;
  }

  var html = list.map(function(f){
    var tipoAtual = f.tipo || sugerirTipoDeCategoria(f.categoria, f.nome);
    var tipoLbl = tipoLabel(tipoAtual);
    var tipoClass = f.tipo ? "" : " no-tipo";
    var tipoSuffix = f.tipo ? "" : " ·sug";
    var meta = [];
    if(f.email) meta.push('<span>✉ ' + escapeHtml(f.email) + '</span>');
    if(f.telefone) meta.push('<span>☎ ' + escapeHtml(f.telefone) + '</span>');
    if(f.cnpj_cpf) meta.push('<span>🧾 ' + escapeHtml(f.cnpj_cpf) + '</span>');
    if(!f.tipo && f.categoria) meta.push('<span style="opacity:0.7">cat. legacy: ' + escapeHtml(f.categoria) + '</span>');

    var dupKey = (f.nome || "").toLowerCase().trim();
    var dupBadge = nomeCount[dupKey] > 1
      ? '<div class="fornecedor-dup-badge">⚠ ' + nomeCount[dupKey] + ' registros</div>'
      : '';

    return '<div class="fornecedor-item" data-id="' + f.id + '">' +
             dupBadge +
             '<div class="fornecedor-item-head">' +
               '<div class="fornecedor-item-nome">' + escapeHtml(f.nome || "(sem nome)") + '</div>' +
               (tipoLbl ? '<div class="fornecedor-item-tipo' + tipoClass + '">' + tipoLbl + tipoSuffix + '</div>' : '') +
             '</div>' +
             (meta.length ? '<div class="fornecedor-item-meta">' + meta.join("") + '</div>' : '') +
           '</div>';
  }).join("");

  el.innerHTML = html;
  el.querySelectorAll('.fornecedor-item').forEach(function(item){
    item.addEventListener('click', function(){
      openFornecedorModal(parseInt(item.dataset.id, 10));
    });
  });
}

function populateTipoSelects(){
  // Fill both filter and modal selects
  var opts = FORNECEDOR_TIPOS.map(function(t){ return '<option value="' + t.id + '">' + t.emoji + ' ' + t.label + '</option>'; }).join("");
  document.getElementById("forneTipoFilter").innerHTML = '<option value="">Todos os tipos</option>' + opts;
  document.getElementById("ffTipo").innerHTML = '<option value="">Selecionar...</option>' + opts;
}

function openFornecedorModal(id){
  var f = id ? _allFornecedores.find(function(x){return x.id === id;}) : null;
  _editingFornecedorId = id || null;
  document.getElementById("forneModalTitle").textContent = f ? ('✎ ' + (f.nome || 'Fornecedor')) : 'Novo fornecedor';

  var tipoSugerido = f ? (f.tipo || sugerirTipoDeCategoria(f.categoria, f.nome)) : '';
  document.getElementById("ffNome").value = f ? (f.nome || "") : "";
  document.getElementById("ffTipo").value = tipoSugerido;
  document.getElementById("ffCnpj").value = f ? (f.cnpj_cpf || "") : "";
  document.getElementById("ffEmail").value = f ? (f.email || "") : "";
  document.getElementById("ffTelefone").value = f ? (f.telefone || "") : "";
  document.getElementById("ffBanco").value = f ? (f.banco_pagto || "") : "";
  document.getElementById("ffPix").value = f ? (f.chave_pix || "") : "";
  document.getElementById("ffComentarios").value = f ? (f.comentarios || "") : "";

  // Mostrar info legacy si existe
  var legacyEl = document.getElementById("forneLegacyInfo");
  if(f && f.categoria){
    legacyEl.innerHTML = '<b>Categoria legacy do app antigo:</b> ' + escapeHtml(f.categoria) +
                        (f.tipo ? '' : '<br><i>Sugerido: ' + tipoLabel(tipoSugerido) + '</i>');
    legacyEl.style.display = 'block';
  } else {
    legacyEl.style.display = 'none';
  }

  // Botões
  var delBtn = document.getElementById("btnDeleteFornecedor");
  delBtn.style.display = (f && canEditFornecedores()) ? 'block' : 'none';
  var saveBtn = document.getElementById("btnSaveFornecedor");
  saveBtn.style.display = canEditFornecedores() ? 'block' : 'none';
  // Deshabilitar inputs se somente lectura
  var canEdit = canEditFornecedores();
  ['ffNome','ffTipo','ffCnpj','ffEmail','ffTelefone','ffBanco','ffPix','ffComentarios'].forEach(function(fid){
    document.getElementById(fid).disabled = !canEdit;
  });

  document.getElementById("modalFornecedor").classList.add("open");
}

function closeFornecedorModal(){
  document.getElementById("modalFornecedor").classList.remove("open");
  _editingFornecedorId = null;
}

async function saveFornecedor(){
  var nome = document.getElementById("ffNome").value.trim();
  var tipo = document.getElementById("ffTipo").value;
  if(!nome){ showToast("Nome é obrigatório"); return; }
  if(!tipo){ showToast("Tipo é obrigatório"); return; }

  var body = {
    nome: nome,
    tipo: tipo,
    cnpj_cpf: document.getElementById("ffCnpj").value.trim() || null,
    email: document.getElementById("ffEmail").value.trim() || null,
    telefone: document.getElementById("ffTelefone").value.trim() || null,
    banco_pagto: document.getElementById("ffBanco").value.trim() || null,
    chave_pix: document.getElementById("ffPix").value.trim() || null,
    comentarios: document.getElementById("ffComentarios").value.trim() || null,
    ativo: true
  };

  var saveBtn = document.getElementById("btnSaveFornecedor");
  saveBtn.disabled = true;
  saveBtn.textContent = "Salvando...";

  var res;
  if(_editingFornecedorId){
    res = await api("fornecedores?id=eq." + _editingFornecedorId, "PATCH", body);
  } else {
    // ao criar novo, agregar categoria compatible con app vieja
    body.categoria = (tipo.charAt(0).toUpperCase() + tipo.slice(1));
    res = await api("fornecedores", "POST", body);
  }

  saveBtn.disabled = false;
  saveBtn.textContent = "Salvar";

  if(!res){
    showToast("Erro: " + (window._lastApiError || "falha ao salvar"));
    return;
  }
  closeFornecedorModal();
  showToast(_editingFornecedorId ? "Fornecedor atualizado" : "Fornecedor criado");
  await loadFornecedores();
}

async function deleteFornecedor(){
  if(!_editingFornecedorId) return;
  var f = _allFornecedores.find(function(x){return x.id === _editingFornecedorId;});
  if(!f) return;
  if(!confirm('Apagar fornecedor "' + f.nome + '"?\n\nEsta ação não pode ser desfeita.')) return;
  var res = await api("fornecedores?id=eq." + _editingFornecedorId, "DELETE");
  if(res === null){
    showToast("Erro: " + (window._lastApiError || "falha ao apagar"));
    return;
  }
  closeFornecedorModal();
  showToast("Fornecedor removido");
  await loadFornecedores();
}

function goToFornecedores(){
  populateTipoSelects();
  loadFornecedores();
  showView("viewFornecedores");
}

async function exportFornecedoresExcel(){
  if(typeof XLSX === 'undefined'){
    showToast("Biblioteca XLSX ainda carregando. Tente novamente em 2s.");
    return;
  }
  if(!_allFornecedores.length){
    showToast("Lista vazia. Carregue os fornecedores primeiro.");
    return;
  }
  if(_allComps.length === 0) await loadComprobantes();

  // ─── Helpers de detecção ───
  function normNome(s){
    return String(s || "").toLowerCase()
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  // Possível apto/loft (não deveria ser fornecedor)
  var RE_APTO = /^(apto|apt|loft|quarto|suite|casa|habitacao|hab|unidade|um|room|1\d|2\d|3\d|0\d)\s*[-·.]?\s*\d*$/i;

  // Agrupar por nome normalizado para detectar duplicados
  var porNorm = {};
  _allFornecedores.forEach(function(f){
    var k = normNome(f.nome);
    if(!porNorm[k]) porNorm[k] = [];
    porNorm[k].push(f);
  });

  // Contar comprobantes por fornecedor
  var compsPorForn = {};
  _allComps.forEach(function(c){
    if(!c.fornecedor_id) return;
    compsPorForn[c.fornecedor_id] = (compsPorForn[c.fornecedor_id] || 0) + 1;
  });

  // Ordenar alfabético para facilitar revisão
  var ord = _allFornecedores.slice().sort(function(a,b){
    return (a.nome || "").localeCompare(b.nome || "");
  });

  var data = ord.map(function(f){
    var sugerido = sugerirTipoDeCategoria(f.categoria, f.nome);
    var t = FORNECEDOR_TIPOS.find(function(x){return x.id === sugerido;});
    var obsDudas = [];

    // Duplicados
    var grupo = porNorm[normNome(f.nome)] || [];
    if(grupo.length > 1){
      var outros = grupo.filter(function(g){ return g.id !== f.id; }).map(function(g){ return "#" + g.id; });
      obsDudas.push("⚠ Possível duplicado com " + outros.join(", "));
    }
    // Parece apto
    if(RE_APTO.test((f.nome || "").trim()) || /\bloft\b|\bapto\b|\bquarto\b|casa nordestina/i.test(f.nome || "")){
      obsDudas.push("⚠ Parece ser um apto/loft · não é fornecedor");
    }
    // Sem tipo
    if(!f.tipo){
      obsDudas.push("⚠ Sem tipo definido");
    }
    // Sem comprobantes
    var nComp = compsPorForn[f.id] || 0;
    if(nComp === 0){
      obsDudas.push("ℹ Sem comprobantes · pode ser excluído");
    }
    // Sem dados de contato
    if(!f.email && !f.telefone && !f.chave_pix && !f.cnpj_cpf){
      obsDudas.push("ℹ Sem email/telefone/pix/CPF");
    }

    return {
      "ID":              f.id,
      "Nome":            f.nome || "",
      "Tipo":            f.tipo || "—",
      "Tipo sugerido":   (t ? t.emoji + " " + t.label : sugerido),
      "Categoria legacy": f.categoria || "",
      "CPF / CNPJ":      f.cnpj_cpf || "",
      "Email":           f.email || "",
      "Telefone":        f.telefone || "",
      "Chave Pix":       f.chave_pix || "",
      "Banco pagto":     f.banco_pagto || "",
      "Comprobantes":    nComp,
      "Comentarios":     f.comentarios || "",
      "Ativo":           (f.ativo === false ? "NAO" : "SIM"),
      "⚠ Revisar":        obsDudas.join(" · ")
    };
  });

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(data);

  // Larguras otimizadas
  ws['!cols'] = [
    {wch: 5},    // ID
    {wch: 32},   // Nome
    {wch: 14},   // Tipo
    {wch: 26},   // Tipo sugerido
    {wch: 20},   // Categoria legacy
    {wch: 20},   // CPF/CNPJ
    {wch: 28},   // Email
    {wch: 16},   // Telefone
    {wch: 24},   // Chave Pix
    {wch: 16},   // Banco pagto
    {wch: 8},    // Comprobantes
    {wch: 40},   // Comentarios
    {wch: 6},    // Ativo
    {wch: 60}    // Revisar
  ];
  // Freeze primera fila + auto filter em todas colunas
  ws['!freeze'] = { xSplit: 0, ySplit: 1 };
  var lastCol = XLSX.utils.encode_col(13); // N
  ws['!autofilter'] = { ref: "A1:" + lastCol + (data.length + 1) };
  // Altura da linha de header
  ws['!rows'] = [{ hpt: 24 }];

  XLSX.utils.book_append_sheet(wb, ws, "Fornecedores");

  // Sheet 2: instruções
  var qtdRevisar = data.filter(function(r){ return r["⚠ Revisar"]; }).length;
  var qtdDup = data.filter(function(r){ return r["⚠ Revisar"].indexOf("duplicado") >= 0; }).length;
  var qtdApto = data.filter(function(r){ return r["⚠ Revisar"].indexOf("apto/loft") >= 0; }).length;
  var qtdSemTipo = data.filter(function(r){ return r["⚠ Revisar"].indexOf("Sem tipo") >= 0; }).length;

  var instr = [
    ["INSTRUÇÕES PARA ALINE"],[""],
    ["Objetivo: revisar a lista de fornecedores da NORDAPP, marcar duplicados, excluir os que não"],
    ["correspondem (apartamentos/lofts, por exemplo) e preencher dados que estão faltando."],[""],
    ["ESTATÍSTICAS DESTA PLANILHA"],
    ["  Total de fornecedores: " + data.length],
    ["  Com observações a revisar: " + qtdRevisar],
    ["  Possíveis duplicados detectados: " + qtdDup],
    ["  Suspeitos de ser apto/loft: " + qtdApto],
    ["  Sem tipo definido: " + qtdSemTipo],
    [""],
    ["A COLUNA '⚠ Revisar' TRAZ SUGESTÕES AUTOMÁTICAS:"],
    ["  ⚠ Possível duplicado com #X  →  compare com o ID #X e decida qual manter"],
    ["  ⚠ Parece ser um apto/loft    →  revisar, provavelmente excluir ou marcar inativo"],
    ["  ⚠ Sem tipo definido          →  preencher a coluna 'Tipo' (ver lista abaixo)"],
    ["  ℹ Sem comprobantes           →  pode excluir se realmente não usamos"],
    ["  ℹ Sem dados de contato        →  preencher o que tiver disponível"],
    [""],
    ["COMO PREENCHER A COLUNA 'Tipo':"],
    [""]
  ];
  FORNECEDOR_TIPOS.forEach(function(t){
    instr.push(["   " + t.id + "  →  " + t.emoji + " " + t.label]);
  });
  instr.push(
    [""],
    ["FLUXO DE REVISÃO:"],
    ["  1. Ordenar por 'Nome' (já ordenado) e revisar duplicados lado a lado."],
    ["  2. Para cada linha com ⚠ ou ℹ, resolver: completar, mesclar ou marcar Ativo=NAO."],
    ["  3. Preencher Email/Telefone/Chave Pix/CPF/CNPJ onde for possível."],
    ["  4. Revisar 'Comentários' e adicionar qualquer nota útil."],
    ["  5. Enviar este arquivo preenchido para o Matias."],
    [""],
    ["Gerado em: " + new Date().toLocaleString('pt-BR')]
  );
  var wsInstr = XLSX.utils.aoa_to_sheet(instr);
  wsInstr['!cols'] = [{wch: 90}];
  XLSX.utils.book_append_sheet(wb, wsInstr, "Instruções");

  var stamp = new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "nordapp_fornecedores_" + stamp + ".xlsx");
  showToast("Excel gerado: " + data.length + " fornecedores");
}

function escapeHtml(s){
  if(s == null) return "";
  return String(s).replace(/[&<>"']/g, function(c){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

// ── INIT ──────────────────────────────────────────────────────────────
// ═════════════════════════════════════════════════════════════════════
// MÓDULO COMPROBANTES
// ═════════════════════════════════════════════════════════════════════
var _allComps = [];
var _allCategorias = [];
var _editingCompId = null;
var _pagComp = null; // comprobante alvo do modal de pagamento

var CENTRO_LABEL = {
  geral: "Geral",
  lofts: "Lofts",
  casa_nordestina: "Casa Nordestina",
  consorcio: "Consórcio"
};
var GRUPO_LABEL = {
  receita: "Receita",
  custo_operacional: "Custo operacional",
  despesa_admin: "Despesa administrativa",
  despesa_financeira: "Despesa financeira",
  tributos: "Tributos",
  nao_operacional: "Não operacional"
};
var MEIO_LABEL = {
  inter_pix:        "Inter LG · Pix",
  bradesco_pix:     "Bradesco LG · Pix",
  inter_cartao:     "Cartão Inter LG",
  bradesco_cartao:  "Cartão Bradesco LG",
  dinheiro_brl:     "Dinheiro R$",
  dinheiro_usd:     "Dinheiro US$",
  dinheiro_ars:     "Dinheiro AR$",
  cripto:           "Cripto",
  outro:            "Outro",
  // legacy (compatibilidade com dados antigos)
  banco_inter: "Inter LG · Pix",
  banco_bradesco: "Bradesco LG · Pix",
  banco_itau: "Outro (Itaú)",
  cartao_corp: "Cartão corp.",
  pix: "Pix",
  dinheiro: "Dinheiro",
  cripto: "Cripto",
  outro: "Outro"
};
var ESTADO_LABEL = {
  pendente: "Pendente",
  pago_parcial: "Parcial",
  pago: "Pago",
  anulado: "Anulado"
};

function canEditComps(){
  return currentRole === 'master' || currentRole === 'administracao' || currentRole === 'reservas';
}
function canAnularComps(){
  return currentRole === 'master' || currentRole === 'administracao';
}

function fmtBRL(v){
  var n = Number(v) || 0;
  return n.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
}
function fmtDate(iso){
  if(!iso) return "—";
  var d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'2-digit' });
}

async function loadCategorias(){
  var data = await api("categorias_dre?select=*&ativo=eq.true&order=ordem.asc");
  _allCategorias = data || [];
  return _allCategorias;
}

async function loadComprobantes(){
  var el = document.getElementById("compList");
  el.innerHTML = '<div class="loading">Carregando...</div>';
  // Join com fornecedor + categoria
  var q = "comprobantes?select=*,fornecedores(nome,tipo),categorias_dre(nome,grupo)&order=data_competencia.desc&limit=10000";
  var data = await api(q);
  if(!data){
    el.innerHTML = '<div class="empty"><div class="empty-icon">⚠</div>Erro ao carregar.</div>';
    return;
  }
  _allComps = data;
  renderCompKpis();
  renderCompList();
  document.getElementById("compSubtitle").textContent = data.length + " comprobante" + (data.length !== 1 ? "s" : "");
}

// Helper período: devolve {dataIni, dataFim} a partir do filtro atual
function getFilterPeriodo(){
  var ini = document.getElementById("compDataIni").value || null;
  var fim = document.getElementById("compDataFim").value || null;
  return { ini: ini, fim: fim };
}

function compsFiltrados(opts){
  opts = opts || {};
  var search = (document.getElementById("compSearch").value || "").toLowerCase().trim();
  var estF = document.getElementById("compEstadoFilter").value;
  var ccF  = document.getElementById("compCentroFilter").value;
  var catF = document.getElementById("compCategoriaFilter").value;
  var per  = getFilterPeriodo();

  var list = _allComps.slice();
  if(per.ini) list = list.filter(function(c){ return (c.data_competencia || "") >= per.ini; });
  if(per.fim) list = list.filter(function(c){ return (c.data_competencia || "") <= per.fim; });
  if(estF) list = list.filter(function(c){ return c.estado === estF; });
  if(ccF)  list = list.filter(function(c){ return c.centro_custo === ccF; });
  if(catF) list = list.filter(function(c){ return String(c.categoria_dre_id) === catF; });
  if(search){
    list = list.filter(function(c){
      var forn = c.fornecedores ? (c.fornecedores.nome || "") : "";
      return (c.descricao || "").toLowerCase().indexOf(search) >= 0
          || forn.toLowerCase().indexOf(search) >= 0;
    });
  }
  return list;
}

function renderCompKpis(){
  // KPIs em cima consideram só o período (não os outros filtros)
  var per = getFilterPeriodo();
  var pendentes = 0, pagos = 0, qtdPend = 0;
  _allComps.forEach(function(c){
    if(c.estado === 'anulado') return;
    if(per.ini && (c.data_competencia || "") < per.ini) return;
    if(per.fim && (c.data_competencia || "") > per.fim) return;
    var tot = Number(c.valor_total) || 0;
    var pg = Number(c.valor_pago) || 0;
    pendentes += (tot - pg);
    pagos += pg;
    if(c.estado === 'pendente' || c.estado === 'pago_parcial') qtdPend++;
  });
  document.getElementById("compKpis").innerHTML =
    '<div class="kpi-card"><div class="kpi-label">A pagar</div><div class="kpi-value pendente">' + fmtBRL(pendentes) + '</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Pago</div><div class="kpi-value pago">' + fmtBRL(pagos) + '</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Pendentes</div><div class="kpi-value">' + qtdPend + '</div></div>';
}

function renderCompList(){
  var ord  = document.getElementById("compOrderBy").value;
  var list = compsFiltrados();

  if(ord === "competencia_asc") list.sort(function(a,b){ return (a.data_competencia||"").localeCompare(b.data_competencia||""); });
  else if(ord === "valor_desc") list.sort(function(a,b){ return Number(b.valor_total) - Number(a.valor_total); });
  else if(ord === "vencimento_asc") list.sort(function(a,b){
    var av = a.data_vencimento || "9999-12-31";
    var bv = b.data_vencimento || "9999-12-31";
    return av.localeCompare(bv);
  });
  else list.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });

  // Atualiza subtitle e KPIs com período
  renderCompKpis();
  document.getElementById("compSubtitle").textContent = list.length + " comprobante" + (list.length !== 1 ? "s" : "") + " no período";

  var el = document.getElementById("compList");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">🧾</div>Nenhum comprobante no período.</div>';
    return;
  }

  var canEdit = canEditComps();
  el.innerHTML = list.map(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    var cat  = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    var valorTotal = Number(c.valor_total) || 0;
    var valorPago  = Number(c.valor_pago) || 0;
    var saldo = valorTotal - valorPago;
    var estado = c.estado || 'pendente';

    // Layout compacto: valor + datas em linha única
    var valorHtml = (estado === 'pago_parcial')
      ? fmtBRL(saldo) + ' <span style="font-size:11px;opacity:0.6;font-weight:400">/ ' + fmtBRL(valorTotal) + '</span>'
      : fmtBRL(valorTotal);

    var dateInfo = [];
    if(c.data_competencia) dateInfo.push('ref ' + fmtMesRef(c.data_competencia));
    if(estado === 'pago' && c.data_pagamento){
      dateInfo.push('pago ' + fmtDate(c.data_pagamento));
    } else if(c.data_vencimento){
      dateInfo.push('vence ' + fmtDate(c.data_vencimento));
    }

    var lines = '<div class="comp-item-line valor">'+valorHtml+'</div>' +
                '<div class="comp-item-line">'+dateInfo.join(' · ')+'</div>';

    // Actions: só mostra se tem ação relevante (pagamento pendente ou anexo)
    var actionsHtml = '';
    var needsAction = canEdit && estado !== 'anulado' && estado !== 'pago';
    if(needsAction){
      actionsHtml = '<div class="comp-item-actions">';
      actionsHtml += '<button class="primary" data-pag="'+c.id+'">💵 Pagar</button>';
      if(c.anexo_url) actionsHtml += '<button data-anexo="'+c.anexo_url+'" title="Anexo">📎</button>';
      actionsHtml += '</div>';
    } else if(c.anexo_url){
      actionsHtml = '<div class="comp-item-actions"><button data-anexo="'+c.anexo_url+'" title="Anexo">📎</button></div>';
    }

    return '<div class="comp-item estado-'+estado+'">' +
             '<div class="comp-estado-topright">' +
               '<span class="chip-estado '+estado+'">'+(ESTADO_LABEL[estado]||estado)+'</span>' +
             '</div>' +
             '<div class="comp-item-title">'+escapeHtml(forn)+'</div>' +
             '<div class="comp-item-sub">'+escapeHtml(c.descricao||"—")+'</div>' +
             '<div class="comp-item-lines">'+lines+'</div>' +
             '<div class="comp-item-chips">' +
               '<span class="chip-centro">'+(CENTRO_LABEL[c.centro_custo]||c.centro_custo)+'</span>' +
               '<span class="chip-categoria">'+escapeHtml(cat)+'</span>' +
             '</div>' +
             actionsHtml +
           '</div>';
  }).join("");

  // Listeners inline
  el.querySelectorAll("[data-pag]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); openPagamentoModal(b.dataset.pag); });
  });
  el.querySelectorAll("[data-edit]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); openCompModal(b.dataset.edit); });
  });
  el.querySelectorAll("[data-anexo]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); window.open(b.dataset.anexo, "_blank"); });
  });
  el.querySelectorAll(".comp-item").forEach(function(item, i){
    item.addEventListener("click", function(){
      if(canEdit) openCompModal(list[i].id);
    });
  });
}

// ── Período presets ──
function aplicarPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear();
  var m = hoje.getMonth();
  var iniEl = document.getElementById("compDataIni");
  var fimEl = document.getElementById("compDataFim");
  function iso(d){ return d.toISOString().slice(0,10); }
  if(preset === "mes_atual"){
    iniEl.value = iso(new Date(y, m, 1));
    fimEl.value = iso(new Date(y, m + 1, 0));
  } else if(preset === "mes_anterior"){
    iniEl.value = iso(new Date(y, m - 1, 1));
    fimEl.value = iso(new Date(y, m, 0));
  } else if(preset === "ano_atual"){
    iniEl.value = iso(new Date(y, 0, 1));
    fimEl.value = iso(new Date(y, 11, 31));
  } else {
    iniEl.value = "";
    fimEl.value = "";
  }
  document.querySelectorAll(".chip-btn[data-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.periodo === preset);
  });
  renderCompList();
}

function fmtMesRef(iso){
  if(!iso) return "—";
  var d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString('pt-BR', { month:'short', year:'numeric' });
}

function populateCategoriaSelects(){
  var opts = _allCategorias.map(function(c){
    return '<option value="'+c.id+'">'+escapeHtml(c.nome)+'</option>';
  }).join("");

  // Filtro
  var sel = document.getElementById("compCategoriaFilter");
  sel.innerHTML = '<option value="">Todas categorias</option>' + opts;

  // Modal form
  var selForm = document.getElementById("cfCategoria");
  selForm.innerHTML = '<option value="">Selecionar...</option>' + opts + '<option value="__nova__" style="font-style:italic">+ Criar nova categoria</option>';
}

function populateFornecedorSelect(){
  var opts = _allFornecedores.slice().sort(function(a,b){
    return (a.nome||"").localeCompare(b.nome||"");
  }).map(function(f){
    return '<option value="'+f.id+'">'+escapeHtml(f.nome)+'</option>';
  }).join("");
  document.getElementById("cfFornecedor").innerHTML = '<option value="">Selecionar fornecedor...</option>' + opts;
}

async function openCompModal(id){
  _editingCompId = id || null;
  var comp = null;
  if(id){ comp = _allComps.find(function(c){ return String(c.id) === String(id); }); }
  // Garantir que fornecedores + categorias estejam carregados e populados
  if(_allFornecedores.length === 0) await loadFornecedores();
  if(_allCategorias.length === 0) await loadCategorias();
  populateFornecedorSelect();
  populateCategoriaSelects();

  document.getElementById("compModalTitle").textContent = comp ? "Editar comprobante" : "Novo comprobante";
  document.getElementById("cfDescricao").value = comp ? (comp.descricao || "") : "";
  document.getElementById("cfFornecedor").value = comp ? (comp.fornecedor_id || "") : "";
  document.getElementById("cfCategoria").value = comp ? (comp.categoria_dre_id || "") : "";
  document.getElementById("cfCentroCusto").value = comp ? (comp.centro_custo || "geral") : "geral";
  document.getElementById("cfCompetencia").value = comp ? (comp.data_competencia || "") : new Date().toISOString().slice(0,10);
  document.getElementById("cfVencimento").value = comp ? (comp.data_vencimento || "") : "";
  document.getElementById("cfValor").value = comp ? (comp.valor_total || "") : "";
  document.getElementById("cfMeio").value = comp ? (comp.meio_pagamento || "") : "";
  document.getElementById("cfObs").value = comp ? (comp.observacoes || "") : "";
  document.getElementById("cfAnexo").value = "";
  var hint = document.getElementById("cfAnexoHint");
  if(comp && comp.anexo_url){
    hint.innerHTML = 'Já existe anexo: <a href="'+comp.anexo_url+'" target="_blank" style="color:var(--ocean);text-decoration:underline">'+escapeHtml(comp.anexo_nome||"ver")+'</a> · substituir?';
  } else {
    hint.textContent = "Opcional · até 10MB";
  }

  var btnAnular = document.getElementById("btnAnularComp");
  btnAnular.style.display = (comp && canAnularComps() && comp.estado !== 'anulado') ? "block" : "none";

  document.getElementById("modalComp").classList.add("open");
}

function closeCompModal(){
  document.getElementById("modalComp").classList.remove("open");
  _editingCompId = null;
}

async function uploadAnexo(file){
  if(!file) return { url: null, nome: null };
  var ext = file.name.split('.').pop().toLowerCase();
  var ts = Date.now();
  var safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  var path = "anexo_" + ts + "_" + safe;
  var url = SB_URL + "/storage/v1/object/comprobantes-anexos/" + encodeURIComponent(path);
  var r = await fetch(url, {
    method: "POST",
    headers: { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY, "x-upsert": "true" },
    body: file
  });
  if(!r.ok){
    console.error("Upload anexo falhou", r.status, await r.text());
    showToast("Falha ao subir anexo");
    return { url: null, nome: file.name };
  }
  var publicUrl = SB_URL + "/storage/v1/object/public/comprobantes-anexos/" + encodeURIComponent(path);
  return { url: publicUrl, nome: file.name };
}

async function saveComp(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }

  var descricao = document.getElementById("cfDescricao").value.trim();
  var fornId    = document.getElementById("cfFornecedor").value;
  var catId     = document.getElementById("cfCategoria").value;
  var centro    = document.getElementById("cfCentroCusto").value;
  var compet    = document.getElementById("cfCompetencia").value;
  var venc      = document.getElementById("cfVencimento").value;
  var valor     = parseFloat(document.getElementById("cfValor").value);
  var meio      = document.getElementById("cfMeio").value;
  var obs       = document.getElementById("cfObs").value.trim();
  var fileInput = document.getElementById("cfAnexo");
  var file      = fileInput.files[0];

  if(!descricao){ showToast("Descrição é obrigatória"); return; }
  if(!fornId){ showToast("Selecione fornecedor"); return; }
  if(!catId || catId === "__nova__"){ showToast("Selecione categoria DRE"); return; }
  if(!compet){ showToast("Data de competência obrigatória"); return; }
  if(!valor || valor <= 0){ showToast("Valor inválido"); return; }
  if(file && file.size > 10 * 1024 * 1024){ showToast("Anexo >10MB"); return; }

  var anexo = { url: null, nome: null };
  if(file){
    showToast("Subindo anexo...");
    anexo = await uploadAnexo(file);
  }

  var payload = {
    descricao: descricao,
    fornecedor_id: Number(fornId),
    categoria_dre_id: Number(catId),
    centro_custo: centro,
    data_competencia: compet,
    data_vencimento: venc || null,
    valor_total: valor,
    meio_pagamento: meio || null,
    observacoes: obs || null,
    updated_at: new Date().toISOString()
  };
  if(anexo.url){
    payload.anexo_url = anexo.url;
    payload.anexo_nome = anexo.nome;
  }
  if(!_editingCompId){
    payload.created_by = currentUser.username || currentUser.email || "system";
  }

  var path = _editingCompId ? "comprobantes?id=eq." + _editingCompId : "comprobantes";
  var method = _editingCompId ? "PATCH" : "POST";
  var r = await api(path, method, payload);
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast(_editingCompId ? "Atualizado ✓" : "Comprobante criado ✓");
  closeCompModal();
  await loadComprobantes();
}

async function anularComp(){
  if(!canAnularComps()){ showToast("Sem permissão"); return; }
  if(!_editingCompId) return;
  var motivo = prompt("Motivo da anulação:");
  if(motivo === null) return;
  var payload = {
    estado: 'anulado',
    anulado_at: new Date().toISOString(),
    anulado_por: currentUser.username || "system",
    anulado_motivo: motivo || "—"
  };
  var r = await api("comprobantes?id=eq." + _editingCompId, "PATCH", payload);
  if(!r){ showToast("Erro"); return; }
  showToast("Comprobante anulado");
  closeCompModal();
  await loadComprobantes();
}

// ── Modal pagamento ──
function openPagamentoModal(compId){
  _pagComp = _allComps.find(function(c){ return String(c.id) === String(compId); });
  if(!_pagComp) return;
  var saldo = Number(_pagComp.valor_total) - Number(_pagComp.valor_pago || 0);
  document.getElementById("pagInfo").innerHTML =
    '<strong>'+escapeHtml(_pagComp.descricao)+'</strong><br>' +
    'Total: '+fmtBRL(_pagComp.valor_total)+' · Pago: '+fmtBRL(_pagComp.valor_pago||0)+'<br>' +
    'Saldo: <strong>'+fmtBRL(saldo)+'</strong>';
  document.getElementById("pfValor").value = saldo.toFixed(2);
  document.getElementById("pfValor").max = saldo;
  document.getElementById("pfData").value = new Date().toISOString().slice(0,10);
  document.getElementById("pfMeio").value = _pagComp.meio_pagamento || "";
  document.getElementById("pfObs").value = "";
  document.getElementById("modalPag").classList.add("open");
}
function closePagamentoModal(){
  document.getElementById("modalPag").classList.remove("open");
  _pagComp = null;
}

async function savePagamento(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  if(!_pagComp) return;
  var valor = parseFloat(document.getElementById("pfValor").value);
  var data = document.getElementById("pfData").value;
  var meio = document.getElementById("pfMeio").value;
  var obs  = document.getElementById("pfObs").value.trim();

  var saldo = Number(_pagComp.valor_total) - Number(_pagComp.valor_pago || 0);
  if(!valor || valor <= 0){ showToast("Valor inválido"); return; }
  if(valor > saldo + 0.01){ showToast("Valor excede saldo"); return; }
  if(!data){ showToast("Data obrigatória"); return; }

  // 1. inserir pagamento (histórico)
  var pay = {
    comprobante_id: _pagComp.id,
    valor: valor,
    data_pagamento: data,
    meio_pagamento: meio || null,
    observacoes: obs || null,
    created_by: currentUser.username || "system"
  };
  var r1 = await api("pagamentos", "POST", pay);
  if(!r1){ showToast("Erro ao registrar"); return; }

  // 2. atualizar comprobante
  var novoPago = Number(_pagComp.valor_pago || 0) + valor;
  var tot = Number(_pagComp.valor_total);
  var novoEstado = (novoPago + 0.01 >= tot) ? 'pago' : 'pago_parcial';
  var patch = {
    valor_pago: novoPago,
    estado: novoEstado,
    updated_at: new Date().toISOString()
  };
  if(novoEstado === 'pago') patch.data_pagamento = data;
  if(meio && !_pagComp.meio_pagamento) patch.meio_pagamento = meio;

  var r2 = await api("comprobantes?id=eq." + _pagComp.id, "PATCH", patch);
  if(!r2){ showToast("Pago registrado mas estado não atualizou"); }
  else { showToast(novoEstado === 'pago' ? "Pago ✓" : "Pagamento parcial registrado ✓"); }
  closePagamentoModal();
  await loadComprobantes();
  // Se estamos na view de Pagos, refrescar também pagamentos
  if(document.getElementById("viewPagos").classList.contains("active")){
    await loadPagamentos();
    populateBandejaFornSelect();
    populateRealFornSelect();
    renderPagAtivo();
  }
}

// ── Modal nova categoria DRE ──
function openCatModal(){
  document.getElementById("catNome").value = "";
  document.getElementById("catGrupo").value = "custo_operacional";
  document.getElementById("modalCat").classList.add("open");
}
function closeCatModal(){
  document.getElementById("modalCat").classList.remove("open");
}
async function saveCategoria(){
  var nome = document.getElementById("catNome").value.trim();
  var grupo = document.getElementById("catGrupo").value;
  if(!nome){ showToast("Nome obrigatório"); return; }
  var payload = { nome: nome, grupo: grupo, ordem: 1000, created_by: currentUser.username || "system" };
  var r = await api("categorias_dre", "POST", payload);
  if(!r){ showToast("Erro (nome duplicado?)"); return; }
  showToast("Categoria criada ✓");
  await loadCategorias();
  populateCategoriaSelects();
  // Pré-selecionar a nova
  var created = Array.isArray(r) ? r[0] : r;
  if(created && created.id){
    document.getElementById("cfCategoria").value = created.id;
  }
  closeCatModal();
}

async function goToComprobantes(){
  showView("viewComprobantes");
  // Garantir que temos fornecedores e categorias em cache
  if(_allFornecedores.length === 0) await loadFornecedores();
  if(_allCategorias.length === 0)  await loadCategorias();
  populateFornecedorSelect();
  populateCategoriaSelects();
  // Default: mês atual
  if(!document.getElementById("compDataIni").value){
    aplicarPeriodoPreset("mes_atual");
  }
  await loadComprobantes();
}

// ── Export Excel de comprobantes (respeita filtros atuais) ──
function exportCompsExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  var list = compsFiltrados();
  if(list.length === 0){ showToast("Sem dados para exportar"); return; }

  var rows = list.map(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    var cat  = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    return {
      "Mês ref.":       c.data_competencia || "",
      "Vencimento":     c.data_vencimento || "",
      "Pagamento":      c.data_pagamento || "",
      "Fornecedor":     forn,
      "Descrição":      c.descricao || "",
      "Categoria":      cat,
      "Centro de custo": CENTRO_LABEL[c.centro_custo] || c.centro_custo || "",
      "Valor total":    Number(c.valor_total) || 0,
      "Valor pago":     Number(c.valor_pago) || 0,
      "Saldo":          Number(c.valor_total||0) - Number(c.valor_pago||0),
      "Estado":         ESTADO_LABEL[c.estado] || c.estado || "",
      "Meio pagamento": MEIO_LABEL[c.meio_pagamento] || c.meio_pagamento || "",
      "Observações":    c.observacoes || ""
    };
  });

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  // Larguras
  ws['!cols'] = [
    {wch:12},{wch:12},{wch:12},{wch:28},{wch:36},{wch:28},{wch:16},
    {wch:12},{wch:12},{wch:12},{wch:12},{wch:14},{wch:30}
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Comprobantes");

  var hoje = new Date().toISOString().slice(0,10);
  var per = getFilterPeriodo();
  var tag = per.ini && per.fim ? (per.ini + "_a_" + per.fim) : hoje;
  XLSX.writeFile(wb, "NORDAPP_Comprobantes_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO CATEGORIAS (Admin)
// ═════════════════════════════════════════════════════════════════════
var _editingCatId = null;
var OUTROS_CAT_ID = null; // cache

function canEditCats(){
  return currentRole === 'master' || currentRole === 'administracao';
}

async function loadCategoriasAll(){
  // Reusa loadCategorias para cache; faz count por categoria
  await loadCategorias();
  // Identifica "Outros"
  var outros = _allCategorias.find(function(c){ return (c.nome || "").toLowerCase() === "outros"; });
  OUTROS_CAT_ID = outros ? outros.id : null;
  // Count comps por categoria
  var countMap = {};
  _allComps.forEach(function(c){
    var k = c.categoria_dre_id;
    if(!k) return;
    countMap[k] = (countMap[k] || 0) + 1;
  });
  renderCategoriasList(countMap);
}

function renderCategoriasList(countMap){
  countMap = countMap || {};
  var el = document.getElementById("catList");
  if(_allCategorias.length === 0){
    el.innerHTML = '<div class="empty">Sem categorias.</div>';
    return;
  }
  // Agrupa por grupo
  var grupos = {};
  _allCategorias.forEach(function(c){
    var g = c.grupo || "outros";
    if(!grupos[g]) grupos[g] = [];
    grupos[g].push(c);
  });
  var ordem = ["receita","custo_operacional","despesa_admin","despesa_financeira","tributos","nao_operacional"];
  var html = "";
  ordem.forEach(function(g){
    if(!grupos[g]) return;
    html += '<div class="cat-group-header">'+(GRUPO_LABEL[g]||g)+'</div>';
    grupos[g].forEach(function(c){
      var cnt = countMap[c.id] || 0;
      html += '<div class="cat-item" data-id="'+c.id+'">' +
                '<div class="cat-item-nome">'+escapeHtml(c.nome)+'</div>' +
                '<div class="cat-item-count">'+cnt+' comp.</div>' +
              '</div>';
    });
  });
  el.innerHTML = html;
  el.querySelectorAll(".cat-item").forEach(function(it){
    it.addEventListener("click", function(){ openCatModal(it.dataset.id); });
  });
  document.getElementById("catSubtitle").textContent = _allCategorias.length + " categorias ativas";
}

function openCatModal(id){
  _editingCatId = id ? Number(id) : null;
  var cat = null;
  if(id){ cat = _allCategorias.find(function(c){ return String(c.id) === String(id); }); }
  document.getElementById("catModalTitle").textContent = cat ? "Editar categoria" : "Nova categoria";
  document.getElementById("catNome").value  = cat ? (cat.nome || "") : "";
  document.getElementById("catGrupo").value = cat ? (cat.grupo || "custo_operacional") : "custo_operacional";
  var btnDel = document.getElementById("btnDeleteCat");
  // Não deixa apagar "Outros" nem se não é master/admin
  var isOutros = cat && (cat.nome || "").toLowerCase() === "outros";
  btnDel.style.display = (cat && canEditCats() && !isOutros) ? "block" : "none";
  document.getElementById("modalCat").classList.add("open");
}
function closeCatModal(){
  document.getElementById("modalCat").classList.remove("open");
  _editingCatId = null;
}

async function saveCategoria(){
  if(!canEditCats()){ showToast("Sem permissão"); return; }
  var nome = document.getElementById("catNome").value.trim();
  var grupo = document.getElementById("catGrupo").value;
  if(!nome){ showToast("Nome obrigatório"); return; }
  var payload = { nome: nome, grupo: grupo };
  var r;
  if(_editingCatId){
    payload.updated_at = new Date().toISOString();
    r = await api("categorias_dre?id=eq." + _editingCatId, "PATCH", payload);
  } else {
    payload.ordem = 1000;
    payload.created_by = currentUser.username || "system";
    r = await api("categorias_dre", "POST", payload);
  }
  if(!r){ showToast("Erro (nome duplicado?)"); return; }
  showToast(_editingCatId ? "Atualizada ✓" : "Categoria criada ✓");
  var created = Array.isArray(r) ? r[0] : r;
  // Se foi criada do modal de comprobante, pré-selecionar
  if(!_editingCatId && created && created.id && document.getElementById("cfCategoria").offsetParent !== null){
    await loadCategorias();
    populateCategoriaSelects();
    document.getElementById("cfCategoria").value = created.id;
  } else {
    await loadCategorias();
    populateCategoriaSelects();
    // Se estamos na view de categorias, re-render
    if(document.getElementById("viewCategorias").classList.contains("active")){
      await loadCategoriasAll();
    }
  }
  closeCatModal();
}

async function deleteCategoria(){
  if(!canEditCats()){ showToast("Sem permissão"); return; }
  if(!_editingCatId) return;
  if(!OUTROS_CAT_ID){
    // Localiza "Outros"
    var outros = _allCategorias.find(function(c){ return (c.nome || "").toLowerCase() === "outros"; });
    if(outros) OUTROS_CAT_ID = outros.id;
  }
  if(!OUTROS_CAT_ID){ showToast("Categoria 'Outros' não existe · crie uma primeiro"); return; }
  if(_editingCatId === OUTROS_CAT_ID){ showToast("Não é possível apagar 'Outros'"); return; }
  if(!confirm("Apagar esta categoria? Os comprobantes passarão para 'Outros'.")) return;

  // 1) Reatribuir comprobantes
  var r1 = await api("comprobantes?categoria_dre_id=eq." + _editingCatId, "PATCH", { categoria_dre_id: OUTROS_CAT_ID });
  if(r1 === null){ showToast("Erro ao reatribuir comprobantes"); return; }
  // 2) Apagar categoria (soft delete via ativo=false seria melhor, mas user pediu apagar)
  var r2 = await api("categorias_dre?id=eq." + _editingCatId, "DELETE");
  if(!r2){
    // Fallback: marcar como inativa
    await api("categorias_dre?id=eq." + _editingCatId, "PATCH", { ativo: false });
  }
  showToast("Categoria apagada ✓");
  closeCatModal();
  await loadCategorias();
  populateCategoriaSelects();
  await loadCategoriasAll();
  // Recarrega comps para refletir
  if(_allComps.length) await loadComprobantes();
}

async function goToCategorias(){
  showView("viewCategorias");
  if(_allComps.length === 0) await loadComprobantes();
  await loadCategoriasAll();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO PAGOS · Bandeja + Realizados + Estado de conta
// ═════════════════════════════════════════════════════════════════════
var _allPagamentos = [];
var _activePagTab = "bandeja";

function getPagPeriodo(){
  return {
    ini: document.getElementById("pagDataIni").value || null,
    fim: document.getElementById("pagDataFim").value || null
  };
}

function aplicarPagPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("pagDataIni").value = ini;
  document.getElementById("pagDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-pag-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.pagPeriodo === preset);
  });
  renderPagAtivo();
}

function switchPagTab(tab){
  _activePagTab = tab;
  document.querySelectorAll(".tab-btn").forEach(function(b){
    b.classList.toggle("active", b.dataset.tab === tab);
  });
  document.querySelectorAll(".tab-pane").forEach(function(p){
    p.classList.toggle("active", p.id === "tab" + tab.charAt(0).toUpperCase() + tab.slice(1));
  });
  renderPagAtivo();
}

function renderPagAtivo(){
  if(_activePagTab === "bandeja") renderBandeja();
  else if(_activePagTab === "realizados") renderRealizados();
  else if(_activePagTab === "conta") renderEstadoConta();
}

// ── Bandeja ──
function diasAteVencimento(iso){
  if(!iso) return null;
  var hoje = new Date(); hoje.setHours(0,0,0,0);
  var venc = new Date(iso + "T00:00:00");
  return Math.floor((venc - hoje) / 86400000);
}
function badgeVencimento(iso){
  var d = diasAteVencimento(iso);
  if(d === null) return '<span class="badge-venc ok">sem vto</span>';
  if(d < 0)  return '<span class="badge-venc vencido">vencido '+Math.abs(d)+'d</span>';
  if(d === 0) return '<span class="badge-venc hoje">vence hoje</span>';
  if(d <= 7) return '<span class="badge-venc semana">em '+d+'d</span>';
  return '<span class="badge-venc ok">em '+d+'d</span>';
}

async function copiarPedidoWhatsApp(){
  // Pega os pendentes/parciais da bandeja (mesma lógica que renderBandeja)
  var per = getPagPeriodo();
  var centro = document.getElementById("bandejaCentroFilter").value;
  var forn = document.getElementById("bandejaFornFilter").value;
  var list = _allComps.filter(function(c){
    if(c.estado !== 'pendente' && c.estado !== 'pago_parcial') return false;
    if(per.ini && (c.data_competencia || "") < per.ini) return false;
    if(per.fim && (c.data_competencia || "") > per.fim) return false;
    if(centro && c.centro_custo !== centro) return false;
    if(forn && String(c.fornecedor_id) !== forn) return false;
    return true;
  });
  if(list.length === 0){ showToast("Sem pendentes para enviar"); return; }

  // Agrupa por urgência
  var vencidos = [], semana = [], prox = [], depois = [], semVto = [];
  list.forEach(function(c){
    var saldo = Number(c.valor_total) - Number(c.valor_pago || 0);
    c._saldo = saldo;
    var d = diasAteVencimento(c.data_vencimento);
    if(d === null) semVto.push(c);
    else if(d < 0) vencidos.push(c);
    else if(d <= 7) semana.push(c);
    else if(d <= 14) prox.push(c);
    else depois.push(c);
  });

  function bloco(titulo, arr){
    if(arr.length === 0) return "";
    var tot = arr.reduce(function(s,c){ return s + c._saldo; }, 0);
    var txt = "\n*" + titulo + "*  _R$ " + tot.toLocaleString('pt-BR', {minimumFractionDigits:2,maximumFractionDigits:2}) + "_\n";
    arr.sort(function(a,b){ return (a.data_vencimento||"9999").localeCompare(b.data_vencimento||"9999"); });
    arr.forEach(function(c){
      var forn = c.fornecedores ? c.fornecedores.nome : "—";
      var venc = c.data_vencimento ? ' · vence ' + fmtDate(c.data_vencimento) : '';
      txt += "• " + forn + " · R$ " + c._saldo.toLocaleString('pt-BR', {minimumFractionDigits:2,maximumFractionDigits:2}) + venc + "\n";
    });
    return txt;
  }

  var total = list.reduce(function(s,c){ return s + c._saldo; }, 0);
  var hoje = new Date().toLocaleDateString('pt-BR');

  var msg = "💼 *Pedido de fundos · " + hoje + "*\n";
  msg += "_" + list.length + " comprobantes · Total R$ " + total.toLocaleString('pt-BR', {minimumFractionDigits:2,maximumFractionDigits:2}) + "_\n";
  msg += bloco("⚠ VENCIDOS", vencidos);
  msg += bloco("📅 Esta semana", semana);
  msg += bloco("📆 Próxima semana", prox);
  msg += bloco("🗓 Depois", depois);
  msg += bloco("❓ Sem vencimento", semVto);

  // Copiar al clipboard
  try {
    await navigator.clipboard.writeText(msg);
    showToast("Copiado ✓ · colá no WhatsApp");
  } catch(e){
    // Fallback: mostrar em prompt
    window.prompt("Copiá este texto e colá no WhatsApp:", msg);
  }
}

// Retiros de utilidades/sócios não são despesas — excluir de Pagos
function isRetiroComp(c){
  if(!c.categorias_dre) return false;
  var n = (c.categorias_dre.nome || "").toLowerCase();
  return n.indexOf("retiro") >= 0 || n.indexOf("retiros sócios") >= 0;
}
function isRetiroPag(p){
  // pag → via embedded comprobantes
  if(!p.comprobantes || !p.comprobantes.categorias_dre) return false;
  var n = (p.comprobantes.categorias_dre.nome || "").toLowerCase();
  return n.indexOf("retiro") >= 0;
}

function renderBandeja(){
  var centro = document.getElementById("bandejaCentroFilter").value;
  var forn = document.getElementById("bandejaFornFilter").value;

  // Pendentes e parciais apenas · SEM filtro de período · SEM retiros de sócios
  var list = _allComps.filter(function(c){
    if(c.estado !== 'pendente' && c.estado !== 'pago_parcial') return false;
    if(isRetiroComp(c)) return false;
    if(centro && c.centro_custo !== centro) return false;
    if(forn && String(c.fornecedor_id) !== forn) return false;
    return true;
  });

  // Ordem por vencimento ASC (sem vto no final)
  list.sort(function(a,b){
    var av = a.data_vencimento || "9999-12-31";
    var bv = b.data_vencimento || "9999-12-31";
    return av.localeCompare(bv);
  });

  // KPIs
  var total = 0, vencidos = 0, semana = 0;
  list.forEach(function(c){
    var saldo = Number(c.valor_total) - Number(c.valor_pago || 0);
    total += saldo;
    var d = diasAteVencimento(c.data_vencimento);
    if(d !== null && d < 0) vencidos += saldo;
    else if(d !== null && d <= 7) semana += saldo;
  });
  document.getElementById("bandejaKpis").innerHTML =
    '<div class="kpi-card"><div class="kpi-label">A pagar</div><div class="kpi-value pendente">'+fmtBRL(total)+'</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Vencidos</div><div class="kpi-value" style="color:#e89a9a">'+fmtBRL(vencidos)+'</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Esta semana</div><div class="kpi-value" style="color:#f0d890">'+fmtBRL(semana)+'</div></div>';

  var el = document.getElementById("bandejaList");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">✓</div>Nada pendente.</div>';
    return;
  }

  var canEdit = canEditComps();
  el.innerHTML = list.map(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    var cat  = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    var saldo = Number(c.valor_total) - Number(c.valor_pago || 0);
    var estado = c.estado;

    var lines = '';
    lines += '<div class="comp-item-line">Vence <b>'+fmtDate(c.data_vencimento)+'</b> '+badgeVencimento(c.data_vencimento)+'</div>';
    lines += '<div class="comp-item-line">Mês ref. <b>'+fmtMesRef(c.data_competencia)+'</b></div>';
    lines += '<div class="comp-item-line valor">'+fmtBRL(saldo)+'</div>';
    if(estado === 'pago_parcial'){
      lines += '<div class="comp-item-line" style="font-size:11px;opacity:0.6">já pago '+fmtBRL(c.valor_pago)+' de '+fmtBRL(c.valor_total)+'</div>';
    }

    var actionsHtml = '';
    if(canEdit){
      actionsHtml = '<div class="comp-item-actions">';
      actionsHtml += '<button class="primary" data-pag="'+c.id+'">💵 Pagar '+fmtBRL(saldo)+'</button>';
      actionsHtml += '<button data-edit="'+c.id+'" title="Editar">✎</button>';
      if(c.anexo_url) actionsHtml += '<button data-anexo="'+c.anexo_url+'" title="Anexo">📎</button>';
      actionsHtml += '</div>';
    }

    return '<div class="comp-item estado-'+estado+'">' +
             '<div class="comp-estado-topright"><span class="chip-estado '+estado+'">'+(ESTADO_LABEL[estado]||estado)+'</span></div>' +
             '<div class="comp-item-title">'+escapeHtml(forn)+'</div>' +
             '<div class="comp-item-sub">'+escapeHtml(c.descricao||"—")+'</div>' +
             '<div class="comp-item-lines">'+lines+'</div>' +
             '<div class="comp-item-chips">' +
               '<span class="chip-centro">'+(CENTRO_LABEL[c.centro_custo]||c.centro_custo)+'</span>' +
               '<span class="chip-categoria">'+escapeHtml(cat)+'</span>' +
             '</div>' +
             actionsHtml +
           '</div>';
  }).join("");

  el.querySelectorAll("[data-pag]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); openPagamentoModal(b.dataset.pag); });
  });
  el.querySelectorAll("[data-edit]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); openCompModal(b.dataset.edit); });
  });
  el.querySelectorAll("[data-anexo]").forEach(function(b){
    b.addEventListener("click", function(e){ e.stopPropagation(); window.open(b.dataset.anexo, "_blank"); });
  });

  document.getElementById("pagosSubtitle").textContent = list.length + " pendente" + (list.length !== 1 ? "s" : "");
}

// ── Realizados ──
async function loadPagamentos(){
  // Inclui categoria do comprobante para poder filtrar retiros
  var q = "pagamentos?select=*,comprobantes(descricao,fornecedor_id,fornecedores(nome),categorias_dre(nome,grupo))&order=data_pagamento.desc&limit=10000";
  var data = await api(q);
  _allPagamentos = data || [];
  return _allPagamentos;
}

function pagamentosFiltrados(){
  var per = getPagPeriodo();
  var meio = document.getElementById("realMeioFilter").value;
  var forn = document.getElementById("realFornFilter").value;
  return _allPagamentos.filter(function(p){
    if(isRetiroPag(p)) return false; // retiros NÃO são pagos
    if(per.ini && (p.data_pagamento || "") < per.ini) return false;
    if(per.fim && (p.data_pagamento || "") > per.fim) return false;
    if(meio && p.meio_pagamento !== meio) return false;
    if(forn){
      var fId = p.comprobantes ? p.comprobantes.fornecedor_id : null;
      if(String(fId) !== forn) return false;
    }
    return true;
  });
}

function renderRealizados(){
  var list = pagamentosFiltrados();
  var total = 0;
  var meiosMap = {};
  list.forEach(function(p){
    total += Number(p.valor) || 0;
    var m = p.meio_pagamento || "outro";
    meiosMap[m] = (meiosMap[m] || 0) + 1;
  });
  var meioTop = "—";
  var topCount = 0;
  Object.keys(meiosMap).forEach(function(k){ if(meiosMap[k] > topCount){ topCount = meiosMap[k]; meioTop = MEIO_LABEL[k] || k; } });

  document.getElementById("realizadosKpis").innerHTML =
    '<div class="kpi-card"><div class="kpi-label">Total pago</div><div class="kpi-value pago">'+fmtBRL(total)+'</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Nº pagos</div><div class="kpi-value">'+list.length+'</div></div>' +
    '<div class="kpi-card"><div class="kpi-label">Meio top</div><div class="kpi-value" style="font-size:12px">'+meioTop+'</div></div>';

  var el = document.getElementById("realizadosList");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">💵</div>Sem pagos no período.</div>';
    return;
  }
  el.innerHTML = list.map(function(p){
    var forn = (p.comprobantes && p.comprobantes.fornecedores) ? p.comprobantes.fornecedores.nome : "—";
    var desc = p.comprobantes ? p.comprobantes.descricao : "";
    var meio = MEIO_LABEL[p.meio_pagamento] || p.meio_pagamento || "—";
    return '<div class="pag-item" data-comp="'+(p.comprobante_id||"")+'">' +
             '<div class="pag-item-head">' +
               '<div class="pag-item-forne">'+escapeHtml(forn)+'</div>' +
               '<div class="pag-item-valor">'+fmtBRL(p.valor)+'</div>' +
             '</div>' +
             (desc ? '<div class="pag-item-desc">'+escapeHtml(desc)+'</div>' : '') +
             '<div class="pag-item-meta">' +
               '<span>'+fmtDate(p.data_pagamento)+'</span>' +
               '<span class="chip-meio">'+meio+'</span>' +
             '</div>' +
           '</div>';
  }).join("");

  el.querySelectorAll("[data-comp]").forEach(function(it){
    it.addEventListener("click", function(){
      var cid = it.dataset.comp;
      if(cid) openCompModal(cid);
    });
  });
}

function renderEstadoConta(){
  var fornId = document.getElementById("contaFornFilter").value;
  var el = document.getElementById("contaBody");

  // Popular selector com fornecedores (una sola vez · idempotente)
  var sel = document.getElementById("contaFornFilter");
  if(sel.options.length <= 1){
    var opts = _allFornecedores.slice().sort(function(a,b){ return (a.nome||"").localeCompare(b.nome||""); })
      .map(function(f){ return '<option value="'+f.id+'">'+escapeHtml(f.nome)+'</option>'; }).join("");
    sel.innerHTML = '<option value="">— Selecione um fornecedor —</option>' + opts;
  }

  if(!fornId){
    // Vista de resumen: fornecedores com saldo pendente
    var fornDebts = {};
    _allComps.forEach(function(c){
      if(c.estado === 'anulado') return;
      if(isRetiroComp(c)) return;
      if(c.estado !== 'pendente' && c.estado !== 'pago_parcial') return;
      var fId = c.fornecedor_id;
      if(!fId) return;
      var saldo = Number(c.valor_total) - Number(c.valor_pago || 0);
      if(!fornDebts[fId]) fornDebts[fId] = { nome: c.fornecedores ? c.fornecedores.nome : '—', total: 0, qtd: 0 };
      fornDebts[fId].total += saldo;
      fornDebts[fId].qtd++;
    });
    var arr = Object.keys(fornDebts).map(function(k){ return { id:k, nome:fornDebts[k].nome, total:fornDebts[k].total, qtd:fornDebts[k].qtd }; })
      .sort(function(a,b){ return b.total - a.total; });

    if(arr.length === 0){
      el.innerHTML = '<div class="empty"><div class="empty-icon">✓</div>Nenhum fornecedor com saldo pendente.</div>';
      return;
    }

    var html = '<div class="field-hint" style="text-align:center;margin-bottom:10px;color:rgba(255,255,255,0.7)">Fornecedores com saldo pendente · <b>'+arr.length+'</b></div>';
    html += '<div class="conta-list">';
    arr.forEach(function(f){
      html += '<div class="conta-card" data-forn="'+f.id+'" style="cursor:pointer">' +
                '<div>' +
                  '<div class="conta-card-meio">'+escapeHtml(f.nome)+'</div>' +
                  '<div class="conta-card-count">'+f.qtd+' comprobante'+(f.qtd!==1?'s':'')+' pendente'+(f.qtd!==1?'s':'')+'</div>' +
                '</div>' +
                '<div class="conta-card-valor" style="color:#b47a0e">'+fmtBRL(f.total)+'</div>' +
              '</div>';
    });
    html += '</div>';
    el.innerHTML = html;
    // Click num fornecedor da lista → seleciona no dropdown
    el.querySelectorAll('[data-forn]').forEach(function(card){
      card.addEventListener('click', function(){
        sel.value = card.dataset.forn;
        renderEstadoConta();
      });
    });
    return;
  }

  // Estado de conta de um fornecedor específico
  var forn = _allFornecedores.find(function(f){ return String(f.id) === String(fornId); });
  var nomeForn = forn ? forn.nome : "—";

  var comps = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    return String(c.fornecedor_id) === String(fornId);
  });
  comps.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });

  var totalGeral = 0, totalPago = 0, totalPendente = 0;
  comps.forEach(function(c){
    totalGeral += Number(c.valor_total) || 0;
    totalPago  += Number(c.valor_pago) || 0;
    if(c.estado === 'pendente' || c.estado === 'pago_parcial'){
      totalPendente += Number(c.valor_total) - Number(c.valor_pago || 0);
    }
  });

  var html = '';
  // KPIs do fornecedor
  html += '<div class="ing-kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">';
  html += '<div class="ing-kpi"><div class="ing-kpi-label">Total faturado</div><div class="ing-kpi-value">'+fmtBRL(totalGeral)+'</div><div class="ing-kpi-sub">'+comps.length+' comp.</div></div>';
  html += '<div class="ing-kpi"><div class="ing-kpi-label">Pago</div><div class="ing-kpi-value" style="color:#a8d8b5">'+fmtBRL(totalPago)+'</div></div>';
  html += '<div class="ing-kpi"><div class="ing-kpi-label">Pendente</div><div class="ing-kpi-value" style="color:#f0d890">'+fmtBRL(totalPendente)+'</div></div>';
  html += '</div>';

  if(comps.length === 0){
    html += '<div class="empty">Sem movimentos com <b>'+escapeHtml(nomeForn)+'</b>.</div>';
    el.innerHTML = html;
    return;
  }

  html += '<div class="ing-table"><div class="ing-table-title">Estado de conta · '+escapeHtml(nomeForn)+'</div>';
  html += '<div class="ing-table-row header"><div>Data · descrição</div><div></div><div></div><div>Valor</div><div>Estado</div></div>';
  comps.forEach(function(c){
    var estado = c.estado || 'pendente';
    var est = ESTADO_LABEL[estado] || estado;
    var color = estado === 'pago' ? '#a8d8b5' : (estado === 'pendente' ? '#f0d890' : '#ddd');
    var dataT = fmtDate(c.data_competencia);
    if(estado === 'pago' && c.data_pagamento) dataT += ' / pago ' + fmtDate(c.data_pagamento);
    html += '<div class="ing-table-row" data-comp="'+c.id+'">' +
      '<div>'+dataT+' · '+escapeHtml((c.descricao||"").slice(0,40))+'</div>' +
      '<div></div><div></div>' +
      '<div>'+fmtMoney(c.valor_total)+'</div>' +
      '<div style="color:'+color+';font-size:11px">'+est+'</div>' +
    '</div>';
  });
  html += '<div class="ing-table-row total"><div>Totais</div><div></div><div></div><div>'+fmtMoney(totalGeral)+'</div><div style="color:#f0d890">'+fmtMoney(totalPendente)+' pend</div></div>';
  html += '</div>';

  el.innerHTML = html;
  el.querySelectorAll('[data-comp]').forEach(function(r){
    r.addEventListener('click', function(){ openCompModal(r.dataset.comp); });
  });
}

function exportPagamentosExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  var list = pagamentosFiltrados();
  if(list.length === 0){ showToast("Sem dados"); return; }
  var rows = list.map(function(p){
    var forn = (p.comprobantes && p.comprobantes.fornecedores) ? p.comprobantes.fornecedores.nome : "—";
    var desc = p.comprobantes ? p.comprobantes.descricao : "";
    return {
      "Data pagamento": p.data_pagamento || "",
      "Fornecedor":     forn,
      "Descrição":      desc,
      "Valor":          Number(p.valor) || 0,
      "Meio":           MEIO_LABEL[p.meio_pagamento] || p.meio_pagamento || "",
      "Banco ref":      p.banco_ref || "",
      "Observações":    p.observacoes || "",
      "Registrado por": p.created_by || ""
    };
  });
  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:14},{wch:28},{wch:36},{wch:12},{wch:16},{wch:14},{wch:30},{wch:14}];
  XLSX.utils.book_append_sheet(wb, ws, "Pagamentos");
  var per = getPagPeriodo();
  var tag = (per.ini && per.fim) ? (per.ini + "_a_" + per.fim) : new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "NORDAPP_Pagamentos_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

function populateBandejaFornSelect(){
  // Ordena alfabético e usa só os que aparecem em comps pendentes
  var seen = {};
  _allComps.forEach(function(c){
    if(c.estado === 'pendente' || c.estado === 'pago_parcial'){
      if(c.fornecedores) seen[c.fornecedor_id] = c.fornecedores.nome;
    }
  });
  var opts = Object.keys(seen).sort(function(a,b){ return (seen[a]||"").localeCompare(seen[b]||""); })
    .map(function(id){ return '<option value="'+id+'">'+escapeHtml(seen[id])+'</option>'; }).join("");
  document.getElementById("bandejaFornFilter").innerHTML = '<option value="">Todos fornecedores</option>' + opts;
}

function populateRealFornSelect(){
  // Fornecedores que aparecem em pagamentos
  var seen = {};
  _allPagamentos.forEach(function(p){
    if(p.comprobantes && p.comprobantes.fornecedores){
      seen[p.comprobantes.fornecedor_id] = p.comprobantes.fornecedores.nome;
    }
  });
  var opts = Object.keys(seen).sort(function(a,b){ return (seen[a]||"").localeCompare(seen[b]||""); })
    .map(function(id){ return '<option value="'+id+'">'+escapeHtml(seen[id])+'</option>'; }).join("");
  document.getElementById("realFornFilter").innerHTML = '<option value="">Todos fornecedores</option>' + opts;
}

async function goToPagos(){
  showView("viewPagos");
  // Garantir dados em cache
  if(_allComps.length === 0) await loadComprobantes();
  await loadPagamentos();
  populateBandejaFornSelect();
  populateRealFornSelect();
  // Default: mês atual
  if(!document.getElementById("pagDataIni").value){
    aplicarPagPeriodoPreset("mes_atual");
  } else {
    renderPagAtivo();
  }
}

// ─── Modal Despesa rápida ───
function openRapidaModal(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  // Popular selects
  var fOpts = _allFornecedores.slice().sort(function(a,b){ return (a.nome||"").localeCompare(b.nome||""); })
    .map(function(f){ return '<option value="'+f.id+'">'+escapeHtml(f.nome)+'</option>'; }).join("");
  document.getElementById("rfFornecedor").innerHTML = '<option value="">Selecionar...</option>' + fOpts;
  var cOpts = _allCategorias.map(function(c){ return '<option value="'+c.id+'">'+escapeHtml(c.nome)+'</option>'; }).join("");
  document.getElementById("rfCategoria").innerHTML = '<option value="">Selecionar...</option>' + cOpts;

  document.getElementById("rfDescricao").value = "";
  document.getElementById("rfValor").value = "";
  document.getElementById("rfData").value = new Date().toISOString().slice(0,10);
  document.getElementById("rfCentroCusto").value = "geral";
  document.getElementById("rfMeio").value = "dinheiro_brl";
  document.getElementById("rfFornecedor").value = "";
  document.getElementById("rfCategoria").value = "";

  document.getElementById("modalRapida").classList.add("open");
}
function closeRapidaModal(){
  document.getElementById("modalRapida").classList.remove("open");
}

async function saveRapida(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  var fornId = document.getElementById("rfFornecedor").value;
  var desc   = document.getElementById("rfDescricao").value.trim();
  var valor  = parseFloat(document.getElementById("rfValor").value);
  var data   = document.getElementById("rfData").value;
  var catId  = document.getElementById("rfCategoria").value;
  var centro = document.getElementById("rfCentroCusto").value;
  var meio   = document.getElementById("rfMeio").value;

  if(!fornId){ showToast("Selecione fornecedor"); return; }
  if(!desc){ showToast("Descrição obrigatória"); return; }
  if(!valor || valor <= 0){ showToast("Valor inválido"); return; }
  if(!data){ showToast("Data obrigatória"); return; }
  if(!catId){ showToast("Selecione categoria"); return; }
  if(!meio){ showToast("Selecione meio"); return; }

  var now = new Date().toISOString();
  // 1) Criar comprobante já pago
  var compPayload = {
    descricao: desc,
    fornecedor_id: Number(fornId),
    categoria_dre_id: Number(catId),
    centro_custo: centro,
    data_competencia: data,
    data_pagamento: data,
    valor_total: valor,
    valor_pago: valor,
    estado: 'pago',
    meio_pagamento: meio,
    observacoes: '[Despesa rápida]',
    created_by: currentUser.username || "system",
    updated_at: now
  };
  var created = await api("comprobantes", "POST", compPayload);
  if(!created){ showToast("Erro ao criar comprobante"); return; }
  var compRow = Array.isArray(created) ? created[0] : created;

  // 2) Registrar pagamento no histórico
  if(compRow && compRow.id){
    await api("pagamentos", "POST", {
      comprobante_id: compRow.id,
      valor: valor,
      data_pagamento: data,
      meio_pagamento: meio,
      observacoes: '[Despesa rápida]',
      created_by: currentUser.username || "system"
    });
  }

  // Se há um movimento esperando conciliação, concilia com o novo comprobante
  if(_pendingConcMov && compRow && compRow.id){
    var movId = _pendingConcMov.id;
    await api("movimentos_bancarios?id=eq." + movId, "PATCH", {
      comprobante_id: compRow.id,
      conciliado: true,
      conciliado_at: new Date().toISOString(),
      conciliado_por: currentUser.username || "system"
    });
    _pendingConcMov = null;
    showToast("Comprobante criado e conciliado ✓");
    closeRapidaModal();
    await loadComprobantes();
    if(document.getElementById("viewConciliacao").classList.contains("active")){
      await loadMovimentos();
      renderConciliacao();
    }
    return;
  }

  showToast("Despesa registrada ✓");
  closeRapidaModal();
  // Refresh ativo
  await loadComprobantes();
  if(document.getElementById("viewPagos").classList.contains("active")){
    await loadPagamentos();
    populateBandejaFornSelect();
    populateRealFornSelect();
    renderPagAtivo();
  }
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO PAINEL DE RESULTADOS (DRE)
// ═════════════════════════════════════════════════════════════════════
var _dreMes = null; // {y, m}  m é 0-indexed
var _dreReservasCache = null;
var _dreReservasSchema = null; // {campoData, campoValor, campoStatus}

function dreFirstDay(y, m){ return new Date(y, m, 1).toISOString().slice(0,10); }
function dreLastDay(y, m){ return new Date(y, m+1, 0).toISOString().slice(0,10); }
function dreMesLabel(y, m){
  var s = new Date(y, m, 1).toLocaleDateString('pt-BR', { month:'long', year:'numeric' });
  // Capitalizar só o mês, deixar " de " em minúscula
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function dreGoMes(delta){
  var y = _dreMes.y, m = _dreMes.m + delta;
  while(m < 0){ y--; m += 12; }
  while(m > 11){ y++; m -= 12; }
  _dreMes = { y: y, m: m };
  renderDRE();
}

// Schema reservas hardcodado (confirmado 2026-11-24)
// Mês de competência = mês do checkin
async function loadReservasDRE(){
  var data = await api("nordapp_reservas?select=id,checkin,checkout,apto,canal,total,adic_valor,svc_cozinheira,svc_early_checkin,svc_late_checkout,svc_outros_valor,devolucao,status&limit=5000");
  return { ok: !!data, rows: data || [] };
}

function reservaReceitaPrincipal(r){
  return Number(r.total) || 0;
}
function reservaReceitaAdicional(r){
  return (Number(r.adic_valor)||0)
       + (Number(r.svc_cozinheira)||0)
       + (Number(r.svc_early_checkin)||0)
       + (Number(r.svc_late_checkout)||0)
       + (Number(r.svc_outros_valor)||0);
}
function reservaDevolucao(r){
  return Number(r.devolucao) || 0;
}

function filtrarReservasNoMes(rows, y, m){
  var ini = dreFirstDay(y, m);
  var fim = dreLastDay(y, m);
  return rows.filter(function(r){
    if(!r.checkin) return false;
    var ds = String(r.checkin).slice(0, 10);
    if(ds < ini || ds > fim) return false;
    var st = String(r.status || "").toLowerCase();
    if(st === 'cancelada' || st === 'cancelado' || st === 'canceled' || st === 'cancel') return false;
    return true;
  });
}

// Agrupa despesas do mês (data_competencia) por categoria e grupo
function agruparDespesasMes(y, m, incluirConsorcio){
  var ini = dreFirstDay(y, m);
  var fim = dreLastDay(y, m);
  // Regra: só entra no DRE o que foi efetivamente pago (ou parcialmente pago)
  // Pendentes NÃO impactam o resultado.
  var list = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(c.estado === 'pendente') return false; // pendente não entra no EERR
    if(!c.data_competencia) return false;
    if(c.data_competencia < ini || c.data_competencia > fim) return false;
    if(!incluirConsorcio && c.centro_custo === 'consorcio') return false;
    return true;
  });

  // Map: grupo -> categoria_nome -> soma
  // Para parciais usamos valor_pago (só o efetivamente pago).
  // Para 'pago' usamos valor_total (= valor_pago neste caso).
  var grupos = {};
  list.forEach(function(c){
    var catNome = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    var grupo = c.categorias_dre ? c.categorias_dre.grupo : "nao_operacional";
    var valor = (c.estado === 'pago_parcial')
      ? (Number(c.valor_pago) || 0)
      : (Number(c.valor_total) || 0);
    if(valor === 0) return;
    if(!grupos[grupo]) grupos[grupo] = {};
    if(!grupos[grupo][catNome]) grupos[grupo][catNome] = 0;
    grupos[grupo][catNome] += valor;
  });
  return grupos;
}

// Formato compacto brl (sin R$ repetitivo, visible en tabla)
function fmtMoney(v){
  var n = Number(v) || 0;
  var abs = Math.abs(n);
  var str = abs.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return (n < 0 ? '−' : '') + str;
}
function fmtPct(v, base){
  if(!base || base === 0) return '—';
  var p = (v / base) * 100;
  return p.toFixed(1) + '%';
}

// Renderiza uma seção com header colorido + linhas + opcional subitems
function dreRenderSec(cfg, dados, base, subitemsMap, totalAnt){
  // dados: { "nome categoria": valor, ... }
  // subitemsMap (opcional): { "nome categoria": [{label, valor}, ...] }
  // totalAnt (opcional): total do mês anterior para esta seção · habilita badge
  if(!dados || Object.keys(dados).length === 0) return "";
  var total = 0;
  Object.keys(dados).forEach(function(k){ total += dados[k]; });
  var sinal = cfg.sinal || '−';
  var varHtml = "";
  if(totalAnt !== undefined && totalAnt !== null){
    varHtml = ' ' + dreVarBadge(total, totalAnt);
  }
  var html = '<div class="dre-sec-head '+cfg.cls+'">' +
               '<div class="sh-label">'+sinal+' '+cfg.titulo+varHtml+'</div>' +
               '<div class="sh-valor">'+fmtMoney(total)+'</div>' +
               '<div class="sh-pct">'+fmtPct(total, base)+'</div>' +
             '</div>';
  Object.keys(dados).sort(function(a,b){ return dados[b] - dados[a]; }).forEach(function(k){
    // k pode ter sufixo (comprobante) ou (não-hosp.) — extrair nome base
    var kBase = k.replace(/\s*\(comprobante\)$/, '').replace(/\s*\(não-hosp\.\)$/, '');
    html += '<div class="dre-row" data-cat="'+escapeHtml(kBase)+'">' +
              '<div class="r-label">'+escapeHtml(k)+'</div>' +
              '<div class="r-valor">'+fmtMoney(dados[k])+'</div>' +
              '<div class="r-pct">'+fmtPct(dados[k], base)+'</div>' +
            '</div>';
    if(subitemsMap && subitemsMap[k]){
      subitemsMap[k].forEach(function(s){
        html += '<div class="dre-row sub">' +
                  '<div class="r-label">'+escapeHtml(s.label)+'</div>' +
                  '<div class="r-valor">'+fmtMoney(s.valor)+'</div>' +
                  '<div class="r-pct">'+fmtPct(s.valor, base)+'</div>' +
                '</div>';
      });
    }
  });
  return html;
}

function dreTotalRow(cls, label, valor, baseMargem, cssExtra, valorAnt){
  var varHtml = "";
  if(valorAnt !== undefined && valorAnt !== null){
    varHtml = ' ' + dreVarBadge(valor, valorAnt);
  }
  return '<div class="dre-total-row '+cls+(cssExtra?' '+cssExtra:'')+'">' +
           '<div class="t-label">'+label+varHtml+'</div>' +
           '<div class="t-valor">'+fmtMoney(valor)+'</div>' +
           '<div class="t-pct">'+fmtPct(valor, baseMargem)+'</div>' +
         '</div>';
}

function dreVarBadge(atual, ant){
  if(!ant || ant === 0){
    if(!atual) return '<span class="dre-var flat">—</span>';
    return '<span class="dre-var up">novo</span>';
  }
  var pct = ((atual - ant) / Math.abs(ant)) * 100;
  var cls = Math.abs(pct) < 0.5 ? 'flat' : (pct >= 0 ? 'up' : 'down');
  var sign = pct > 0 ? '+' : '';
  return '<span class="dre-var '+cls+'">'+sign+pct.toFixed(0)+'%</span>';
}

async function renderDRE(){
  if(!_dreMes){
    var hoje = new Date();
    _dreMes = { y: hoje.getFullYear(), m: hoje.getMonth() };
  }
  var incluirConsorcio = document.getElementById("dreIncluirConsorcio").checked;
  document.getElementById("dreMesAtual").textContent = dreMesLabel(_dreMes.y, _dreMes.m);
  document.getElementById("dreSubtitle").textContent = incluirConsorcio ? "Consolidado + Consórcio · só pagos" : "Nordestina (sem Consórcio) · só pagos";

  var el = document.getElementById("dreBody");
  el.innerHTML = '<div class="loading">Carregando...</div>';

  // Despesas (já em cache)
  if(_allComps.length === 0) await loadComprobantes();
  if(_allCategorias.length === 0) await loadCategorias();

  // Reservas
  var reservasResult = await loadReservasDRE();

  var y = _dreMes.y, m = _dreMes.m;
  var grupos = agruparDespesasMes(y, m, incluirConsorcio);

  // Receitas de reservas (mês de competência = mês do checkin)
  var receitasHospedagem = 0;
  var receitasAdicionais = 0;
  var devolucoes = 0;
  var receitasCanalBreakdown = {};
  var warningHtml = "";

  if(!reservasResult.ok){
    warningHtml = '<div class="dre-warning">⚠ Não consegui ler a tabela <b>reservas</b>. Verificar RLS / permissões.</div>';
  } else {
    var rsvMes = filtrarReservasNoMes(reservasResult.rows, y, m);
    rsvMes.forEach(function(r){
      var vp = reservaReceitaPrincipal(r);
      var va = reservaReceitaAdicional(r);
      var vd = reservaDevolucao(r);
      receitasHospedagem += vp;
      receitasAdicionais += va;
      devolucoes += vd;
      var c = (r.canal || "Direta").trim() || "Direta";
      receitasCanalBreakdown[c] = (receitasCanalBreakdown[c] || 0) + vp;
    });
  }
  var receitaReservas = receitasHospedagem + receitasAdicionais - devolucoes;

  // Sumar por grupo
  function somarGrupo(g){ var s = 0; if(grupos[g]) Object.keys(grupos[g]).forEach(function(k){ s += grupos[g][k]; }); return s; }

  var custoOp   = somarGrupo('custo_operacional');
  var despAdm   = somarGrupo('despesa_admin');
  var tributos  = somarGrupo('tributos');
  var despFin   = somarGrupo('despesa_financeira');
  var naoOp     = somarGrupo('nao_operacional');
  var receitasExtra = somarGrupo('receita'); // caso tenham classificado receitas em comprobantes

  var receitasTotal = receitaReservas + receitasExtra;
  var resultadoOp   = receitasTotal - custoOp;
  var ebitda        = resultadoOp - despAdm - tributos;
  var resultadoLiq  = ebitda - despFin - naoOp;

  // Base para % = receita total
  var base = receitasTotal;

  var html = warningHtml;

  // Tabela principal
  html += '<div class="dre-table">';
  html += '<div class="dre-colheader"><div>Conta</div><div>R$</div><div>%</div></div>';

  // RECEITAS
  if(receitasTotal > 0){
    var receitaDados = {};
    var receitaSubs = {};
    if(receitasHospedagem > 0){
      receitaDados["Hospedagem"] = receitasHospedagem;
      var subs = [];
      Object.keys(receitasCanalBreakdown).sort(function(a,b){ return receitasCanalBreakdown[b]-receitasCanalBreakdown[a]; }).forEach(function(c){
        subs.push({ label: c, valor: receitasCanalBreakdown[c] });
      });
      receitaSubs["Hospedagem"] = subs;
    }
    if(receitasAdicionais > 0) receitaDados["Serviços adicionais"] = receitasAdicionais;
    if(devolucoes > 0)         receitaDados["(−) Devoluções"] = -devolucoes;
    if(grupos.receita){
      Object.keys(grupos.receita).forEach(function(k){
        receitaDados[k + " (comprobante)"] = grupos.receita[k];
      });
    }
    html += dreRenderSec({ cls:'sec-receita', titulo:'Receitas', sinal:'+' }, receitaDados, base, receitaSubs, totAnt ? totAnt.receita : undefined);
  } else if(reservasResult.ok){
    html += '<div class="dre-warning">Nenhuma receita em '+dreMesLabel(y,m)+'. Confira se há reservas com check-in neste mês (status ≠ cancelada).</div>';
  }

  // Comparativo com mês anterior (opcional)
  var comparar = document.getElementById("dreComparar").checked;
  var totAnt = null;
  var custoOpAnt, despAdmAnt, tributosAnt, despFinAnt, naoOpAnt;
  if(comparar){
    var ym = _dreMes.y, mm = _dreMes.m - 1;
    if(mm < 0){ mm = 11; ym--; }
    var gruposAnt = agruparDespesasMes(ym, mm, incluirConsorcio);
    function sgAnt(g){ var s = 0; if(gruposAnt[g]) Object.keys(gruposAnt[g]).forEach(function(k){ s += gruposAnt[g][k]; }); return s; }
    custoOpAnt = sgAnt('custo_operacional');
    despAdmAnt = sgAnt('despesa_admin');
    tributosAnt = sgAnt('tributos');
    despFinAnt = sgAnt('despesa_financeira');
    naoOpAnt = sgAnt('nao_operacional');
    // Receitas do mês anterior
    var receitaAnt = 0;
    if(reservasResult.ok){
      var rsvAnt = filtrarReservasNoMes(reservasResult.rows, ym, mm);
      rsvAnt.forEach(function(r){ receitaAnt += reservaReceitaPrincipal(r) + reservaReceitaAdicional(r) - reservaDevolucao(r); });
    }
    receitaAnt += sgAnt('receita');
    var opAnt = receitaAnt - custoOpAnt;
    var ebitdaAnt = opAnt - despAdmAnt - tributosAnt;
    var liqAnt = ebitdaAnt - despFinAnt - naoOpAnt;
    totAnt = { receita: receitaAnt, op: opAnt, ebitda: ebitdaAnt, liq: liqAnt };
  }

  // CUSTO OP
  html += dreRenderSec({ cls:'sec-custo-op', titulo:'Custo operacional' }, grupos.custo_operacional, base, null, comparar ? custoOpAnt : undefined);
  // Resultado operacional bruto
  html += dreTotalRow('tot-bruto', 'Resultado operacional bruto', resultadoOp, base, '', totAnt ? totAnt.op : undefined);

  // ADM
  html += dreRenderSec({ cls:'sec-despesa-admin', titulo:'Despesas administrativas' }, grupos.despesa_admin, base, null, comparar ? despAdmAnt : undefined);
  // TRIBUTOS
  html += dreRenderSec({ cls:'sec-tributos', titulo:'Tributos' }, grupos.tributos, base, null, comparar ? tributosAnt : undefined);
  // EBITDA
  html += dreTotalRow('tot-ebitda', 'EBITDA', ebitda, base, '', totAnt ? totAnt.ebitda : undefined);

  // FINANCEIRAS
  html += dreRenderSec({ cls:'sec-despesa-fin', titulo:'Despesas financeiras' }, grupos.despesa_financeira, base, null, comparar ? despFinAnt : undefined);
  // NÃO OP
  html += dreRenderSec({ cls:'sec-nao-op', titulo:'Não operacional' }, grupos.nao_operacional, base, null, comparar ? naoOpAnt : undefined);
  // LÍQUIDO
  html += dreTotalRow('tot-liquido', 'Resultado líquido', resultadoLiq, base, resultadoLiq < 0 ? 'negativo' : '', totAnt ? totAnt.liq : undefined);

  html += '</div>'; // .dre-table

  // Fórmula
  html += '<div class="dre-formula">Resultado líquido = Receitas − Custo op. − Despesas adm. − Tributos − Financeiras − Não op.</div>';

  if(receitasTotal === 0 && Object.keys(grupos).length === 0){
    el.innerHTML = warningHtml + '<div class="empty"><div class="empty-icon">📊</div>Sem movimento em '+dreMesLabel(y,m)+'.</div>';
    return;
  }
  el.innerHTML = html;

  // Drill-down: click em linha de categoria abre modal com comprobantes
  el.querySelectorAll(".dre-row[data-cat]").forEach(function(row){
    row.addEventListener("click", function(){
      abrirDrilldownDRE(row.dataset.cat);
    });
  });
}

// ── Drill-down modal ──
function abrirDrilldownDRE(catNome){
  var ini = dreFirstDay(_dreMes.y, _dreMes.m);
  var fim = dreLastDay(_dreMes.y, _dreMes.m);
  var incluirConsorcio = document.getElementById("dreIncluirConsorcio").checked;

  var list = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.data_competencia) return false;
    if(c.data_competencia < ini || c.data_competencia > fim) return false;
    if(!incluirConsorcio && c.centro_custo === 'consorcio') return false;
    var cat = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    return cat === catNome;
  });
  list.sort(function(a,b){ return Number(b.valor_total) - Number(a.valor_total); });

  var total = 0;
  list.forEach(function(c){ total += Number(c.valor_total) || 0; });

  document.getElementById("drillTitle").textContent = catNome;
  document.getElementById("drillInfo").textContent = dreMesLabel(_dreMes.y, _dreMes.m) + " · " + list.length + " comprobante" + (list.length !== 1 ? "s" : "");

  var html = "";
  if(list.length === 0){
    html = '<div class="empty"><div class="empty-icon">🧾</div>Nenhum comprobante.</div>';
  } else {
    html = list.map(function(c){
      var forn = c.fornecedores ? c.fornecedores.nome : "—";
      return '<div class="drill-row" data-comp="'+c.id+'">' +
               '<div class="drill-data">'+fmtDate(c.data_competencia)+'</div>' +
               '<div class="drill-desc">'+escapeHtml(c.descricao||"—")+'<span class="forne">'+escapeHtml(forn)+'</span></div>' +
               '<div class="drill-valor">'+fmtBRL(c.valor_total)+'</div>' +
             '</div>';
    }).join("");
    html += '<div class="drill-total"><span>Total</span><span>'+fmtBRL(total)+'</span></div>';
  }
  document.getElementById("drillList").innerHTML = html;

  // Click em um comprobante abre o modal de edição
  document.getElementById("drillList").querySelectorAll("[data-comp]").forEach(function(r){
    r.addEventListener("click", function(){
      closeDrillModal();
      openCompModal(r.dataset.comp);
    });
  });

  document.getElementById("modalDrill").classList.add("open");
}
function closeDrillModal(){
  document.getElementById("modalDrill").classList.remove("open");
}

async function exportDREExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  if(!_dreMes){ showToast("Selecione um mês"); return; }
  var incluirConsorcio = document.getElementById("dreIncluirConsorcio").checked;
  var y = _dreMes.y, m = _dreMes.m;
  var grupos = agruparDespesasMes(y, m, incluirConsorcio);

  // Receitas de reservas
  var rsvRes = await loadReservasDRE();
  var rhosp = 0, radd = 0, rdev = 0, canalMap = {};
  if(rsvRes.ok){
    var rsvMes = filtrarReservasNoMes(rsvRes.rows, y, m);
    rsvMes.forEach(function(r){
      rhosp += reservaReceitaPrincipal(r);
      radd  += reservaReceitaAdicional(r);
      rdev  += reservaDevolucao(r);
      var c = (r.canal || "Direta").trim() || "Direta";
      canalMap[c] = (canalMap[c] || 0) + reservaReceitaPrincipal(r);
    });
  }

  var rows = [];
  function addGrupo(label, g){
    if(!g) return;
    rows.push({ Linha: label, Valor: null });
    Object.keys(g).sort(function(a,b){ return g[b]-g[a]; }).forEach(function(k){
      rows.push({ Linha: "  " + k, Valor: g[k] });
    });
    var s = 0; Object.keys(g).forEach(function(k){ s += g[k]; });
    rows.push({ Linha: label + " · Total", Valor: s });
    rows.push({});
  }
  // Receitas
  rows.push({ Linha: "RECEITAS", Valor: null });
  rows.push({ Linha: "  Hospedagem", Valor: rhosp });
  Object.keys(canalMap).sort(function(a,b){ return canalMap[b]-canalMap[a]; }).forEach(function(c){
    rows.push({ Linha: "    · " + c, Valor: canalMap[c] });
  });
  if(radd > 0) rows.push({ Linha: "  Serviços adicionais", Valor: radd });
  if(rdev > 0) rows.push({ Linha: "  (−) Devoluções", Valor: -rdev });
  if(grupos.receita){ Object.keys(grupos.receita).forEach(function(k){ rows.push({ Linha: "  " + k + " (comprobante)", Valor: grupos.receita[k] }); }); }
  var recExtra = 0; if(grupos.receita) Object.keys(grupos.receita).forEach(function(k){ recExtra += grupos.receita[k]; });
  rows.push({ Linha: "RECEITAS · Total", Valor: rhosp + radd - rdev + recExtra });
  rows.push({});

  addGrupo("CUSTO OPERACIONAL", grupos.custo_operacional);
  addGrupo("DESPESAS ADMINISTRATIVAS", grupos.despesa_admin);
  addGrupo("TRIBUTOS", grupos.tributos);
  addGrupo("DESPESAS FINANCEIRAS", grupos.despesa_financeira);
  addGrupo("NÃO OPERACIONAL", grupos.nao_operacional);

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:40},{wch:16}];
  var sheetName = "DRE_" + y + "_" + String(m+1).padStart(2,"0");
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, "NORDAPP_" + sheetName + ".xlsx");
  showToast("Excel baixado ✓");
}

async function goToDRE(){
  showView("viewDRE");
  if(!_dreMes){
    var hoje = new Date();
    _dreMes = { y: hoje.getFullYear(), m: hoje.getMonth() };
  }
  if(_allComps.length === 0) await loadComprobantes();
  renderDRE();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO REPORTE DE INGRESOS
// ═════════════════════════════════════════════════════════════════════
var UNIDADES_TOTAL = 9; // 8 lofts ativos + Casa Nordestina (editável · ler de app_config no futuro)
var _ingReservas = null;

function getIngPeriodo(){
  return {
    ini: document.getElementById("ingDataIni").value || null,
    fim: document.getElementById("ingDataFim").value || null
  };
}

function aplicarIngPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("ingDataIni").value = ini;
  document.getElementById("ingDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-ing-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.ingPeriodo === preset);
  });
  renderIngresos();
}

function noitesEntre(d1, d2){
  // noites = diff em dias
  var a = new Date(d1 + "T00:00:00");
  var b = new Date(d2 + "T00:00:00");
  return Math.round((b - a) / 86400000);
}
function diasEntre(d1, d2){
  // dias incluindo ambos
  return noitesEntre(d1, d2) + 1;
}

function reservaReceita(r){
  return reservaReceitaPrincipal(r) + reservaReceitaAdicional(r) - reservaDevolucao(r);
}

function filtrarIngReservasNoPeriodo(rows, per){
  // Usa checkin como ancla
  return rows.filter(function(r){
    if(!r.checkin) return false;
    var ck = String(r.checkin).slice(0,10);
    if(per.ini && ck < per.ini) return false;
    if(per.fim && ck > per.fim) return false;
    var st = String(r.status || "").toLowerCase();
    if(st.indexOf("cancel") >= 0) return false;
    return true;
  });
}

async function renderIngresos(){
  var per = getIngPeriodo();
  var el = document.getElementById("ingBody");

  // Cache reservas (usa mesma função do DRE)
  var rsvRes = await loadReservasDRE();
  if(!rsvRes.ok){
    el.innerHTML = '<div class="dre-warning">⚠ Não consegui ler reservas.</div>';
    return;
  }
  _ingReservas = rsvRes.rows;

  var list = filtrarIngReservasNoPeriodo(_ingReservas, per);

  // KPIs
  var receita = 0;
  var noitesOcupadas = 0;
  var hospedesCount = 0;

  list.forEach(function(r){
    receita += reservaReceita(r);
    if(r.checkin && r.checkout){
      var n = noitesEntre(r.checkin, r.checkout);
      if(n > 0) noitesOcupadas += n;
    }
    // hospedes aproximado
    // fica fora por enquanto (seria bom somar adultos+criancas)
  });

  // Noites disponíveis = unidades × dias do período
  var diasPeriodo = 0;
  if(per.ini && per.fim){
    diasPeriodo = diasEntre(per.ini, per.fim);
  }
  var noitesDisponiveis = diasPeriodo * UNIDADES_TOTAL;
  var ocupacao = noitesDisponiveis > 0 ? (noitesOcupadas / noitesDisponiveis) * 100 : 0;
  var ticketMedio = list.length > 0 ? receita / list.length : 0;
  var noiteMedia  = noitesOcupadas > 0 ? receita / noitesOcupadas : 0;

  var kpisEl = document.getElementById("ingKpis");
  kpisEl.innerHTML =
    '<div class="ing-kpi hero span2">' +
      '<div class="ing-kpi-label">Receita bruta</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(receita)+'</div>' +
      '<div class="ing-kpi-sub">'+list.length+' reserva'+(list.length!==1?'s':'')+' · '+noitesOcupadas+' noites</div>' +
    '</div>' +
    '<div class="ing-kpi">' +
      '<div class="ing-kpi-label">Ticket médio</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(ticketMedio)+'</div>' +
      '<div class="ing-kpi-sub">por reserva</div>' +
    '</div>' +
    '<div class="ing-kpi">' +
      '<div class="ing-kpi-label">Diária média</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(noiteMedia)+'</div>' +
      '<div class="ing-kpi-sub">por noite</div>' +
    '</div>' +
    '<div class="ing-kpi span2">' +
      '<div class="ing-kpi-label">Ocupação</div>' +
      '<div class="ing-kpi-value">'+ocupacao.toFixed(1)+'%</div>' +
      '<div class="ing-kpi-sub">'+noitesOcupadas+' / '+noitesDisponiveis+' noites · '+UNIDADES_TOTAL+' unidades</div>' +
      '<div class="ing-ocup-bar"><div class="ing-ocup-bar-fill" style="width:'+Math.min(100,ocupacao).toFixed(1)+'%"></div></div>' +
    '</div>';

  // ── Outros serviços (receitas em comprobantes, exceto Hospedagem) ──
  if(_allComps.length === 0) await loadComprobantes();
  var outrosList = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return false;
    if(c.categorias_dre.grupo !== 'receita') return false;
    var nome = (c.categorias_dre.nome || "").toLowerCase();
    if(nome.indexOf("hospedagem") >= 0) return false; // já coberto por reservas
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    return true;
  });
  // Agrupa por categoria
  var outrosPorCategoria = {};
  var outrosTotal = 0;
  outrosList.forEach(function(c){
    var cat = c.categorias_dre.nome;
    outrosPorCategoria[cat] = (outrosPorCategoria[cat] || 0) + (Number(c.valor_total) || 0);
    outrosTotal += Number(c.valor_total) || 0;
  });

  // Receita total agora inclui Outros serviços
  var receitaTotalGeral = receita + outrosTotal;

  // Atualizar hero KPI com receita + outros (mantem ticket/diária só hospedagem)
  document.getElementById("ingKpis").querySelector(".ing-kpi.hero .ing-kpi-value").innerHTML = fmtBRL(receitaTotalGeral);
  var heroSub = list.length + ' reserva'+(list.length!==1?'s':'')+' · '+noitesOcupadas+' noites';
  if(outrosTotal > 0) heroSub += ' · <span style="color:var(--ocean-mid);font-weight:600">+ '+outrosList.length+' outros</span>';
  document.getElementById("ingKpis").querySelector(".ing-kpi.hero .ing-kpi-sub").innerHTML = heroSub;

  // Breakdown por canal (hospedagem)
  var canalMap = {};
  list.forEach(function(r){
    var c = (r.canal || "Direta").trim() || "Direta";
    if(!canalMap[c]) canalMap[c] = { reservas: 0, noites: 0, receita: 0 };
    canalMap[c].reservas++;
    if(r.checkin && r.checkout){
      var n = noitesEntre(r.checkin, r.checkout);
      if(n > 0) canalMap[c].noites += n;
    }
    canalMap[c].receita += reservaReceita(r);
  });
  var canalArr = Object.keys(canalMap).map(function(k){ return { canal:k, ...canalMap[k] }; })
    .sort(function(a,b){ return b.receita - a.receita; });

  var canalHtml = '<div class="ing-table">' +
    '<div class="ing-table-title">Por canal</div>' +
    '<div class="ing-table-row header">' +
      '<div>Canal</div><div>Rsv</div><div>Noites</div><div>Receita</div><div>%</div>' +
    '</div>';
  canalArr.forEach(function(c){
    var pct = receitaTotalGeral > 0 ? (c.receita / receitaTotalGeral) * 100 : 0;
    canalHtml += '<div class="ing-table-row">' +
      '<div>'+escapeHtml(c.canal)+'</div>' +
      '<div>'+c.reservas+'</div>' +
      '<div>'+c.noites+'</div>' +
      '<div>'+fmtMoney(c.receita)+'</div>' +
      '<div>'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  // Linha(s) Outros serviços
  Object.keys(outrosPorCategoria).sort(function(a,b){ return outrosPorCategoria[b]-outrosPorCategoria[a]; }).forEach(function(cat){
    var pct = receitaTotalGeral > 0 ? (outrosPorCategoria[cat] / receitaTotalGeral) * 100 : 0;
    canalHtml += '<div class="ing-table-row" style="color:rgba(240,216,144,0.95)">' +
      '<div>'+escapeHtml(cat)+' <span style="font-size:10px;opacity:0.7">(não-hosp.)</span></div>' +
      '<div>—</div>' +
      '<div>—</div>' +
      '<div>'+fmtMoney(outrosPorCategoria[cat])+'</div>' +
      '<div>'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  canalHtml += '<div class="ing-table-row total">' +
    '<div>Total</div><div>'+list.length+'</div><div>'+noitesOcupadas+'</div><div>'+fmtMoney(receitaTotalGeral)+'</div><div>100%</div>' +
  '</div></div>';

  // Breakdown por unidade (usa mesmo cache de reservas)
  var aptoMap = {};
  list.forEach(function(r){
    var ap = (r.apto || "—").trim() || "—";
    if(!aptoMap[ap]) aptoMap[ap] = { reservas: 0, noites: 0, receita: 0 };
    aptoMap[ap].reservas++;
    if(r.checkin && r.checkout){
      var n = noitesEntre(r.checkin, r.checkout);
      if(n > 0) aptoMap[ap].noites += n;
    }
    aptoMap[ap].receita += reservaReceita(r);
  });
  var aptoArr = Object.keys(aptoMap).map(function(k){ return { apto:k, ...aptoMap[k] }; })
    .sort(function(a,b){ return b.receita - a.receita; });

  var aptoHtml = '<div class="ing-table">' +
    '<div class="ing-table-title">Por unidade</div>' +
    '<div class="ing-table-row header">' +
      '<div>Unidade</div><div>Rsv</div><div>Noites</div><div>Receita</div><div>Ocup</div>' +
    '</div>';
  aptoArr.forEach(function(a){
    var ocupApto = diasPeriodo > 0 ? (a.noites / diasPeriodo) * 100 : 0;
    aptoHtml += '<div class="ing-table-row">' +
      '<div>'+escapeHtml(a.apto)+'</div>' +
      '<div>'+a.reservas+'</div>' +
      '<div>'+a.noites+'</div>' +
      '<div>'+fmtMoney(a.receita)+'</div>' +
      '<div>'+ocupApto.toFixed(0)+'%</div>' +
    '</div>';
  });
  // Linha Outros serviços (sem unidade / sem ocupação)
  if(outrosTotal > 0){
    aptoHtml += '<div class="ing-table-row" style="color:rgba(240,216,144,0.95)">' +
      '<div>Outros serviços <span style="font-size:10px;opacity:0.7">(não-hosp.)</span></div>' +
      '<div>—</div>' +
      '<div>—</div>' +
      '<div>'+fmtMoney(outrosTotal)+'</div>' +
      '<div>—</div>' +
    '</div>';
  }
  aptoHtml += '</div>';

  var html = canalHtml + aptoHtml;
  if(list.length === 0 && outrosTotal === 0){
    html = '<div class="empty"><div class="empty-icon">📈</div>Sem reservas nem outros serviços no período.</div>';
  }
  el.innerHTML = html;
  var subtitle = list.length + " reserva" + (list.length !== 1 ? "s" : "");
  if(outrosList.length > 0) subtitle += " + " + outrosList.length + " outro" + (outrosList.length !== 1 ? "s" : "");
  document.getElementById("ingSubtitle").textContent = subtitle + " no período";
}

function exportIngresosExcel(){
  if(typeof XLSX === 'undefined' || !_ingReservas){ showToast("Sem dados"); return; }
  var per = getIngPeriodo();
  var list = filtrarIngReservasNoPeriodo(_ingReservas, per);

  var rows = list.map(function(r){
    var n = (r.checkin && r.checkout) ? noitesEntre(r.checkin, r.checkout) : 0;
    return {
      "Tipo": "Hospedagem",
      "Data": r.checkin || "",
      "Unidade": r.apto || "",
      "Canal": r.canal || "",
      "Noites": n,
      "Receita": reservaReceita(r),
      "Detalhe": (r.status || "") + (r.checkout ? " · co " + r.checkout : "")
    };
  });

  // Outros serviços
  var outros = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return false;
    if(c.categorias_dre.grupo !== 'receita') return false;
    var nome = (c.categorias_dre.nome || "").toLowerCase();
    if(nome.indexOf("hospedagem") >= 0) return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    return true;
  });
  outros.forEach(function(c){
    rows.push({
      "Tipo": "Outros serviços",
      "Data": c.data_competencia || "",
      "Unidade": "",
      "Canal": c.categorias_dre.nome,
      "Noites": "",
      "Receita": Number(c.valor_total) || 0,
      "Detalhe": c.descricao || ""
    });
  });

  if(rows.length === 0){ showToast("Sem dados"); return; }

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:14},{wch:12},{wch:16},{wch:16},{wch:8},{wch:12},{wch:30}];
  XLSX.utils.book_append_sheet(wb, ws, "Ingresos");
  var tag = (per.ini && per.fim) ? (per.ini + "_a_" + per.fim) : new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "NORDAPP_Ingresos_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

async function carregarUnidadesConfig(){
  // Lê de app_config?chave=eq.unidades_ativas (opcional)
  try {
    var r = await api("app_config?chave=eq.unidades_ativas&select=valor");
    if(r && r.length > 0 && r[0].valor){
      var n = parseInt(r[0].valor, 10);
      if(n > 0) UNIDADES_TOTAL = n;
    }
  } catch(e){ /* usa default */ }
}

async function goToIngresos(){
  showView("viewIngresos");
  await carregarUnidadesConfig();
  if(!document.getElementById("ingDataIni").value){
    aplicarIngPeriodoPreset("mes_atual");
  } else {
    renderIngresos();
  }
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO CAIXA · Fluxo em regime de caixa
// ═════════════════════════════════════════════════════════════════════
var _allPagamentosCaixa = null;

function getCaixaPeriodo(){
  return {
    ini: document.getElementById("caixaDataIni").value || null,
    fim: document.getElementById("caixaDataFim").value || null
  };
}
function aplicarCaixaPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("caixaDataIni").value = ini;
  document.getElementById("caixaDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-caixa-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.caixaPeriodo === preset);
  });
  renderCaixa();
}

// Mapping: label visible → meios equivalentes + contas de extrato (aceita variações)
var CAIXA_MEIOS = [
  { label: "Bradesco LG",          moeda: 'BRL', meios: ['bradesco_pix','banco_bradesco'],   extrato_contas: ['bradesco_lg','banco_bradesco','bradesco'] },
  { label: "Inter LG",             moeda: 'BRL', meios: ['inter_pix','banco_inter'],         extrato_contas: ['inter_lg','banco_inter','inter'] },
  { label: "Cielo LG",             moeda: 'BRL', meios: [],                                  extrato_contas: ['cielo_lg','cielo'] },
  { label: "Kamipay LG",           moeda: 'BRL', meios: [],                                  extrato_contas: ['kamipay_lg','kamipay'] },
  { label: "Cartão Inter LG",      moeda: 'BRL', meios: ['inter_cartao'],                    extrato_contas: [] },
  { label: "Cartão Bradesco LG",   moeda: 'BRL', meios: ['bradesco_cartao','cartao_corp'],   extrato_contas: [] },
  { label: "Dinheiro R$",          moeda: 'BRL', meios: ['dinheiro_brl','dinheiro'],         extrato_contas: [] },
  { label: "Dinheiro US$",         moeda: 'USD', meios: ['dinheiro_usd'],                    extrato_contas: [] },
  { label: "Dinheiro €",           moeda: 'EUR', meios: ['dinheiro_eur'],                    extrato_contas: [] },
  { label: "Dinheiro AR$",         moeda: 'ARS', meios: ['dinheiro_ars','transf_ar'],        extrato_contas: [] },
  { label: "Cripto",               moeda: 'BRL', meios: ['cripto'],                          extrato_contas: [] }
];

async function renderCaixa(){
  var el = document.getElementById("caixaBody");
  el.innerHTML = '<div class="loading">Carregando...</div>';

  // Data de corte (hoje por padrão · usa pagDataFim se definida)
  var dataCorte = document.getElementById("pagDataFim").value || new Date().toISOString().slice(0,10);

  // Fetch extratos e saldos_caixa
  var extratosList = await api("extratos_bancarios?select=*&order=data_fim.desc&limit=200") || [];
  var saldosList = await api("saldos_caixa?select=*&order=data.desc&limit=500") || [];

  // Para extratos sem saldo_final, buscar último saldo_apos dos movimentos
  // (acontece se o parser não capturou o saldo total do cabeçalho do PDF)
  for(var ei = 0; ei < extratosList.length; ei++){
    var ext = extratosList[ei];
    if(ext.saldo_final === null || ext.saldo_final === undefined || ext.saldo_final === 0){
      var last = await api("movimentos_bancarios?extrato_id=eq." + ext.id + "&select=saldo_apos,data&order=data.desc,id.desc&limit=1");
      if(last && last.length > 0 && last[0].saldo_apos !== null){
        ext.saldo_final = Number(last[0].saldo_apos);
        console.log("[Caixa] Extrato", ext.id, "(conta "+ext.conta+") · saldo_final inferido dos movs:", ext.saldo_final);
      }
    }
  }

  // Para cada conta, último extrato com data_fim <= dataCorte
  var extratoByConta = {};
  extratosList.forEach(function(e){
    if(e.data_fim > dataCorte) return;
    if(!extratoByConta[e.conta] || e.data_fim > extratoByConta[e.conta].data_fim){
      extratoByConta[e.conta] = e;
    }
  });
  // Para cada meio, última declaração com data <= dataCorte
  var saldoByMeio = {};
  saldosList.forEach(function(s){
    if(s.data > dataCorte) return;
    if(!saldoByMeio[s.meio] || s.data > saldoByMeio[s.meio].data){
      saldoByMeio[s.meio] = s;
    }
  });

  // Totais por moeda
  var totaisPorMoeda = { BRL: 0, USD: 0, EUR: 0, ARS: 0 };
  var html = '';
  html += '<div class="caixa-saldos-bloco">';
  html += '<div class="caixa-saldos-titulo">🏦 Saldos a ' + fmtDate(dataCorte) + '</div>';
  html += '<div class="caixa-saldos-list">';

  CAIXA_MEIOS.forEach(function(cfg){
    // Oficial = o mais recente entre extrato (qualquer variação de conta) e declaração
    var oficial = null;
    (cfg.extrato_contas || []).forEach(function(conta){
      if(extratoByConta[conta]){
        var e = extratoByConta[conta];
        if(!oficial || e.data_fim > oficial.data){
          oficial = { fonte:'Extrato', data:e.data_fim, valor:Number(e.saldo_final)||0 };
        }
      }
    });
    cfg.meios.forEach(function(m){
      if(saldoByMeio[m]){
        var s = saldoByMeio[m];
        if(!oficial || s.data > oficial.data){
          oficial = { fonte:'Declaração', data:s.data, valor:Number(s.valor)||0, por:s.usuario };
        }
      }
    });

    if(!oficial) return; // só mostra meios com dado

    totaisPorMoeda[cfg.moeda] = (totaisPorMoeda[cfg.moeda] || 0) + oficial.valor;

    var prefix = cfg.moeda === 'USD' ? 'US$ ' : (cfg.moeda === 'EUR' ? '€ ' : (cfg.moeda === 'ARS' ? 'AR$ ' : 'R$ '));
    var abs = Math.abs(oficial.valor);
    var valorTxt = (oficial.valor < 0 ? '−' : '') + prefix + abs.toLocaleString('pt-BR',{minimumFractionDigits:2, maximumFractionDigits:2});
    var fonteTxt = oficial.fonte + (oficial.por ? ' · '+oficial.por : '') + ' · ' + fmtDate(oficial.data);

    html += '<div class="saldo-meio">';
    html += '  <div class="saldo-meio-topline">';
    html += '    <div class="saldo-meio-label">'+cfg.label+'</div>';
    html += '    <div class="saldo-meio-valor">'+valorTxt+'</div>';
    html += '  </div>';
    html += '  <div class="saldo-meio-fonte">'+fonteTxt+'</div>';
    html += '</div>';
  });

  html += '</div>';

  // Totais por moeda
  var temTotais = Object.keys(totaisPorMoeda).some(function(k){ return totaisPorMoeda[k] !== 0; });
  if(temTotais){
    html += '<div class="caixa-totais">';
    ['BRL','USD','EUR','ARS'].forEach(function(m){
      if(totaisPorMoeda[m] === 0) return;
      var prefix = m === 'USD' ? 'US$ ' : (m === 'EUR' ? '€ ' : (m === 'ARS' ? 'AR$ ' : 'R$ '));
      var abs = Math.abs(totaisPorMoeda[m]);
      var txt = (totaisPorMoeda[m] < 0 ? '−' : '') + prefix + abs.toLocaleString('pt-BR',{minimumFractionDigits:2, maximumFractionDigits:2});
      html += '<div class="caixa-total-row"><div class="caixa-total-k">Total '+m+'</div><div class="caixa-total-v">'+txt+'</div></div>';
    });
    html += '</div>';
  }

  html += '</div>';

  // Botão declarar saldo
  html += '<div class="module-actions" style="margin-top:14px"><button class="btn-primary" id="btnDeclararSaldo">📊 Declarar saldo de tenência</button><div class="field-hint" style="text-align:center;margin-top:4px;color:rgba(255,255,255,0.6)">Para efectivo R$ / US$ / € / AR$</div></div>';

  var totalMeios = Object.keys(extratoByConta).length + Object.keys(saldoByMeio).length;
  if(totalMeios === 0){
    html = '<div class="empty"><div class="empty-icon">🏦</div>Sem saldos registrados.<br><br>Importe um extrato bancário ou declare um saldo em efectivo.</div>';
    html += '<div class="module-actions" style="margin-top:14px"><button class="btn-primary" id="btnDeclararSaldo">📊 Declarar saldo</button></div>';
  }

  el.innerHTML = html;
  document.getElementById("caixaSubtitle").textContent = "Portfolio de tenencias a " + fmtDate(dataCorte);

  var btnDS = document.getElementById("btnDeclararSaldo");
  if(btnDS) btnDS.addEventListener("click", openDeclararSaldoModal);
}

// ── Modal declarar saldo ──
function openDeclararSaldoModal(){
  document.getElementById("dsData").value = new Date().toISOString().slice(0,10);
  document.getElementById("dsMeio").value = "dinheiro_brl";
  document.getElementById("dsValor").value = "";
  document.getElementById("dsObs").value = "";
  document.getElementById("modalDeclararSaldo").classList.add("open");
}
function closeDeclararSaldoModal(){
  document.getElementById("modalDeclararSaldo").classList.remove("open");
}
async function saveDeclararSaldo(){
  var data = document.getElementById("dsData").value;
  var meio = document.getElementById("dsMeio").value;
  var valor = parseFloat(document.getElementById("dsValor").value);
  var obs = document.getElementById("dsObs").value.trim();
  if(!data){ showToast("Data obrigatória"); return; }
  if(!meio){ showToast("Meio obrigatório"); return; }
  if(isNaN(valor)){ showToast("Valor inválido"); return; }
  var r = await api("saldos_caixa", "POST", {
    data: data, meio: meio, valor: valor,
    usuario: currentUser.username || "system",
    observacoes: obs || null
  });
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast("Saldo declarado ✓");
  closeDeclararSaldoModal();
  renderCaixa();
}

async function goToCaixa(){
  showView("viewCaixa");
  if(!document.getElementById("caixaDataFim").value){
    document.getElementById("caixaDataFim").value = new Date().toISOString().slice(0,10);
  }
  renderCaixa();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO EGRESOS · Análise granular de gastos
// ═════════════════════════════════════════════════════════════════════
function getEgrPeriodo(){
  return {
    ini: document.getElementById("egrDataIni").value || null,
    fim: document.getElementById("egrDataFim").value || null
  };
}
function aplicarEgrPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("egrDataIni").value = ini;
  document.getElementById("egrDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-egr-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.egrPeriodo === preset);
  });
  renderEgresos();
}

function compsEgrFiltrados(){
  var per = getEgrPeriodo();
  var incluirConsorcio = document.getElementById("egrIncluirConsorcio").checked;
  return _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return true; // sem categoria tb é despesa (vai cair em Outros)
    // excluir receitas
    if(c.categorias_dre.grupo === 'receita') return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    if(!incluirConsorcio && c.centro_custo === 'consorcio') return false;
    return true;
  });
}

async function renderEgresos(){
  var el = document.getElementById("egrBody");
  el.innerHTML = '<div class="loading">Carregando...</div>';
  if(_allComps.length === 0) await loadComprobantes();

  var list = compsEgrFiltrados();
  var total = 0; list.forEach(function(c){ total += Number(c.valor_total) || 0; });
  var ticketMedio = list.length > 0 ? total / list.length : 0;

  // ── KPIs ──
  document.getElementById("egrKpis").innerHTML =
    '<div class="ing-kpi hero span2">' +
      '<div class="ing-kpi-label">Total gasto</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(total)+'</div>' +
      '<div class="ing-kpi-sub">'+list.length+' comprobante'+(list.length!==1?'s':'')+'</div>' +
    '</div>' +
    '<div class="ing-kpi">' +
      '<div class="ing-kpi-label">Ticket médio</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(ticketMedio)+'</div>' +
    '</div>' +
    '<div class="ing-kpi">' +
      '<div class="ing-kpi-label">Maior gasto</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(list.length ? Math.max.apply(null, list.map(function(c){return Number(c.valor_total)||0;})) : 0)+'</div>' +
    '</div>';

  // ── Por categoria DRE ──
  var porCat = {};
  list.forEach(function(c){
    var cat = c.categorias_dre ? c.categorias_dre.nome : "Sem categoria";
    porCat[cat] = (porCat[cat] || 0) + (Number(c.valor_total) || 0);
  });
  var catArr = Object.keys(porCat).map(function(k){ return { nome:k, valor:porCat[k] }; })
    .sort(function(a,b){ return b.valor - a.valor; });

  var catHtml = '<div class="ing-table"><div class="ing-table-title">Por categoria</div>' +
    '<div class="ing-table-row header"><div>Categoria</div><div></div><div></div><div>R$</div><div>%</div></div>';
  catArr.forEach(function(k){
    var pct = total > 0 ? (k.valor / total) * 100 : 0;
    catHtml += '<div class="ing-table-row" data-egr-cat="'+escapeHtml(k.nome)+'">' +
      '<div>'+escapeHtml(k.nome)+'</div><div></div><div></div><div>'+fmtMoney(k.valor)+'</div><div>'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  catHtml += '<div class="ing-table-row total"><div>Total</div><div></div><div></div><div>'+fmtMoney(total)+'</div><div>100%</div></div></div>';

  // ── Por fornecedor (top 15) ──
  var porForn = {};
  list.forEach(function(c){
    var nome = (c.fornecedores && c.fornecedores.nome) ? c.fornecedores.nome : "— sem fornecedor —";
    if(!porForn[nome]) porForn[nome] = { valor: 0, qtd: 0 };
    porForn[nome].valor += Number(c.valor_total) || 0;
    porForn[nome].qtd++;
  });
  var fornArr = Object.keys(porForn).map(function(k){ return { nome:k, valor:porForn[k].valor, qtd:porForn[k].qtd }; })
    .sort(function(a,b){ return b.valor - a.valor; }).slice(0, 15);

  var fornHtml = '<div class="ing-table"><div class="ing-table-title">Top fornecedores</div>' +
    '<div class="ing-table-row header"><div>Fornecedor</div><div>N</div><div></div><div>R$</div><div>%</div></div>';
  fornArr.forEach(function(k){
    var pct = total > 0 ? (k.valor / total) * 100 : 0;
    fornHtml += '<div class="ing-table-row">' +
      '<div>'+escapeHtml(k.nome)+'</div><div>'+k.qtd+'</div><div></div><div>'+fmtMoney(k.valor)+'</div><div>'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  fornHtml += '</div>';

  // ── Top 10 comprobantes maiores (outliers) ──
  var outliers = list.slice().sort(function(a,b){ return Number(b.valor_total) - Number(a.valor_total); }).slice(0, 10);
  var outHtml = '<div class="ing-table"><div class="ing-table-title">Top 10 maiores</div>' +
    '<div class="ing-table-row header"><div>Comprobante</div><div></div><div></div><div>R$</div><div></div></div>';
  outliers.forEach(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    var label = forn + ' · ' + (c.descricao || '').slice(0, 30);
    outHtml += '<div class="ing-table-row" data-egr-comp="'+c.id+'">' +
      '<div>'+escapeHtml(label)+'</div><div></div><div></div><div>'+fmtMoney(c.valor_total)+'</div><div></div>' +
    '</div>';
  });
  outHtml += '</div>';

  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">📉</div>Sem gastos no período.</div>';
    return;
  }

  el.innerHTML = catHtml + fornHtml + outHtml;
  document.getElementById("egrSubtitle").textContent = list.length + " comprobante" + (list.length !== 1 ? "s" : "") + " · " + fmtBRL(total);

  // Drill-down em click na categoria
  el.querySelectorAll("[data-egr-cat]").forEach(function(row){
    row.addEventListener("click", function(){
      _dreMes = _dreMes || { y: new Date().getFullYear(), m: new Date().getMonth() };
      // Usa drill do DRE mas com o período de Egresos
      abrirDrillEgresos(row.dataset.egrCat);
    });
  });
  el.querySelectorAll("[data-egr-comp]").forEach(function(row){
    row.addEventListener("click", function(){
      openCompModal(row.dataset.egrComp);
    });
  });
}

function abrirDrillEgresos(catNome){
  var per = getEgrPeriodo();
  var incluirConsorcio = document.getElementById("egrIncluirConsorcio").checked;
  var list = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return catNome === "Sem categoria";
    if(c.categorias_dre.nome !== catNome) return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    if(!incluirConsorcio && c.centro_custo === 'consorcio') return false;
    return true;
  });
  list.sort(function(a,b){ return Number(b.valor_total) - Number(a.valor_total); });

  var total = 0; list.forEach(function(c){ total += Number(c.valor_total)||0; });
  var subtitle = per.ini && per.fim ? (fmtDate(per.ini) + " até " + fmtDate(per.fim)) : "Tudo";

  document.getElementById("drillTitle").textContent = catNome;
  document.getElementById("drillInfo").textContent = subtitle + " · " + list.length + " comprobante" + (list.length !== 1 ? "s" : "");

  var html = list.map(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    return '<div class="drill-row" data-comp="'+c.id+'">' +
             '<div class="drill-data">'+fmtDate(c.data_competencia)+'</div>' +
             '<div class="drill-desc">'+escapeHtml(c.descricao||"—")+'<span class="forne">'+escapeHtml(forn)+'</span></div>' +
             '<div class="drill-valor">'+fmtBRL(c.valor_total)+'</div>' +
           '</div>';
  }).join("");
  html += '<div class="drill-total"><span>Total</span><span>'+fmtBRL(total)+'</span></div>';
  document.getElementById("drillList").innerHTML = html;

  document.getElementById("drillList").querySelectorAll("[data-comp]").forEach(function(r){
    r.addEventListener("click", function(){
      closeDrillModal();
      openCompModal(r.dataset.comp);
    });
  });
  document.getElementById("modalDrill").classList.add("open");
}

function exportEgresosExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  var list = compsEgrFiltrados();
  if(list.length === 0){ showToast("Sem dados"); return; }

  var rows = list.map(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "";
    var cat  = c.categorias_dre ? c.categorias_dre.nome : "";
    var grupo = c.categorias_dre ? c.categorias_dre.grupo : "";
    return {
      "Mês ref.":       c.data_competencia || "",
      "Pago em":        c.data_pagamento || "",
      "Fornecedor":     forn,
      "Descrição":      c.descricao || "",
      "Categoria":      cat,
      "Grupo DRE":      GRUPO_LABEL[grupo] || grupo,
      "Centro custo":   CENTRO_LABEL[c.centro_custo] || c.centro_custo || "",
      "Valor":          Number(c.valor_total) || 0,
      "Meio pagto":     MEIO_LABEL[c.meio_pagamento] || c.meio_pagamento || "",
      "Estado":         ESTADO_LABEL[c.estado] || c.estado || ""
    };
  });

  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:12},{wch:12},{wch:26},{wch:32},{wch:26},{wch:18},{wch:14},{wch:12},{wch:16},{wch:10}];
  XLSX.utils.book_append_sheet(wb, ws, "Egresos");
  var per = getEgrPeriodo();
  var tag = per.ini && per.fim ? (per.ini + "_a_" + per.fim) : new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "NORDAPP_Egresos_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

async function goToEgresos(){
  showView("viewEgresos");
  if(!document.getElementById("egrDataIni").value){
    aplicarEgrPeriodoPreset("mes_atual");
  } else {
    renderEgresos();
  }
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO RETIROS SÓCIOS
// ═════════════════════════════════════════════════════════════════════
var SOCIOS = ['Matias', 'Lao', 'Eze']; // 3 sócios (ordem canônica)
var _editingRetiroId = null;
var _retiroCatId = null;

function getRetPeriodo(){
  return {
    ini: document.getElementById("retDataIni").value || null,
    fim: document.getElementById("retDataFim").value || null
  };
}
function aplicarRetPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("retDataIni").value = ini;
  document.getElementById("retDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-ret-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.retPeriodo === preset);
  });
  renderRetiros();
}

function retirosFiltrados(){
  var per = getRetPeriodo();
  return _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return false;
    if(c.categorias_dre.nome !== 'Retiros sócios') return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    return true;
  });
}

async function renderRetiros(){
  if(_allComps.length === 0) await loadComprobantes();
  var list = retirosFiltrados();

  // KPIs: total + por sócio
  var total = 0;
  var porSocio = {};
  SOCIOS.forEach(function(s){ porSocio[s] = 0; });
  list.forEach(function(c){
    var v = Number(c.valor_total) || 0;
    total += v;
    var nome = c.fornecedores ? c.fornecedores.nome : "—";
    if(porSocio[nome] !== undefined) porSocio[nome] += v;
    else porSocio[nome] = v;
  });

  var kpisHtml = '<div class="ing-kpi hero span2">' +
    '<div class="ing-kpi-label">Total retirado</div>' +
    '<div class="ing-kpi-value">'+fmtBRL(total)+'</div>' +
    '<div class="ing-kpi-sub">'+list.length+' retiro'+(list.length!==1?'s':'')+'</div>' +
  '</div>';
  SOCIOS.forEach(function(s){
    var v = porSocio[s] || 0;
    var pct = total > 0 ? (v / total) * 100 : 0;
    kpisHtml += '<div class="ing-kpi">' +
      '<div class="ing-kpi-label">'+s+'</div>' +
      '<div class="ing-kpi-value">'+fmtBRL(v)+'</div>' +
      '<div class="ing-kpi-sub">'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  document.getElementById("retKpis").innerHTML = kpisHtml;

  // Lista de retiros
  var el = document.getElementById("retBody");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">💼</div>Sem retiros no período.</div>';
    document.getElementById("retSubtitle").textContent = "0 retiros";
    return;
  }

  list.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });

  var html = '<div class="ing-table"><div class="ing-table-title">Movimentos</div>' +
    '<div class="ing-table-row header"><div>Sócio · data</div><div>Meio</div><div></div><div>R$</div><div></div></div>';
  list.forEach(function(c){
    var nome = c.fornecedores ? c.fornecedores.nome : "—";
    var meio = c.meio_pagamento || "";
    var meioLabel = meio === 'cripto' ? 'Cripto' : (meio === 'transf_ar' ? 'Transfer AR' : (MEIO_LABEL[meio] || meio || "—"));
    html += '<div class="ing-table-row" data-ret-id="'+c.id+'">' +
      '<div>'+escapeHtml(nome)+' · '+fmtDate(c.data_competencia)+'</div>' +
      '<div>'+escapeHtml(meioLabel)+'</div>' +
      '<div></div>' +
      '<div>'+fmtMoney(c.valor_total)+'</div>' +
      '<div></div>' +
    '</div>';
  });
  html += '<div class="ing-table-row total"><div>Total</div><div></div><div></div><div>'+fmtMoney(total)+'</div><div></div></div></div>';

  el.innerHTML = html;
  document.getElementById("retSubtitle").textContent = list.length + " retiro" + (list.length !== 1 ? "s" : "") + " · " + fmtBRL(total);

  // Click em um retiro abre modal de edição
  el.querySelectorAll("[data-ret-id]").forEach(function(row){
    row.addEventListener("click", function(){ openRetiroModal(row.dataset.retId); });
  });
}

async function ensureCategoriaRetiros(){
  if(_retiroCatId) return _retiroCatId;
  var cat = _allCategorias.find(function(c){ return c.nome === 'Retiros sócios'; });
  if(cat){ _retiroCatId = cat.id; return cat.id; }
  // Cria se não existe
  var r = await api("categorias_dre", "POST", { nome:'Retiros sócios', grupo:'nao_operacional', ordem:600, created_by: currentUser.username || "system" });
  var created = Array.isArray(r) ? r[0] : r;
  if(created){ _retiroCatId = created.id; await loadCategorias(); return created.id; }
  return null;
}

async function populateSocioSelect(){
  // Busca fornecedores dos sócios por nome
  var sel = document.getElementById("rtSocio");
  var options = [];
  for(var i = 0; i < SOCIOS.length; i++){
    var nome = SOCIOS[i];
    var forn = _allFornecedores.find(function(f){ return (f.nome || "").toLowerCase() === nome.toLowerCase(); });
    if(!forn){
      // Criar fornecedor sócio
      var r = await api("fornecedores", "POST", {
        nome: nome,
        tipo: 'parte_relacionada',
        categoria: 'Sócio',
        comentarios: '[SÓCIO NORDESTINA]'
      });
      var created = Array.isArray(r) ? r[0] : r;
      if(created){
        _allFornecedores.push(created);
        forn = created;
      }
    }
    if(forn) options.push('<option value="'+forn.id+'">'+escapeHtml(nome)+'</option>');
  }
  sel.innerHTML = '<option value="">Selecionar...</option>' + options.join("");
}

function openRetiroModal(id){
  _editingRetiroId = id || null;
  var c = null;
  if(id) c = _allComps.find(function(x){ return String(x.id) === String(id); });

  document.getElementById("retiroModalTitle").textContent = c ? "Editar retiro" : "Novo retiro de sócio";
  document.getElementById("rtSocio").value = c ? (c.fornecedor_id || "") : "";
  document.getElementById("rtValor").value = c ? (c.valor_total || "") : "";
  document.getElementById("rtData").value = c ? (c.data_competencia || "") : new Date().toISOString().slice(0,10);
  document.getElementById("rtMeio").value = c ? (c.meio_pagamento || "cripto") : "cripto";
  document.getElementById("rtCuenta").value = c ? (c.banco_ref || "") : "";
  document.getElementById("rtObs").value = c ? (c.observacoes || "") : "";
  document.getElementById("btnDeleteRetiro").style.display = c ? "block" : "none";
  document.getElementById("modalRetiro").classList.add("open");
}
function closeRetiroModal(){
  document.getElementById("modalRetiro").classList.remove("open");
  _editingRetiroId = null;
}

async function saveRetiro(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  var socio = document.getElementById("rtSocio").value;
  var valor = parseFloat(document.getElementById("rtValor").value);
  var data  = document.getElementById("rtData").value;
  var meio  = document.getElementById("rtMeio").value;
  var cuenta = document.getElementById("rtCuenta").value.trim();
  var obs   = document.getElementById("rtObs").value.trim();

  if(!socio){ showToast("Selecione sócio"); return; }
  if(!valor || valor <= 0){ showToast("Valor inválido"); return; }
  if(!data){ showToast("Data obrigatória"); return; }

  var catId = await ensureCategoriaRetiros();
  if(!catId){ showToast("Erro ao localizar categoria 'Retiros sócios'"); return; }

  var socioNome = "";
  var forn = _allFornecedores.find(function(f){ return String(f.id) === String(socio); });
  if(forn) socioNome = forn.nome;

  var desc = "Retiro · " + socioNome + (cuenta ? " · " + cuenta : "");
  var payload = {
    fornecedor_id: Number(socio),
    descricao: desc,
    categoria_dre_id: catId,
    centro_custo: 'geral',
    valor_total: valor,
    valor_pago: valor,
    estado: 'pago',
    data_competencia: data,
    data_pagamento: data,
    meio_pagamento: meio,
    banco_ref: cuenta || null,
    observacoes: '[RETIRO SÓCIO] ' + (obs || ''),
    updated_at: new Date().toISOString()
  };
  if(!_editingRetiroId) payload.created_by = currentUser.username || "system";

  var r;
  if(_editingRetiroId){
    r = await api("comprobantes?id=eq." + _editingRetiroId, "PATCH", payload);
  } else {
    r = await api("comprobantes", "POST", payload);
  }
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast(_editingRetiroId ? "Atualizado ✓" : "Retiro registrado ✓");
  closeRetiroModal();
  await loadComprobantes();
  renderRetiros();
}

async function deleteRetiro(){
  if(!_editingRetiroId) return;
  if(!confirm("Apagar este retiro?")) return;
  var r = await api("comprobantes?id=eq." + _editingRetiroId, "DELETE");
  if(r === null){ showToast("Erro"); return; }
  showToast("Retiro apagado");
  closeRetiroModal();
  await loadComprobantes();
  renderRetiros();
}

function exportRetirosExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  var list = retirosFiltrados();
  if(list.length === 0){ showToast("Sem dados"); return; }
  var rows = list.map(function(c){
    var nome = c.fornecedores ? c.fornecedores.nome : "—";
    return {
      "Data": c.data_competencia || "",
      "Sócio": nome,
      "Valor R$": Number(c.valor_total) || 0,
      "Meio": c.meio_pagamento || "",
      "Cuenta/destino": c.banco_ref || "",
      "Observações": (c.observacoes || "").replace('[RETIRO SÓCIO]', '').trim()
    };
  });
  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:12},{wch:14},{wch:12},{wch:14},{wch:24},{wch:40}];
  XLSX.utils.book_append_sheet(wb, ws, "Retiros Sócios");
  var per = getRetPeriodo();
  var tag = per.ini && per.fim ? (per.ini + "_a_" + per.fim) : new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "NORDAPP_RetirosSocios_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

async function goToRetiros(){
  showView("viewRetiros");
  if(_allFornecedores.length === 0) await loadFornecedores();
  if(_allCategorias.length === 0) await loadCategorias();
  await loadComprobantes(); // força refresh (pode ter novos retiros carregados fora da UI)
  await populateSocioSelect();
  await ensureCategoriaRetiros();
  if(!document.getElementById("retDataIni").value){
    aplicarRetPeriodoPreset("ano_atual");
  } else {
    renderRetiros();
  }
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO CONCILIAÇÃO BANCÁRIA
// ═════════════════════════════════════════════════════════════════════
var _allMovs = [];
var _parsedMovs = null;  // temporário durante upload
var _parsedConta = null;
var _parsedArquivo = null;
var _parsedExtra = null;  // {data_ini, data_fim, saldo_final}
var _currentMov = null;  // movimento sendo conciliado
var _pendingConcMov = null;  // movimento esperando conciliação após criar comprobante
var MESES_PT = {'janeiro':1,'fevereiro':2,'março':3,'marco':3,'abril':4,'maio':5,'junho':6,'julho':7,'agosto':8,'setembro':9,'outubro':10,'novembro':11,'dezembro':12};

async function parsePDFExtrato(file){
  if(typeof pdfjsLib === 'undefined'){
    showToast("PDF.js não carregou · tente recarregar a página");
    throw new Error("pdfjsLib não disponível");
  }
  // Garantir worker configurado
  if(pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc){
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    console.log("[PDF] Worker setado agora:", pdfjsLib.GlobalWorkerOptions.workerSrc);
  }
  console.log("[PDF] Iniciando parse. Tamanho:", file.size, "bytes");
  var buf = await file.arrayBuffer();
  console.log("[PDF] ArrayBuffer carregado:", buf.byteLength);
  // Timeout 30s
  var loadingTask = pdfjsLib.getDocument({data: buf});
  var pdf = await Promise.race([
    loadingTask.promise,
    new Promise(function(_, reject){ setTimeout(function(){ reject(new Error("Timeout 30s · ver console")); }, 30000); })
  ]);
  console.log("[PDF] PDF carregado. Páginas:", pdf.numPages);
  var fullText = "";
  for(var i = 1; i <= pdf.numPages; i++){
    var page = await pdf.getPage(i);
    var tc = await page.getTextContent();
    // Agrupar items por y (linhas). Em PDF, y origem é bottom-left; items em mesma linha tem y similar.
    // 1) agrupar por y (bucket 1 unidade)
    var lines = {};
    tc.items.forEach(function(it){
      var y = Math.round(it.transform[5]);
      if(!lines[y]) lines[y] = [];
      lines[y].push({ x: it.transform[4], str: it.str });
    });
    // 2) ordenar linhas por y descendente (topo → base), e dentro de cada linha por x crescente
    var ys = Object.keys(lines).map(Number).sort(function(a,b){ return b - a; });
    ys.forEach(function(y){
      var items = lines[y].sort(function(a,b){ return a.x - b.x; });
      var line = items.map(function(it){ return it.str; }).join(" ").replace(/\s+/g, " ").trim();
      if(line) fullText += line + "\n";
    });
  }
  console.log("[PDF parse] texto extraído:", fullText.length, "chars");
  console.log("[PDF parse] amostra:", fullText.slice(0, 500));
  // Detecta banco pelo conteúdo e escolhe parser
  var low = fullText.slice(0, 2000).toLowerCase();
  if(low.indexOf("bradesco") >= 0 || low.indexOf("facilcred") >= 0){
    console.log("[PDF parse] detectado: BRADESCO");
    return parsePDFBradesco(fullText);
  }
  if(low.indexOf("banco inter") >= 0 || low.indexOf("pix enviado") >= 0 || low.indexOf("pix recebido") >= 0){
    console.log("[PDF parse] detectado: INTER");
    return parsePDFExtratoText(fullText);
  }
  // Fallback: tenta Inter primeiro, se nada → Bradesco
  var r = parsePDFExtratoText(fullText);
  if(r.movimentos.length === 0) r = parsePDFBradesco(fullText);
  return r;
}

// ─── Parser BRADESCO ───
// Formato: "DD/MM/YYYY LANÇAMENTO ... DCTO CREDITO DEBITO SALDO"
// Linhas podem ter o lançamento quebrado em múltiplas linhas
function parsePDFBradesco(full){
  var movs = [];
  var dataIni = null, dataFim = null, saldoFinal = null;
  // Período: aceita formato pegado "DD/MM/YYYY DD/MM/YYYY" ou separado
  var periodoMatch = full.match(/(\d{2}\/\d{2}\/\d{4})\s*(\d{2}\/\d{2}\/\d{4})/);
  if(periodoMatch){
    dataIni = brDateToISO(periodoMatch[1]);
    dataFim = brDateToISO(periodoMatch[2]);
  }
  // Saldo total · formas comuns do Bradesco
  var saldoMatch = full.match(/Total\s*Dispon[íi]vel.*?[\d\.]+,\d{2}\s+([\d\.]+,\d{2})/i)
                || full.match(/Saldo\s*(?:total|dispon[íi]vel).*?R\$\s*([\d\.]+,\d{2})/i);
  if(saldoMatch) saldoFinal = parseBRMoney(saldoMatch[1]);
  // Fallback: pega o último valor "R$ ... ,..." que apareça perto de "Saldo"
  if(!saldoFinal){
    var m2 = full.match(/0012562-8\s+([\d\.]+,\d{2})\s+([\d\.]+,\d{2})/);
    if(m2) saldoFinal = parseBRMoney(m2[2]);
  }

  var lines = full.split("\n").map(function(l){ return l.trim(); }).filter(function(l){ return l; });

  var curDate = null;
  var curLancamento = "";

  // Regex para linha com valores: "... [dcto num] credito|debito saldo"
  // Padrão: termina com ... NUM VAL,VV VAL,VV   onde a última é saldo e penúltima é o valor
  //         ou ... NUM -VAL,VV VAL,VV
  // dcto é um número (geralmente)
  var reValor = /(\S+?)\s+(-?[\d\.]+,\d{2})\s+(-?[\d\.]+,\d{2})\s*$/;
  // Data no início
  var reData = /^(\d{2}\/\d{2}\/\d{4})\s+(.+)$/;

  function flushMov(dcto, valor, saldo, dateOverride){
    var dt = dateOverride || curDate;
    if(!dt) return;
    var desc = curLancamento.trim();
    if(!desc) return;
    // negative if contains "-" before valor (débito), else positive (crédito)
    movs.push({
      data: dt,
      tipo: desc.split(/\s+/)[0] || "",
      descricao: desc,
      valor: valor,
      saldo_apos: saldo
    });
    curLancamento = "";
  }

  for(var i = 0; i < lines.length; i++){
    var line = lines[i];
    // Nova data?
    var dm = reData.exec(line);
    if(dm){
      curDate = brDateToISO(dm[1]);
      line = dm[2].trim();
      if(!line) continue;
    }
    // Saldo anterior / reservas: ignorar
    if(/SALDO ANTERIOR/i.test(line)) continue;

    // Verifica se a linha termina com valor (dcto + valor + saldo)
    var vm = reValor.exec(line);
    if(vm){
      // Antes do match, pode ter texto adicional do lançamento
      var antes = line.slice(0, vm.index).trim();
      var dcto = vm[1];
      var val1 = parseBRMoney(vm[2].replace('-',''));
      if(vm[2].indexOf('-') === 0) val1 = -val1;
      var saldo = parseBRMoney(vm[3].replace('-',''));
      if(vm[3].indexOf('-') === 0) saldo = -saldo;
      curLancamento = (curLancamento + " " + antes).trim();
      // Se dcto não parece número (é texto), inclui no lançamento
      if(!/^\d+$/.test(dcto)) curLancamento = (curLancamento + " " + dcto).trim();
      flushMov(dcto, val1, saldo);
    } else {
      // Linha de continuação do lançamento
      curLancamento = (curLancamento + " " + line).trim();
    }
  }

  // Filtra ruído: rentab invest, tarifas pequenas (opcional)
  movs = movs.filter(function(m){
    // Descartar lançamentos sem valor significativo
    return m.descricao && m.descricao.length > 2;
  });

  return { movimentos: movs, data_ini: dataIni, data_fim: dataFim, saldo_final: saldoFinal };
}

function parsePDFExtratoText(full){
  var movs = [];
  var curDate = null;
  var dataIni = null, dataFim = null, saldoFinal = null;
  var saldoMatch = full.match(/Saldo total\s*R\$\s*([\d\.,]+)/i);
  if(saldoMatch) saldoFinal = parseBRMoney(saldoMatch[1]);
  var periodoMatch = full.match(/Per[íi]odo:\s*(\d{2}\/\d{2}\/\d{4})\s*a\s*(\d{2}\/\d{2}\/\d{4})/i);
  if(periodoMatch){
    dataIni = brDateToISO(periodoMatch[1]);
    dataFim = brDateToISO(periodoMatch[2]);
  }

  var lines = full.split("\n");
  for(var i = 0; i < lines.length; i++){
    var line = lines[i].trim();
    if(!line) continue;
    // Data: "3 de Junho de 2026" (pode vir colada)
    var dm = line.match(/(\d{1,2})\s+de\s+(Janeiro|Fevereiro|Mar[çc]o|Abril|Maio|Junho|Julho|Agosto|Setembro|Outubro|Novembro|Dezembro)\s+de\s+(\d{4})/i);
    if(dm){
      var mes = MESES_PT[dm[2].toLowerCase()];
      if(mes){
        curDate = dm[3] + "-" + String(mes).padStart(2,"0") + "-" + String(parseInt(dm[1])).padStart(2,"0");
      }
    }
    // Transação: Tipo: "desc" -R$ X,XX R$ Saldo
    // Normaliza aspas curvas → aspas normais
    var ln = line.replace(/[""]/g, '"');
    var tm = ln.match(/(Pix enviado|Pix recebido|Pagamento efetuado|Boleto pago|TED enviado|TED recebido|D[ée]bito|Transfer[êe]ncia|Rendimento|Dep[óo]sito|Tarifa)\s*:\s*"(.+?)"\s*(-?\s*R\$\s*[\d\.]+,\d{2})\s*(-?\s*R\$\s*[\d\.]+,\d{2})/);
    if(tm && curDate){
      var tipo = tm[1], desc = tm[2].trim();
      var valorTxt = tm[3].replace(/\s/g,''), saldoTxt = tm[4].replace(/\s/g,'');
      var signal = valorTxt.indexOf('-') === 0 ? -1 : 1;
      var valor = parseBRMoney(valorTxt.replace('-','')) * signal;
      var saldo = parseBRMoney(saldoTxt.replace('-','')) * (saldoTxt.indexOf('-') === 0 ? -1 : 1);
      movs.push({ data: curDate, tipo: tipo, descricao: desc, valor: valor, saldo_apos: saldo });
    }
  }

  return { movimentos: movs, data_ini: dataIni, data_fim: dataFim, saldo_final: saldoFinal };
}

function parseBRMoney(s){
  s = String(s).replace('R$','').replace(/\s/g,'').replace(/\./g,'').replace(',','.');
  return parseFloat(s) || 0;
}
function brDateToISO(s){
  var p = s.split('/');
  return p[2] + '-' + p[1] + '-' + p[0];
}

async function sha256Short(txt){
  var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
  return Array.from(new Uint8Array(buf).slice(0,8)).map(function(b){ return b.toString(16).padStart(2,"0"); }).join("");
}

function openUploadModal(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  document.getElementById("upConta").value = "inter_pix";
  document.getElementById("upArquivo").value = "";
  document.getElementById("upPreview").style.display = "none";
  document.getElementById("upPreview").innerHTML = "";
  document.getElementById("btnProcessarUpload").textContent = "Processar";
  _parsedMovs = null;
  document.getElementById("modalUpload").classList.add("open");
}
function closeUploadModal(){
  document.getElementById("modalUpload").classList.remove("open");
}

async function processarUpload(){
  var file = document.getElementById("upArquivo").files[0];
  var conta = document.getElementById("upConta").value;

  // Se já foi processado, botão agora é "Importar X movimentos"
  if(_parsedMovs){
    await confirmarImportExtrato(conta);
    return;
  }

  if(!file){ showToast("Selecione um arquivo PDF"); return; }
  var btn = document.getElementById("btnProcessarUpload");
  var origTxt = btn.textContent;
  btn.textContent = "Parseando PDF...";
  btn.disabled = true;
  var result = null;
  try {
    result = await parsePDFExtrato(file);
  } catch(e){
    console.error("Erro parse PDF:", e);
    showToast("Erro: " + (e.message || e));
    btn.textContent = origTxt;
    btn.disabled = false;
    return;
  }
  btn.disabled = false;
  if(!result || !result.movimentos || result.movimentos.length === 0){
    showToast("Não achei movimentos no PDF · Abri o console (F12) para ver o diagnóstico");
    btn.textContent = origTxt;
    var pv = document.getElementById("upPreview");
    pv.innerHTML = '<div class="dre-warning">⚠ Nenhum movimento identificado. O formato do PDF pode ser diferente do esperado. Verificá o console do browser (F12) para ver o texto extraído.</div>';
    pv.style.display = "block";
    return;
  }
  _parsedMovs = result.movimentos;
  _parsedConta = conta;
  _parsedArquivo = file.name;
  _parsedExtra = result;

  var saidas = result.movimentos.filter(function(m){ return m.valor < 0; }).length;
  var entradas = result.movimentos.filter(function(m){ return m.valor > 0; }).length;
  var totalSaidas = result.movimentos.filter(function(m){ return m.valor < 0; }).reduce(function(s,m){ return s+Math.abs(m.valor); }, 0);
  var totalEntradas = result.movimentos.filter(function(m){ return m.valor > 0; }).reduce(function(s,m){ return s+m.valor; }, 0);

  var html = '<div class="pag-info">' +
    '<strong>'+result.movimentos.length+' movimentos</strong> parseados<br>' +
    'Período: ' + (result.data_ini || "?") + ' a ' + (result.data_fim || "?") + '<br>' +
    'Saídas: '+saidas+' · '+fmtBRL(totalSaidas)+'<br>' +
    'Entradas: '+entradas+' · '+fmtBRL(totalEntradas) +
    (result.saldo_final !== null ? '<br>Saldo final: <b>'+fmtBRL(result.saldo_final)+'</b>' : '') +
  '</div>' +
  '<div class="field-hint">Clicá "Importar" para salvar e iniciar conciliação.</div>';
  var pv = document.getElementById("upPreview");
  pv.innerHTML = html;
  pv.style.display = "block";
  document.getElementById("btnProcessarUpload").textContent = "Importar " + result.movimentos.length + " movimentos";
}

async function confirmarImportExtrato(conta){
  if(!_parsedMovs) return;
  // 1) Criar extrato_bancario
  var ext = {
    conta: conta,
    data_ini: _parsedExtra.data_ini,
    data_fim: _parsedExtra.data_fim,
    arquivo_nome: _parsedArquivo,
    total_mov: _parsedMovs.length,
    saldo_final: _parsedExtra.saldo_final,
    uploaded_by: currentUser.username || "system"
  };
  var r = await api("extratos_bancarios", "POST", ext);
  if(!r){ showToast("Erro ao criar extrato"); return; }
  var extratoRow = Array.isArray(r) ? r[0] : r;
  var extratoId = extratoRow.id;

  // 2) Inserir movimentos em lote, com hash de dedupe
  showToast("Importando movimentos...");
  var inserted = 0, skipped = 0;
  // Fazer em chunks de 50 para não estourar URL
  var chunk = [];
  for(var i = 0; i < _parsedMovs.length; i++){
    var m = _parsedMovs[i];
    var hash = await sha256Short(conta + "|" + m.data + "|" + m.valor + "|" + m.descricao + "|" + m.saldo_apos + "|" + i);
    chunk.push({
      extrato_id: extratoId,
      conta: conta,
      data: m.data,
      tipo: m.tipo,
      descricao: m.descricao,
      valor: m.valor,
      saldo_apos: m.saldo_apos,
      hash_dedupe: hash
    });
    if(chunk.length === 50 || i === _parsedMovs.length - 1){
      // Upsert via Prefer: resolution=ignore-duplicates? PostgREST suporta.
      // Use POST com header Prefer para ignorar dup
      try {
        var resp = await fetch(SB_URL + "/rest/v1/movimentos_bancarios", {
          method: "POST",
          headers: Object.assign({}, H, { "Prefer": "resolution=merge-duplicates,return=representation" }),
          body: JSON.stringify(chunk)
        });
        if(resp.ok){
          var data = await resp.json();
          inserted += data.length;
        } else {
          console.error("Falha no chunk", await resp.text());
        }
      } catch(e){ console.error(e); }
      chunk = [];
    }
  }

  showToast(inserted + " movimentos importados ✓");
  _parsedMovs = null;
  closeUploadModal();
  await loadMovimentos();
  renderConciliacao();
}

async function loadMovimentos(){
  var data = await api("movimentos_bancarios?select=*&order=data.desc&limit=10000");
  _allMovs = data || [];
  return _allMovs;
}

function autoMatchSuggestion(mov){
  // Para saídas: busca comprobante pago ±3 dias com valor igual
  if(mov.valor >= 0) return [];
  var abs = Math.abs(mov.valor);
  var mDate = new Date(mov.data + "T00:00:00").getTime();
  var movDesc = (mov.descricao || "").toLowerCase();
  // Palabras clave do Pix (tira códigos tipo "Cp :18236120-")
  var movKeywords = movDesc.replace(/cp\s*:\s*\d+-?/gi, "").replace(/[^a-záéíóúãõâêôçñ\s]/gi, " ").split(/\s+/).filter(function(w){ return w.length >= 3; });

  var cands = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(Math.abs(Number(c.valor_total) - abs) > 0.5) return false;
    var cDateStr = c.data_pagamento || c.data_competencia;
    if(!cDateStr) return false;
    var cDate = new Date(cDateStr + "T00:00:00").getTime();
    if(Math.abs(cDate - mDate) > 3 * 86400000) return false;
    return true;
  });

  // Calcular score: 3 pontos por palavra do Pix que aparece no fornecedor ou descrição do comp
  cands.forEach(function(c){
    var score = 0;
    var compTxt = ((c.fornecedores && c.fornecedores.nome) || "").toLowerCase() + " " + (c.descricao || "").toLowerCase();
    movKeywords.forEach(function(w){
      if(compTxt.indexOf(w.toLowerCase()) >= 0) score += 3;
    });
    // + 1 ponto se data exata
    var cDateStr = c.data_pagamento || c.data_competencia;
    if(cDateStr && cDateStr.slice(0,10) === mov.data) score += 1;
    c._matchScore = score;
  });

  cands.sort(function(a,b){ return b._matchScore - a._matchScore; });
  return cands.slice(0, 5);
}

function renderConciliacao(){
  var el = document.getElementById("concBody");
  var kpisEl = document.getElementById("concKpis");
  var filtEl = document.getElementById("concFiltros");

  var bulkEl = document.getElementById("concBulkActions");
  if(_allMovs.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">🔗</div>Nenhum extrato importado ainda.</div>';
    kpisEl.style.display = "none";
    filtEl.style.display = "none";
    if(bulkEl) bulkEl.style.display = "none";
    return;
  }
  if(bulkEl) bulkEl.style.display = "flex";

  // Filtros
  var status = document.getElementById("concStatusFilter").value;
  var tipo   = document.getElementById("concTipoFilter").value;
  var list = _allMovs.slice();
  // Calcular status derivado por mov
  list.forEach(function(m){
    m._status = m.conciliado ? 'conciliado' : (m.ignorado ? 'ignorado' : (m.valor < 0 && autoMatchSuggestion(m).length > 0 ? 'match' : 'pendente'));
  });
  if(status && status !== 'todos') list = list.filter(function(m){ return m._status === status; });
  if(tipo === 'saida') list = list.filter(function(m){ return m.valor < 0; });
  else if(tipo === 'entrada') list = list.filter(function(m){ return m.valor > 0; });

  // KPIs
  var pend = _allMovs.filter(function(m){ return m._status === 'pendente'; }).length;
  var sugg = _allMovs.filter(function(m){ return m._status === 'match'; }).length;
  var conc = _allMovs.filter(function(m){ return m._status === 'conciliado'; }).length;
  var ign  = _allMovs.filter(function(m){ return m._status === 'ignorado'; }).length;
  kpisEl.innerHTML =
    '<div class="ing-kpi"><div class="ing-kpi-label">Pendentes</div><div class="ing-kpi-value">'+pend+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Com match</div><div class="ing-kpi-value">'+sugg+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Conciliados</div><div class="ing-kpi-value">'+conc+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Ignorados</div><div class="ing-kpi-value">'+ign+'</div></div>';
  kpisEl.style.display = "grid";
  filtEl.style.display = "flex";

  if(list.length === 0){
    el.innerHTML = '<div class="empty">Sem movimentos neste filtro.</div>';
    return;
  }

  var html = '<div class="mov-list">' + list.slice(0, 200).map(function(m){
    var cls = 'status-' + m._status;
    var sign = m.valor < 0 ? 'neg' : 'pos';
    var d = m.data.slice(8,10) + '/' + m.data.slice(5,7);
    var badge = m._status === 'conciliado' ? '<span class="mov-badge conciliado">OK</span>' :
                m._status === 'match' ? '<span class="mov-badge match">sug</span>' :
                m._status === 'ignorado' ? '<span class="mov-badge ignorado">ign</span>' :
                '<span class="mov-badge pendente">—</span>';
    return '<div class="mov-item '+cls+'" data-id="'+m.id+'">' +
             '<div class="mov-data">'+d+'</div>' +
             '<div class="mov-desc">'+escapeHtml(m.descricao||"")+'<span class="tipo">'+(m.tipo||"")+'</span></div>' +
             '<div class="mov-valor '+sign+'">'+(m.valor<0?'−':'+')+fmtBRL(Math.abs(m.valor)).replace('R$ ','')+'</div>' +
             badge +
           '</div>';
  }).join("") + '</div>';
  if(list.length > 200) html += '<div class="field-hint" style="text-align:center;margin-top:8px">Mostrando 200 de '+list.length+'. Filtrá para ver outros.</div>';

  el.innerHTML = html;
  document.getElementById("concSubtitle").textContent = _allMovs.length + " movimentos · " + conc + " conciliados (" + Math.round(100*conc/_allMovs.length) + "%)";

  el.querySelectorAll(".mov-item").forEach(function(it){
    it.addEventListener("click", function(){
      var id = it.dataset.id;
      var mov = _allMovs.find(function(m){ return String(m.id) === String(id); });
      if(mov) openConcModal(mov);
    });
  });
}

function openConcModal(mov){
  _currentMov = mov;
  var sign = mov.valor < 0 ? 'Saída' : 'Entrada';
  var statusHtml = "";
  if(mov.conciliado){
    statusHtml = '<br><span style="color:#3a6a4a;font-weight:700">✓ Já conciliado</span>';
  } else if(mov.ignorado){
    statusHtml = '<br><span style="color:#888;font-weight:700">⊘ Ignorado</span>';
  }
  document.getElementById("concMovInfo").innerHTML =
    '<strong>'+sign+' · '+fmtBRL(Math.abs(mov.valor))+'</strong><br>' +
    fmtDate(mov.data) + ' · ' + (mov.tipo || "") + '<br>' +
    '<span style="font-size:12px">'+escapeHtml(mov.descricao||"")+'</span>' +
    statusHtml;

  var html = "";
  var btnIgn = document.getElementById("btnIgnorarMov");
  var btnCrC = document.getElementById("btnCriarCompDeMov");

  if(mov.conciliado && mov.comprobante_id){
    // Mostrar com quem está conciliado + opção de desvincular
    var compMatched = _allComps.find(function(c){ return String(c.id) === String(mov.comprobante_id); });
    if(compMatched){
      var forn = compMatched.fornecedores ? compMatched.fornecedores.nome : "—";
      var cat = compMatched.categorias_dre ? compMatched.categorias_dre.nome : "—";
      html = '<div class="field-hint" style="margin:8px 0 4px">Conciliado com este comprobante:</div>' +
             '<div class="sug-item" style="background:var(--green-bg);cursor:default">' +
               '<div class="sug-data">'+fmtDate(compMatched.data_pagamento||compMatched.data_competencia)+'</div>' +
               '<div class="sug-desc">'+escapeHtml(compMatched.descricao||"")+'<span class="forne">'+escapeHtml(forn)+' · '+escapeHtml(cat)+'</span></div>' +
               '<div class="sug-valor">'+fmtBRL(compMatched.valor_total)+'</div>' +
               '<button class="btn-match" style="background:#8b3a3a" id="btnDesvincularMov">⊘ Desvincular</button>' +
             '</div>';
    } else {
      html = '<div class="field-hint">Conciliado com comprobante #'+mov.comprobante_id+' (não encontrado no cache)</div>';
    }
    // Esconder "Ignorar" e "Criar"
    if(btnIgn) btnIgn.style.display = "none";
    if(btnCrC) btnCrC.style.display = "none";
  } else if(mov.ignorado){
    html = '<div class="field-hint" style="padding:12px;text-align:center">Movimento ignorado. Para reativar, clicá em <b>Desvincular</b>.</div>' +
           '<div style="text-align:center;margin-top:10px"><button class="btn-match" style="background:#8b3a3a" id="btnDesvincularMov">⊘ Reativar (desvincular)</button></div>';
    if(btnIgn) btnIgn.style.display = "none";
    if(btnCrC) btnCrC.style.display = "none";
  } else {
    // Normal: mostrar sugestões + opções
    if(btnIgn) btnIgn.style.display = "block";
    if(btnCrC) btnCrC.style.display = "block";
    var sugs = autoMatchSuggestion(mov);
    if(sugs.length === 0){
      html = '<div class="field-hint" style="padding:12px;text-align:center">Nenhum comprobante compatível. Podés <b>Criar comprobante</b> ou <b>Ignorar</b> este movimento (ex: transferência interna).</div>';
    } else {
      html = '<div class="field-hint" style="margin:8px 0 4px">Sugestões (valor igual, data ±3d) · ordenadas por score:</div><div class="sug-list">';
      sugs.forEach(function(c){
        var forn = c.fornecedores ? c.fornecedores.nome : "—";
        var score = c._matchScore || 0;
        var stars = score >= 6 ? '⭐⭐⭐' : (score >= 3 ? '⭐⭐' : '⭐');
        var scoreTxt = score >= 6 ? 'forte' : (score >= 3 ? 'médio' : 'fraco');
        html += '<div class="sug-item" data-cid="'+c.id+'" title="Match '+scoreTxt+' (score '+score+')">' +
                  '<div class="sug-data">'+fmtDate(c.data_pagamento||c.data_competencia)+'<br><span style="font-size:11px">'+stars+'</span></div>' +
                  '<div class="sug-desc">'+escapeHtml(c.descricao||"")+'<span class="forne">'+escapeHtml(forn)+'</span></div>' +
                  '<div class="sug-valor">'+fmtBRL(c.valor_total)+'</div>' +
                  '<button class="btn-match" data-cid="'+c.id+'">Match ✓</button>' +
                '</div>';
      });
      html += '</div>';
    }
  }

  document.getElementById("concSugestoes").innerHTML = html;
  // Click no sug/botão → confirma match
  document.getElementById("concSugestoes").querySelectorAll("[data-cid]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      confirmarMatch(b.dataset.cid);
    });
  });
  var btnDes = document.getElementById("btnDesvincularMov");
  if(btnDes) btnDes.addEventListener("click", desvincularMov);

  document.getElementById("modalConc").classList.add("open");
}

async function desvincularMov(){
  if(!_currentMov) return;
  if(!confirm("Desvincular este movimento? Vai voltar a status pendente.")) return;
  var r = await api("movimentos_bancarios?id=eq." + _currentMov.id, "PATCH", {
    comprobante_id: null,
    conciliado: false,
    ignorado: false,
    conciliado_at: null,
    conciliado_por: null
  });
  if(r === null){ showToast("Erro"); return; }
  showToast("Desvinculado ✓");
  closeConcModal();
  await loadMovimentos();
  renderConciliacao();
}

function closeConcModal(){
  document.getElementById("modalConc").classList.remove("open");
  _currentMov = null;
}

async function confirmarMatch(compId){
  if(!_currentMov) return;
  var r = await api("movimentos_bancarios?id=eq." + _currentMov.id, "PATCH", {
    comprobante_id: Number(compId),
    conciliado: true,
    conciliado_at: new Date().toISOString(),
    conciliado_por: currentUser.username || "system"
  });
  if(!r){ showToast("Erro"); return; }
  showToast("Conciliado ✓");
  closeConcModal();
  await loadMovimentos();
  renderConciliacao();
}

async function ignorarMov(){
  if(!_currentMov) return;
  var r = await api("movimentos_bancarios?id=eq." + _currentMov.id, "PATCH", {
    ignorado: true,
    conciliado_at: new Date().toISOString(),
    conciliado_por: currentUser.username || "system"
  });
  if(!r){ showToast("Erro"); return; }
  showToast("Ignorado");
  closeConcModal();
  await loadMovimentos();
  renderConciliacao();
}

async function criarCompDeMov(){
  if(!_currentMov) return;
  if(_currentMov.valor >= 0){ showToast("Só saídas podem virar comprobantes"); return; }
  var mov = _currentMov;   // salva ref antes de fechar modal
  _pendingConcMov = mov;   // flag para auto-conciliar depois do save
  // Pega top sugestão (se houver) para pré-llenar fornecedor + categoria
  var sugTop = autoMatchSuggestion(mov)[0] || null;
  closeConcModal();
  // Abre Despesa Rápida com valores pré-preenchidos
  openRapidaModal();
  // Dar tempo para selects popularem (openRapidaModal é sync mas pode rebajar via DOM)
  document.getElementById("rfDescricao").value = mov.descricao || "";
  document.getElementById("rfValor").value = Math.abs(mov.valor).toFixed(2);
  document.getElementById("rfData").value = mov.data;
  document.getElementById("rfMeio").value = "inter_pix";
  // Se tem top sugestão, hinta fornecedor e categoria
  if(sugTop){
    if(sugTop.fornecedor_id) document.getElementById("rfFornecedor").value = sugTop.fornecedor_id;
    if(sugTop.categoria_dre_id) document.getElementById("rfCategoria").value = sugTop.categoria_dre_id;
    if(sugTop.centro_custo) document.getElementById("rfCentroCusto").value = sugTop.centro_custo;
    showToast("Dados pré-preenchidos da sugestão · revise");
  } else {
    showToast("Dados do extrato preenchidos · escolhe fornecedor e categoria");
  }
}

// Mapear conta de extrato → meio_pagamento
function contaToMeio(conta){
  var c = String(conta || "").toLowerCase();
  if(c.indexOf("bradesco") >= 0) return "bradesco_pix";
  if(c.indexOf("inter") >= 0) return "inter_pix";
  if(c.indexOf("cielo") >= 0) return "outro";
  if(c.indexOf("kamipay") >= 0) return "cripto";
  return "outro";
}

async function confirmarMatchesEmLote(){
  if(!canEditComps()){ showToast("Sem permissão"); return; }
  // Para cada mov pendente de saída com match forte único, auto-concilia
  var candidatos = [];
  _allMovs.forEach(function(m){
    if(m.conciliado || m.ignorado) return;
    if(m.valor >= 0) return;
    var sugs = autoMatchSuggestion(m);
    if(sugs.length === 0) return;
    // Pega o top (maior score) e só aceita se score >= 3 (match médio ou forte)
    var top = sugs[0];
    if((top._matchScore || 0) < 3) return;
    candidatos.push({ mov: m, comp: top });
  });

  if(candidatos.length === 0){ showToast("Nenhum match forte/médio pendente"); return; }
  if(!confirm("Confirmar " + candidatos.length + " matches sugeridos em lote? Isso vai:\n• Vincular cada movimento ao comprobante sugerido\n• Marcar comprobante como pago (se ainda não estiver)\n• Setear meio_pagamento = banco do extrato\n• Criar registro em pagamentos")) return;

  showToast("Processando " + candidatos.length + " matches...");
  var ok = 0, erro = 0;
  var user = currentUser.username || "system";
  var now = new Date().toISOString();

  for(var i = 0; i < candidatos.length; i++){
    var cand = candidatos[i];
    var mov = cand.mov;
    var comp = cand.comp;
    var meio = contaToMeio(mov.conta);
    try {
      // 1. Marcar mov como conciliado
      await api("movimentos_bancarios?id=eq." + mov.id, "PATCH", {
        comprobante_id: comp.id,
        conciliado: true,
        conciliado_at: now,
        conciliado_por: user
      });
      // 2. Atualizar comprobante (estado, meio, data_pagamento se não tinha)
      var patch = { meio_pagamento: meio, updated_at: now };
      if(comp.estado !== 'pago'){
        patch.estado = 'pago';
        patch.valor_pago = comp.valor_total;
        patch.data_pagamento = mov.data;
      } else if(!comp.data_pagamento){
        patch.data_pagamento = mov.data;
      }
      await api("comprobantes?id=eq." + comp.id, "PATCH", patch);
      // 3. Criar pagamento se não existe para esse comprobante+data
      var existingPag = await api("pagamentos?comprobante_id=eq." + comp.id + "&data_pagamento=eq." + mov.data);
      if(!existingPag || existingPag.length === 0){
        await api("pagamentos", "POST", {
          comprobante_id: comp.id,
          valor: Math.abs(Number(mov.valor)) || Number(comp.valor_total),
          data_pagamento: mov.data,
          meio_pagamento: meio,
          observacoes: '[auto-conciliado · extrato ' + mov.conta + ']',
          created_by: user
        });
      }
      ok++;
    } catch(e){
      console.error("Erro conciliando mov", mov.id, e);
      erro++;
    }
  }

  showToast(ok + " conciliados · " + erro + " erros");
  await loadMovimentos();
  await loadComprobantes();
  renderConciliacao();
}

async function ignorarTransferenciasInternas(){
  if(!confirm("Marcar como IGNORADAS todas as entradas Pix recebido de 'LG LOCACOES'? (recargas internas, não são receitas)")) return;
  var candidatos = _allMovs.filter(function(m){
    if(m.ignorado || m.conciliado) return false;
    if(m.valor <= 0) return false; // só entradas
    var desc = (m.descricao || "").toUpperCase();
    return desc.indexOf("LG LOCACOES") >= 0 || desc.indexOf("LG LOCAÇÕES") >= 0 || desc.indexOf("TURISMO LTDA") >= 0;
  });
  if(candidatos.length === 0){ showToast("Nenhuma transferência interna pendente"); return; }
  showToast("Marcando " + candidatos.length + " como ignoradas...");
  var now = new Date().toISOString();
  var user = currentUser.username || "system";
  // Batch PATCH: fazemos em paralelo
  var ids = candidatos.map(function(m){ return m.id; });
  // PostgREST aceita in=(a,b,c) para where
  var r = await api("movimentos_bancarios?id=in.(" + ids.join(",") + ")", "PATCH", {
    ignorado: true,
    conciliado_at: now,
    conciliado_por: user,
    observacoes: 'Transferência interna LG → LG'
  });
  if(r === null){ showToast("Erro"); return; }
  showToast(candidatos.length + " marcadas como ignoradas ✓");
  await loadMovimentos();
  renderConciliacao();
}

async function apagarExtratos(){
  if(!confirm("APAGAR todos os extratos importados e seus movimentos? (NÃO apaga comprobantes nem conciliações passadas)")) return;
  var r1 = await api("movimentos_bancarios?id=gt.0", "DELETE");
  var r2 = await api("extratos_bancarios?id=gt.0", "DELETE");
  showToast("Extratos apagados ✓");
  _allMovs = [];
  renderConciliacao();
}

async function goToConciliacao(){
  showView("viewConciliacao");
  if(_allComps.length === 0) await loadComprobantes();
  await loadMovimentos();
  renderConciliacao();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO SIMPLES NACIONAL (base DAS)
// ═════════════════════════════════════════════════════════════════════
// Faixas Anexo III (serviços gerais) · atualizar se mudar
var SN_ANEXOS = {
  'I':   [[180000,0.04,0],[360000,0.073,5940],[720000,0.095,13860],[1800000,0.107,22500],[3600000,0.143,87300],[4800000,0.19,378000]],
  'II':  [[180000,0.045,0],[360000,0.078,5940],[720000,0.10,13860],[1800000,0.112,22500],[3600000,0.147,85500],[4800000,0.30,720000]],
  'III': [[180000,0.06,0],[360000,0.112,9360],[720000,0.135,17640],[1800000,0.16,35640],[3600000,0.21,125640],[4800000,0.33,648000]],
  'IV':  [[180000,0.045,0],[360000,0.09,8100],[720000,0.102,12420],[1800000,0.14,39780],[3600000,0.22,183780],[4800000,0.33,828000]],
  'V':   [[180000,0.155,0],[360000,0.18,4500],[720000,0.195,9900],[1800000,0.205,17100],[3600000,0.23,62100],[4800000,0.305,540000]]
};
var _snAno = null;

async function renderSimples(){
  if(!_snAno) _snAno = new Date().getFullYear();
  document.getElementById("snAnoAtual").textContent = _snAno;
  var anexo = document.getElementById("snAnexo").value || 'III';
  var faixas = SN_ANEXOS[anexo];

  var el = document.getElementById("snBody");
  el.innerHTML = '<div class="loading">Carregando...</div>';

  // Precisa de reservas + comprobantes
  if(_allComps.length === 0) await loadComprobantes();
  var rsvRes = await loadReservasDRE();
  if(!rsvRes.ok){ el.innerHTML = '<div class="dre-warning">⚠ Erro ao ler reservas</div>'; return; }

  // Calcular receita mensal (12 meses do ano + meses anteriores para RBT12)
  // Função receita de um mês específico (y, m)
  function receitaMes(y, m){
    var ini = new Date(y, m, 1).toISOString().slice(0,10);
    var fim = new Date(y, m+1, 0).toISOString().slice(0,10);
    var total = 0;
    rsvRes.rows.forEach(function(r){
      if(!r.checkin) return;
      var ck = String(r.checkin).slice(0,10);
      if(ck < ini || ck > fim) return;
      var st = String(r.status || "").toLowerCase();
      if(st.indexOf("cancel") >= 0) return;
      total += reservaReceitaPrincipal(r) + reservaReceitaAdicional(r) - reservaDevolucao(r);
    });
    // + receitas em comprobantes grupo=receita
    _allComps.forEach(function(c){
      if(c.estado === 'anulado') return;
      if(!c.categorias_dre || c.categorias_dre.grupo !== 'receita') return;
      if(!c.data_competencia) return;
      if(c.data_competencia < ini || c.data_competencia > fim) return;
      total += Number(c.valor_total) || 0;
    });
    return total;
  }

  function dasPagoMes(y, m){
    var ini = new Date(y, m, 1).toISOString().slice(0,10);
    var fim = new Date(y, m+1, 0).toISOString().slice(0,10);
    var t = 0;
    _allComps.forEach(function(c){
      if(c.estado === 'anulado') return;
      if(!c.categorias_dre || c.categorias_dre.nome !== 'Simples Nacional · DAS') return;
      if(!c.data_competencia) return;
      if(c.data_competencia < ini || c.data_competencia > fim) return;
      t += Number(c.valor_total) || 0;
    });
    return t;
  }

  function calcAliquota(rbt12){
    if(rbt12 <= 0) return { nominal:0, pd:0, efetiva:0, faixa:0 };
    for(var i = 0; i < faixas.length; i++){
      var f = faixas[i]; // [limite, aliq_nominal, deducao]
      if(rbt12 <= f[0]){
        var efetiva = ((rbt12 * f[1]) - f[2]) / rbt12;
        return { nominal:f[1], pd:f[2], efetiva:Math.max(0, efetiva), faixa:i+1 };
      }
    }
    // Acima do limite: sai do Simples
    return { nominal:0, pd:0, efetiva:0, faixa:-1 };
  }

  var rows = [];
  var totalReceita = 0, totalDASDevido = 0, totalDASPago = 0;
  for(var m = 0; m < 12; m++){
    var rec = receitaMes(_snAno, m);
    // RBT12 = soma dos últimos 12 meses (não inclui mês atual)
    var rbt12 = 0;
    for(var k = 1; k <= 12; k++){
      var y2 = _snAno, m2 = m - k;
      while(m2 < 0){ m2 += 12; y2--; }
      rbt12 += receitaMes(y2, m2);
    }
    var aliq = calcAliquota(rbt12);
    var dasDevido = rec * aliq.efetiva;
    var dasPago = dasPagoMes(_snAno, m);
    var diff = dasPago - dasDevido;
    rows.push({ mes: m, rec: rec, rbt12: rbt12, nominal: aliq.nominal, efetiva: aliq.efetiva, faixa: aliq.faixa, dasDevido: dasDevido, dasPago: dasPago, diff: diff });
    totalReceita += rec; totalDASDevido += dasDevido; totalDASPago += dasPago;
  }

  var MESES_LBL = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  var html = '<div class="ing-kpis">' +
    '<div class="ing-kpi hero span2"><div class="ing-kpi-label">Receita bruta ano</div><div class="ing-kpi-value">'+fmtBRL(totalReceita)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">DAS devido</div><div class="ing-kpi-value">'+fmtBRL(totalDASDevido)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">DAS pago</div><div class="ing-kpi-value">'+fmtBRL(totalDASPago)+'</div><div class="ing-kpi-sub" style="color:'+((totalDASPago-totalDASDevido)>=0?'#8fbda0':'#e8b0b0')+'">dif. '+fmtBRL(totalDASPago-totalDASDevido)+'</div></div>' +
  '</div>';

  html += '<div class="ing-table"><div class="ing-table-title">Mês a mês · Anexo '+anexo+'</div>' +
    '<div class="ing-table-row header" style="grid-template-columns:40px 1fr 1fr 60px 1fr 1fr 1fr">' +
      '<div>Mês</div><div>Receita</div><div>RBT12</div><div>Fx</div><div>Devido</div><div>Pago</div><div>Dif</div>' +
    '</div>';
  rows.forEach(function(r){
    var difCls = r.diff >= 0 ? '' : 'style="color:#e8b0b0"';
    html += '<div class="ing-table-row" style="grid-template-columns:40px 1fr 1fr 60px 1fr 1fr 1fr">' +
      '<div>'+MESES_LBL[r.mes]+'</div>' +
      '<div>'+fmtMoney(r.rec)+'</div>' +
      '<div>'+fmtMoney(r.rbt12)+'</div>' +
      '<div>'+(r.faixa>0?r.faixa:'—')+' · '+(r.efetiva*100).toFixed(1)+'%</div>' +
      '<div>'+fmtMoney(r.dasDevido)+'</div>' +
      '<div>'+fmtMoney(r.dasPago)+'</div>' +
      '<div '+difCls+'>'+fmtMoney(r.diff)+'</div>' +
    '</div>';
  });
  html += '<div class="ing-table-row total" style="grid-template-columns:40px 1fr 1fr 60px 1fr 1fr 1fr">' +
    '<div>—</div><div>'+fmtMoney(totalReceita)+'</div><div></div><div></div><div>'+fmtMoney(totalDASDevido)+'</div><div>'+fmtMoney(totalDASPago)+'</div><div>'+fmtMoney(totalDASPago-totalDASDevido)+'</div>' +
  '</div></div>';

  html += '<div class="dre-formula">Alíquota efetiva = (RBT12 × alíquota_nominal − dedução) / RBT12 · DAS devido = receita_mês × alíquota_efetiva · RBT12 = soma das receitas dos 12 meses anteriores.</div>';

  el.innerHTML = html;
  document.getElementById("snSubtitle").textContent = "Anexo " + anexo + " · " + _snAno;
}

function exportSimplesExcel(){
  showToast("TODO: export SN (próxima versão)");
}

async function goToSimples(){
  showView("viewSimples");
  if(!_snAno) _snAno = new Date().getFullYear();
  renderSimples();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO COMISSÕES
// ═════════════════════════════════════════════════════════════════════
function getComPeriodo(){
  return { ini: document.getElementById("comDataIni").value || null, fim: document.getElementById("comDataFim").value || null };
}
function aplicarComPeriodoPreset(preset){
  var hoje = new Date();
  var y = hoje.getFullYear(), m = hoje.getMonth();
  function iso(d){ return d.toISOString().slice(0,10); }
  var ini = "", fim = "";
  if(preset === "mes_atual"){ ini = iso(new Date(y,m,1)); fim = iso(new Date(y,m+1,0)); }
  else if(preset === "mes_anterior"){ ini = iso(new Date(y,m-1,1)); fim = iso(new Date(y,m,0)); }
  else if(preset === "ano_atual"){ ini = iso(new Date(y,0,1)); fim = iso(new Date(y,11,31)); }
  document.getElementById("comDataIni").value = ini;
  document.getElementById("comDataFim").value = fim;
  document.querySelectorAll(".chip-btn[data-com-periodo]").forEach(function(b){
    b.classList.toggle("active", b.dataset.comPeriodo === preset);
  });
  renderComissoes();
}

async function renderComissoes(){
  if(_allComps.length === 0) await loadComprobantes();
  var per = getComPeriodo();
  var list = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return false;
    if(c.categorias_dre.nome !== 'Marketing e comissões canais') return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    return true;
  });
  var total = 0; list.forEach(function(c){ total += Number(c.valor_total)||0; });

  // Receita do período (para % sobre receita)
  var rsvRes = await loadReservasDRE();
  var receita = 0;
  if(rsvRes.ok){
    rsvRes.rows.forEach(function(r){
      if(!r.checkin) return;
      var ck = String(r.checkin).slice(0,10);
      if(per.ini && ck < per.ini) return;
      if(per.fim && ck > per.fim) return;
      var st = String(r.status || "").toLowerCase();
      if(st.indexOf("cancel") >= 0) return;
      receita += reservaReceitaPrincipal(r) + reservaReceitaAdicional(r) - reservaDevolucao(r);
    });
  }
  var pctReceita = receita > 0 ? (total / receita) * 100 : 0;

  // KPIs
  document.getElementById("comKpis").innerHTML =
    '<div class="ing-kpi hero span2"><div class="ing-kpi-label">Total comissões</div><div class="ing-kpi-value">'+fmtBRL(total)+'</div><div class="ing-kpi-sub">'+list.length+' comprobantes · '+pctReceita.toFixed(1)+'% da receita</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Receita</div><div class="ing-kpi-value">'+fmtBRL(receita)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Take rate</div><div class="ing-kpi-value">'+pctReceita.toFixed(1)+'%</div></div>';

  // Breakdown por fornecedor
  var porForn = {};
  list.forEach(function(c){
    var nome = (c.fornecedores && c.fornecedores.nome) ? c.fornecedores.nome : "—";
    if(!porForn[nome]) porForn[nome] = { valor:0, qtd:0 };
    porForn[nome].valor += Number(c.valor_total)||0;
    porForn[nome].qtd++;
  });
  var fornArr = Object.keys(porForn).map(function(k){ return { nome:k, valor:porForn[k].valor, qtd:porForn[k].qtd }; })
    .sort(function(a,b){ return b.valor - a.valor; });

  var fornHtml = '<div class="ing-table"><div class="ing-table-title">Por fornecedor/canal</div>' +
    '<div class="ing-table-row header"><div>Fornecedor</div><div>N</div><div></div><div>R$</div><div>%</div></div>';
  fornArr.forEach(function(k){
    var pct = total > 0 ? (k.valor / total) * 100 : 0;
    fornHtml += '<div class="ing-table-row">' +
      '<div>'+escapeHtml(k.nome)+'</div><div>'+k.qtd+'</div><div></div><div>'+fmtMoney(k.valor)+'</div><div>'+pct.toFixed(0)+'%</div>' +
    '</div>';
  });
  fornHtml += '<div class="ing-table-row total"><div>Total</div><div>'+list.length+'</div><div></div><div>'+fmtMoney(total)+'</div><div>100%</div></div></div>';

  // Lista de comprobantes (click abre)
  var itemsHtml = '<div class="ing-table"><div class="ing-table-title">Movimentos</div>' +
    '<div class="ing-table-row header"><div>Data · Fornecedor</div><div></div><div></div><div>R$</div><div></div></div>';
  list.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });
  list.slice(0, 50).forEach(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    itemsHtml += '<div class="ing-table-row" data-com-id="'+c.id+'">' +
      '<div>'+fmtDate(c.data_competencia)+' · '+escapeHtml(forn)+'</div><div></div><div></div><div>'+fmtMoney(c.valor_total)+'</div><div></div>' +
    '</div>';
  });
  if(list.length > 50) itemsHtml += '<div class="field-hint" style="text-align:center;padding:8px">Mostrando 50 de '+list.length+'</div>';
  itemsHtml += '</div>';

  var el = document.getElementById("comBody");
  el.innerHTML = list.length === 0 ? '<div class="empty"><div class="empty-icon">💰</div>Sem comissões no período.</div>' : (fornHtml + itemsHtml);
  document.getElementById("comSubtitle").textContent = list.length + " comissões · " + fmtBRL(total);

  el.querySelectorAll("[data-com-id]").forEach(function(r){
    r.addEventListener("click", function(){ openCompModal(r.dataset.comId); });
  });
}

function exportComissoesExcel(){
  if(typeof XLSX === 'undefined'){ showToast("XLSX não carregou"); return; }
  var per = getComPeriodo();
  var list = _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre || c.categorias_dre.nome !== 'Marketing e comissões canais') return false;
    if(!c.data_competencia) return false;
    if(per.ini && c.data_competencia < per.ini) return false;
    if(per.fim && c.data_competencia > per.fim) return false;
    return true;
  });
  if(list.length === 0){ showToast("Sem dados"); return; }
  var rows = list.map(function(c){
    return {
      "Data": c.data_competencia || "",
      "Fornecedor": c.fornecedores ? c.fornecedores.nome : "",
      "Descrição": c.descricao || "",
      "Valor": Number(c.valor_total) || 0,
      "Pago em": c.data_pagamento || ""
    };
  });
  var wb = XLSX.utils.book_new();
  var ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{wch:12},{wch:28},{wch:36},{wch:12},{wch:12}];
  XLSX.utils.book_append_sheet(wb, ws, "Comissões");
  var tag = (per.ini && per.fim) ? (per.ini + "_a_" + per.fim) : new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, "NORDAPP_Comissoes_" + tag + ".xlsx");
  showToast("Excel baixado ✓");
}

async function goToComissoes(){
  showView("viewComissoes");
  if(!document.getElementById("comDataIni").value){
    aplicarComPeriodoPreset("ano_atual");
  } else {
    renderComissoes();
  }
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO PESSOAL (Funcionários)
// ═════════════════════════════════════════════════════════════════════
var _editingEmpId = null;
var _activeEmpTab = "dados";

function empregados(){
  return _allFornecedores.filter(function(f){ return f.tipo === 'empregado'; });
}

function pagamentosDoEmpregado(fornecedor_id){
  // Filtra comprobantes de categorias de pessoal (Salários OU Encargos) desse fornecedor
  return _allComps.filter(function(c){
    if(c.estado === 'anulado') return false;
    if(!c.categorias_dre) return false;
    var nome = c.categorias_dre.nome || "";
    var isPessoal = nome === 'Pessoal CLT · Salários' || nome === 'Pessoal CLT · Encargos (INSS/FGTS)';
    if(!isPessoal) return false;
    return String(c.fornecedor_id) === String(fornecedor_id);
  }).sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });
}

// Normalizar strings para match (remover acentos, lowercase)
function normStr(s){
  return (s||"").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\s+/g," ").trim();
}

// Retorna movimentos bancários que parecem corresponder a este funcionário
// Match por: nome (primeiro nome + algum sobrenome), chave_pix, CPF
function movimentosDoEmpregado(emp){
  if(!emp || !Array.isArray(_allMovs)) return [];
  var nomeNorm = normStr(emp.nome);
  var partesNome = nomeNorm.split(" ").filter(function(w){ return w.length >= 3; });
  var pixNorm = normStr(emp.chave_pix);
  var cpfSoLetras = (emp.cnpj_cpf||"").replace(/\D/g, "");
  return _allMovs.filter(function(m){
    if(m.valor >= 0) return false;  // só saídas
    var desc = normStr(m.descricao);
    if(!desc) return false;
    // Match por chave Pix
    if(pixNorm && pixNorm.length >= 5 && desc.indexOf(pixNorm) >= 0) return true;
    // Match por CPF (só dígitos no texto da descrição)
    if(cpfSoLetras && cpfSoLetras.length >= 11){
      var descDigits = (m.descricao||"").replace(/\D/g, "");
      if(descDigits.indexOf(cpfSoLetras) >= 0) return true;
    }
    // Match por nome: precisa pelo menos 2 partes (primeiro nome + sobrenome)
    if(partesNome.length >= 2){
      var matches = partesNome.filter(function(p){ return desc.indexOf(p) >= 0; });
      if(matches.length >= 2) return true;
    } else if(partesNome.length === 1 && partesNome[0].length >= 5){
      if(desc.indexOf(partesNome[0]) >= 0) return true;
    }
    return false;
  });
}

// Combina pagamentos (comprobantes) + movimentos bancários não conciliados a esses comprobantes
function pagamentosCombinados(empId){
  var comps = pagamentosDoEmpregado(empId);
  var emp = _allFornecedores.find(function(x){ return String(x.id) === String(empId); });
  var movs = movimentosDoEmpregado(emp);
  // Movimentos já ligados a comprobantes deste emp são duplicados: filtra
  var compIds = {};
  comps.forEach(function(c){ compIds[c.id] = true; });
  var movsExtras = movs.filter(function(m){ return !m.comprobante_id || !compIds[m.comprobante_id]; });
  // Normalizar movs como "pagamentos virtuais"
  var movsAsPag = movsExtras.map(function(m){
    return {
      _origem: 'extrato',
      id: 'mov_'+m.id,
      mov_id: m.id,
      data_competencia: m.data,
      valor_total: Math.abs(Number(m.valor)||0),
      estado: m.conciliado ? 'pago' : 'extrato',
      categorias_dre: { nome: m.tipo || 'Extrato bancário' },
      fornecedor_id: empId,
      observacoes: m.descricao,
      conta: m.conta
    };
  });
  comps.forEach(function(c){ c._origem = 'comprobante'; });
  var todos = comps.concat(movsAsPag);
  todos.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });
  return todos;
}

async function renderPessoal(){
  if(_allFornecedores.length === 0) await loadFornecedores();
  if(_allComps.length === 0) await loadComprobantes();
  if(_allMovs.length === 0) await loadMovimentos();

  var search = (document.getElementById("pesSearch").value || "").toLowerCase().trim();
  var list = empregados();
  if(search){
    list = list.filter(function(f){
      return (f.nome || "").toLowerCase().indexOf(search) >= 0
          || (f.cargo || "").toLowerCase().indexOf(search) >= 0
          || (f.cnpj_cpf || "").indexOf(search) >= 0;
    });
  }
  list.sort(function(a,b){ return (a.nome||"").localeCompare(b.nome||""); });

  // KPIs
  var totalEmp = list.length;
  var salarioTotal = list.reduce(function(s, f){ return s + (Number(f.salario_base) || 0); }, 0);
  // Pagos este mês
  var hoje = new Date();
  var iniMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0,10);
  var fimMes = new Date(hoje.getFullYear(), hoje.getMonth()+1, 0).toISOString().slice(0,10);
  var pagosMes = 0;
  list.forEach(function(f){
    pagamentosCombinados(f.id).forEach(function(c){
      if(c.data_competencia >= iniMes && c.data_competencia <= fimMes){
        pagosMes += Number(c.valor_total) || 0;
      }
    });
  });

  document.getElementById("pesKpis").innerHTML =
    '<div class="ing-kpi"><div class="ing-kpi-label">Funcionários</div><div class="ing-kpi-value">'+totalEmp+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Folha mensal</div><div class="ing-kpi-value">'+fmtBRL(salarioTotal)+'</div><div class="ing-kpi-sub">base salarial</div></div>' +
    '<div class="ing-kpi span2"><div class="ing-kpi-label">Pago este mês</div><div class="ing-kpi-value">'+fmtBRL(pagosMes)+'</div><div class="ing-kpi-sub">salários + encargos competência '+iniMes.slice(0,7)+'</div></div>';

  var el = document.getElementById("pesBody");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">👤</div>Nenhum funcionário ainda.</div>';
    document.getElementById("pesSubtitle").textContent = "0 funcionários";
    return;
  }

  el.innerHTML = '<div class="pes-list">' + list.map(function(f){
    var pags = pagamentosCombinados(f.id);
    var ultimoPg = pags[0];
    var sub = (f.cargo || "Sem cargo") +
              (f.chave_pix ? ' <span class="pix">pix</span>' : '');
    var valorHtml = f.salario_base ?
      '<div class="pes-item-valor">'+fmtBRL(f.salario_base)+'<span class="lbl">salário</span></div>' :
      (ultimoPg ? '<div class="pes-item-valor">'+fmtBRL(ultimoPg.valor_total)+'<span class="lbl">último pago</span></div>' : '');
    // Últimos 6 pagamentos (mini-tiles)
    var ultimosHtml = '';
    if(pags.length > 0){
      var seis = pags.slice(0, 6);
      ultimosHtml = '<div class="pes-ultimos"><span class="pes-ult-label">Últimos 6:</span>' +
        seis.map(function(c){
          var catShort = 'Sal', clsTag = 'sal';
          if(c._origem === 'extrato'){ catShort = 'Ext'; clsTag = 'ext'; }
          else if(c.categorias_dre && c.categorias_dre.nome && c.categorias_dre.nome.indexOf("Encargos") >= 0){ catShort = 'Enc'; clsTag = 'enc'; }
          var origemTxt = c._origem === 'extrato' ? ' · do extrato bancário' : '';
          return '<span class="pes-ult-chip" title="'+fmtDate(c.data_competencia)+' · '+fmtBRL(c.valor_total)+origemTxt+'">' +
                   '<span class="puc-d">'+(c.data_competencia||"").slice(5,10).replace("-","/")+'</span>' +
                   '<span class="puc-v">'+fmtBRL(c.valor_total)+'</span>' +
                   '<span class="puc-t puc-'+clsTag+'">'+catShort+'</span>' +
                 '</span>';
        }).join("") +
      '</div>';
    }
    return '<div class="pes-item" data-id="'+f.id+'">' +
             '<div class="pes-item-main">' +
               '<div class="pes-item-row">' +
                 '<div>' +
                   '<div class="pes-item-nome">'+escapeHtml(f.nome||"—")+'</div>' +
                   '<div class="pes-item-sub">'+sub+'</div>' +
                 '</div>' +
                 valorHtml +
               '</div>' +
               ultimosHtml +
             '</div>' +
           '</div>';
  }).join("") + '</div>';

  document.getElementById("pesSubtitle").textContent = list.length + " funcionário" + (list.length !== 1 ? "s" : "");

  el.querySelectorAll(".pes-item").forEach(function(it){
    it.addEventListener("click", function(){ openEmpModal(it.dataset.id); });
  });
}

function openEmpModal(id){
  _editingEmpId = id || null;
  var f = id ? _allFornecedores.find(function(x){ return String(x.id) === String(id); }) : null;

  document.getElementById("empModalTitle").textContent = f ? "Editar: " + f.nome : "Novo funcionário";
  document.getElementById("ef_nome").value = f ? (f.nome || "") : "";
  document.getElementById("ef_cpf").value = f ? (f.cnpj_cpf || "") : "";
  document.getElementById("ef_admissao").value = f ? (f.data_admissao || "") : "";
  document.getElementById("ef_cargo").value = f ? (f.cargo || "") : "";
  document.getElementById("ef_salario").value = f ? (f.salario_base || "") : "";
  document.getElementById("ef_email").value = f ? (f.email || "") : "";
  document.getElementById("ef_telefone").value = f ? (f.telefone || "") : "";
  document.getElementById("ef_pix").value = f ? (f.chave_pix || "") : "";
  document.getElementById("ef_pix_tipo").value = f ? (f.pix_tipo || "") : "";
  document.getElementById("ef_endereco").value = f ? (f.endereco || "") : "";
  document.getElementById("ef_obs").value = f ? (f.comentarios || "") : "";

  document.getElementById("btnDeleteEmpregado").style.display = f ? "block" : "none";

  // Show histórico tab only for existing employees
  document.getElementById("empTabHist").style.display = f ? "inline-block" : "none";
  switchEmpTab("dados");
  if(f) renderEmpHistorico(f.id);

  document.getElementById("modalEmpregado").classList.add("open");
}
function closeEmpModal(){
  document.getElementById("modalEmpregado").classList.remove("open");
  _editingEmpId = null;
}

function switchEmpTab(tab){
  _activeEmpTab = tab;
  document.querySelectorAll(".tab-btn[data-emp-tab]").forEach(function(b){
    b.classList.toggle("active", b.dataset.empTab === tab);
  });
  document.getElementById("empTabDados").classList.toggle("active", tab === "dados");
  document.getElementById("empTabHistorico").classList.toggle("active", tab === "historico");
}

function renderEmpHistorico(empId){
  var pags = pagamentosCombinados(empId);
  var total = 0; pags.forEach(function(c){ total += Number(c.valor_total)||0; });
  var qtd12m = 0, total12m = 0;
  var cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 12);
  var cutoffIso = cutoff.toISOString().slice(0,10);
  pags.forEach(function(c){
    if(c.data_competencia >= cutoffIso){ qtd12m++; total12m += Number(c.valor_total)||0; }
  });

  document.getElementById("empHistKpis").innerHTML =
    '<div class="ing-kpi"><div class="ing-kpi-label">Total pago</div><div class="ing-kpi-value">'+fmtBRL(total)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Últ. 12 meses</div><div class="ing-kpi-value">'+fmtBRL(total12m)+'</div><div class="ing-kpi-sub">'+qtd12m+' pags</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Qtd total</div><div class="ing-kpi-value">'+pags.length+'</div></div>';

  var listEl = document.getElementById("empHistList");
  if(pags.length === 0){
    listEl.innerHTML = '<div class="empty">Sem pagamentos registrados.</div>';
    return;
  }
  var html = '<div class="ing-table"><div class="ing-table-title">Movimentos</div>' +
    '<div class="ing-table-row header"><div>Data · Tipo</div><div>Origem</div><div></div><div>R$</div><div></div></div>';
  pags.slice(0, 200).forEach(function(c){
    var tipoTxt, origemTxt, dataAttr;
    if(c._origem === 'extrato'){
      tipoTxt = '📥 ' + (c.observacoes || 'Extrato');
      origemTxt = '<span class="orig-pill orig-ext">extrato · '+escapeHtml(c.conta||'')+'</span>';
      dataAttr = 'data-emp-mov="'+c.mov_id+'"';
    } else {
      var cat = c.categorias_dre ? c.categorias_dre.nome : "—";
      var catShort = cat.indexOf("Encargos") >= 0 ? "Encargos" : "Salário";
      tipoTxt = '📄 ' + catShort;
      origemTxt = '<span class="orig-pill orig-comp">comprobante</span>';
      dataAttr = 'data-emp-comp="'+c.id+'"';
    }
    html += '<div class="ing-table-row" '+dataAttr+'>' +
      '<div>'+fmtDate(c.data_competencia)+' · '+tipoTxt+'</div><div>'+origemTxt+'</div><div></div><div>'+fmtMoney(c.valor_total)+'</div><div></div>' +
    '</div>';
  });
  html += '</div>';
  listEl.innerHTML = html;
  listEl.querySelectorAll("[data-emp-comp]").forEach(function(r){
    r.addEventListener("click", function(){ closeEmpModal(); openCompModal(r.dataset.empComp); });
  });
  listEl.querySelectorAll("[data-emp-mov]").forEach(function(r){
    r.addEventListener("click", function(){ closeEmpModal(); goToConciliacao(); });
  });
}

async function saveEmpregado(){
  if(!canEditFornecedores()){ showToast("Sem permissão"); return; }
  var nome = document.getElementById("ef_nome").value.trim();
  if(!nome){ showToast("Nome obrigatório"); return; }

  var payload = {
    nome: nome,
    tipo: 'empregado',
    categoria: 'Pessoal',
    cnpj_cpf: document.getElementById("ef_cpf").value.trim() || null,
    data_admissao: document.getElementById("ef_admissao").value || null,
    cargo: document.getElementById("ef_cargo").value.trim() || null,
    salario_base: parseFloat(document.getElementById("ef_salario").value) || null,
    email: document.getElementById("ef_email").value.trim() || null,
    telefone: document.getElementById("ef_telefone").value.trim() || null,
    chave_pix: document.getElementById("ef_pix").value.trim() || null,
    pix_tipo: document.getElementById("ef_pix_tipo").value || null,
    endereco: document.getElementById("ef_endereco").value.trim() || null,
    comentarios: document.getElementById("ef_obs").value.trim() || null
  };

  var r;
  if(_editingEmpId){
    r = await api("fornecedores?id=eq." + _editingEmpId, "PATCH", payload);
  } else {
    r = await api("fornecedores", "POST", payload);
  }
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast(_editingEmpId ? "Atualizado ✓" : "Funcionário criado ✓");
  closeEmpModal();
  await loadFornecedores();
  renderPessoal();
}

async function deleteEmpregado(){
  if(!_editingEmpId) return;
  if(!confirm("Apagar este funcionário? (Os pagamentos ficam no histórico)")) return;
  var r = await api("fornecedores?id=eq." + _editingEmpId, "DELETE");
  if(r === null){ showToast("Erro (talvez tenha comprobantes associados)"); return; }
  showToast("Apagado ✓");
  closeEmpModal();
  await loadFornecedores();
  renderPessoal();
}

async function goToPessoal(){
  showView("viewPessoal");
  await renderPessoal();
}

// ─── Histórico global de pagamentos a funcionários ───
async function openHistGlobalPes(){
  if(_allMovs.length === 0) await loadMovimentos();
  // Popular filtro de ano
  var emps = empregados();
  var todos = [];
  emps.forEach(function(e){
    pagamentosCombinados(e.id).forEach(function(p){ p._empId = e.id; todos.push(p); });
  });
  _hgpAllPags = todos;
  var anos = {};
  todos.forEach(function(c){ if(c.data_competencia) anos[c.data_competencia.slice(0,4)] = true; });
  var selAno = document.getElementById("hgpAno");
  selAno.innerHTML = '<option value="">Todos os anos</option>' +
    Object.keys(anos).sort().reverse().map(function(a){ return '<option value="'+a+'">'+a+'</option>'; }).join("");
  // Default: ano atual
  var anoAtual = String(new Date().getFullYear());
  if(anos[anoAtual]) selAno.value = anoAtual;
  document.getElementById("hgpBusca").value = "";
  document.getElementById("hgpMes").value = "";
  document.getElementById("hgpTipo").value = "";
  renderHistGlobalPes();
  document.getElementById("modalHistGlobalPes").classList.add("open");
}

var _hgpAllPags = [];

function _hgpTipoDe(c){
  if(c._origem === 'extrato') return 'extrato';
  var cat = c.categorias_dre ? (c.categorias_dre.nome||"") : "";
  return cat.toLowerCase().indexOf("encargo") >= 0 ? 'encargos' : 'salario';
}

function _hgpFiltered(){
  var empMap = {};
  empregados().forEach(function(e){ empMap[e.id] = e; });
  var busca = (document.getElementById("hgpBusca").value||"").toLowerCase().trim();
  var ano = document.getElementById("hgpAno").value;
  var mes = document.getElementById("hgpMes").value;
  var tipo = document.getElementById("hgpTipo").value;
  var pags = (_hgpAllPags||[]).filter(function(c){
    if(ano && c.data_competencia && c.data_competencia.slice(0,4) !== ano) return false;
    if(mes && c.data_competencia && c.data_competencia.slice(5,7) !== mes) return false;
    if(tipo && _hgpTipoDe(c) !== tipo) return false;
    if(busca){
      var emp = empMap[c._empId || c.fornecedor_id];
      if(!emp) return false;
      if((emp.nome||"").toLowerCase().indexOf(busca) < 0) return false;
    }
    return true;
  });
  pags.sort(function(a,b){ return (b.data_competencia||"").localeCompare(a.data_competencia||""); });
  return { pags: pags, empMap: empMap };
}

function renderHistGlobalPes(){
  var fl = _hgpFiltered();
  var pags = fl.pags, empMap = fl.empMap;

  var total = 0, totalSal = 0, totalEnc = 0, totalExt = 0;
  pags.forEach(function(c){
    var v = Number(c.valor_total)||0; total += v;
    var t = _hgpTipoDe(c);
    if(t === 'encargos') totalEnc += v;
    else if(t === 'extrato') totalExt += v;
    else totalSal += v;
  });

  document.getElementById("hgpKpis").innerHTML =
    '<div class="ing-kpi"><div class="ing-kpi-label">Qtd movimentos</div><div class="ing-kpi-value">'+pags.length+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Total</div><div class="ing-kpi-value">'+fmtBRL(total)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Salários</div><div class="ing-kpi-value">'+fmtBRL(totalSal)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Encargos</div><div class="ing-kpi-value">'+fmtBRL(totalEnc)+'</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Só extrato</div><div class="ing-kpi-value">'+fmtBRL(totalExt)+'</div></div>';

  var body = document.getElementById("hgpBody");
  if(pags.length === 0){
    body.innerHTML = '<div class="empty" style="padding:20px;text-align:center;color:var(--text-soft)">Nenhum pagamento com estes filtros</div>';
    return;
  }
  var html = '<div class="ing-table"><div class="ing-table-row header"><div>Data</div><div>Funcionário</div><div>Tipo</div><div>Origem</div><div>Valor</div></div>';
  pags.slice(0, 500).forEach(function(c){
    var emp = empMap[c._empId || c.fornecedor_id];
    var t = _hgpTipoDe(c);
    var tipoTxt = t === 'encargos' ? '🧾 Encargos' : (t === 'extrato' ? '📥 Extrato' : '💵 Salário');
    var origemTxt = c._origem === 'extrato'
      ? '<span class="orig-pill orig-ext">extrato · '+escapeHtml(c.conta||'')+'</span>'
      : '<span class="orig-pill orig-comp">comprobante</span>';
    var dataAttr = c._origem === 'extrato' ? 'data-hgp-mov="'+c.mov_id+'"' : 'data-hgp-comp="'+c.id+'"';
    html += '<div class="ing-table-row" '+dataAttr+'>' +
      '<div>'+fmtDate(c.data_competencia)+'</div>' +
      '<div>'+escapeHtml(emp ? emp.nome||"—" : "—")+'</div>' +
      '<div>'+tipoTxt+'</div>' +
      '<div>'+origemTxt+'</div>' +
      '<div><b>'+fmtMoney(c.valor_total)+'</b></div>' +
    '</div>';
  });
  html += '</div>';
  if(pags.length > 500) html += '<div class="empty" style="padding:10px;text-align:center;color:var(--text-soft)">Mostrando os 500 mais recentes</div>';
  body.innerHTML = html;
  body.querySelectorAll("[data-hgp-comp]").forEach(function(r){
    r.addEventListener("click", function(){
      document.getElementById("modalHistGlobalPes").classList.remove("open");
      openCompModal(r.dataset.hgpComp);
    });
  });
  body.querySelectorAll("[data-hgp-mov]").forEach(function(r){
    r.addEventListener("click", function(){
      document.getElementById("modalHistGlobalPes").classList.remove("open");
      goToConciliacao();
    });
  });
}

function exportHistGlobalPes(){
  if(typeof XLSX === 'undefined'){ showToast("Biblioteca XLSX não carregada"); return; }
  var fl = _hgpFiltered();
  var pags = fl.pags, empMap = fl.empMap;
  var rows = pags.map(function(c){
    var emp = empMap[c._empId || c.fornecedor_id] || {};
    var t = _hgpTipoDe(c);
    return {
      Data: c.data_competencia || "",
      Funcionario: emp.nome || "",
      CPF: emp.cnpj_cpf || "",
      Cargo: emp.cargo || "",
      Tipo: t === 'encargos' ? "Encargos" : (t === 'extrato' ? "Extrato" : "Salário"),
      Origem: c._origem === 'extrato' ? ("Extrato " + (c.conta||"")) : "Comprobante",
      Categoria: c.categorias_dre ? (c.categorias_dre.nome||"") : "",
      Estado: c.estado || "",
      Valor: Number(c.valor_total)||0,
      Observacoes: c.observacoes || ""
    };
  });
  var ws = XLSX.utils.json_to_sheet(rows);
  var wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Pagamentos");
  var fname = "pagamentos_funcionarios_" + new Date().toISOString().slice(0,10) + ".xlsx";
  XLSX.writeFile(wb, fname);
  showToast("Excel exportado ✓");
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO ANULADOS (Auditoria de movimentos apagados)
// ═════════════════════════════════════════════════════════════════════
async function renderAnulados(){
  // Busca comprobantes anulados (não usa cache pois pode ter estado antigo)
  var list = await api("comprobantes?select=*,fornecedores(nome),categorias_dre(nome)&estado=eq.anulado&order=anulado_at.desc&limit=5000") || [];

  var el = document.getElementById("anuBody");
  if(list.length === 0){
    el.innerHTML = '<div class="empty"><div class="empty-icon">🗑</div>Nenhum comprobante anulado.</div>';
    document.getElementById("anuKpis").innerHTML = "";
    document.getElementById("anuSubtitle").textContent = "0 anulados";
    return;
  }

  var total = 0; list.forEach(function(c){ total += Number(c.valor_total) || 0; });
  var porUsuario = {};
  list.forEach(function(c){
    var u = c.anulado_por || "—";
    porUsuario[u] = (porUsuario[u] || 0) + 1;
  });
  var topUser = Object.keys(porUsuario).sort(function(a,b){ return porUsuario[b]-porUsuario[a]; })[0];

  document.getElementById("anuKpis").innerHTML =
    '<div class="ing-kpi hero span2"><div class="ing-kpi-label">Total anulado</div><div class="ing-kpi-value">'+fmtBRL(total)+'</div><div class="ing-kpi-sub">'+list.length+' movimentos</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Quem anulou mais</div><div class="ing-kpi-value" style="font-size:14px">'+escapeHtml(topUser || "—")+'</div><div class="ing-kpi-sub">'+(porUsuario[topUser]||0)+' anulações</div></div>' +
    '<div class="ing-kpi"><div class="ing-kpi-label">Usuários</div><div class="ing-kpi-value">'+Object.keys(porUsuario).length+'</div></div>';

  var html = '<div class="ing-table"><div class="ing-table-title">Movimentos anulados</div>' +
    '<div class="ing-table-row header"><div>Data · Quem</div><div></div><div></div><div>R$</div><div></div></div>';
  list.forEach(function(c){
    var forn = c.fornecedores ? c.fornecedores.nome : "—";
    var quando = c.anulado_at ? new Date(c.anulado_at).toLocaleDateString('pt-BR') : "—";
    html += '<div class="ing-table-row" data-anu-id="'+c.id+'" title="'+escapeHtml(c.anulado_motivo||'')+'">' +
      '<div>'+quando+' · <b>'+escapeHtml(c.anulado_por||"—")+'</b><br><span style="font-size:11px;opacity:0.7">'+escapeHtml(forn)+' · '+escapeHtml(c.descricao||"")+'</span><br><span style="font-size:11px;color:#f0d890">motivo: '+escapeHtml(c.anulado_motivo||"—")+'</span></div>' +
      '<div></div><div></div>' +
      '<div>'+fmtMoney(c.valor_total)+'</div><div></div>' +
    '</div>';
  });
  html += '<div class="ing-table-row total"><div>Total</div><div></div><div></div><div>'+fmtMoney(total)+'</div><div></div></div></div>';

  el.innerHTML = html;
  document.getElementById("anuSubtitle").textContent = list.length + " comprobantes anulados";

  el.querySelectorAll("[data-anu-id]").forEach(function(r){
    r.addEventListener("click", function(){ openCompModal(r.dataset.anuId); });
  });
}

async function goToAnulados(){
  showView("viewAnulados");
  await renderAnulados();
}

// ═════════════════════════════════════════════════════════════════════
// MÓDULO CALENDÁRIO DE DISPONIBILIDADE
// ═════════════════════════════════════════════════════════════════════
var _calMes = null; // {y, m}
var _calReservas = null;
// 9 lofts + Casa Nordestina (mesmas unidades do módulo Ingresos)
var UNIDADES_CANONICAS = ['Loft 01','Loft 04','Loft 05','Loft 07','Loft 08','Loft 09','Loft 10','Loft 11','Casa Nordestina'];

function calMesLabel(y, m){
  var s = new Date(y, m, 1).toLocaleDateString('pt-BR', { month:'long', year:'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

async function loadCalReservas(y, m){
  // Fetch reservas del período (incluindo que cruzam meses)
  var firstDay = new Date(y, m, 1).toISOString().slice(0,10);
  var lastDay = new Date(y, m+1, 0).toISOString().slice(0,10);
  var q = "nordapp_reservas?select=id,apto,checkin,checkout,nome,canal,adultos,criancas,idades_criancas,cafe,cozinheira,adic_early_ci,adic_late_co,pago_anticipo,pago_saldo,anticipo,saldo_cobrado,total,status" +
    "&or=(and(checkin.lte." + lastDay + ",checkout.gte." + firstDay + "))" +
    "&limit=500";
  return await api(q) || [];
}

function reservaCategoria(r){
  var st = String(r.status || "").toLowerCase();
  if(st.indexOf("cancel") >= 0) return "cancelada";
  if(st === 'pre_reserva' || st.indexOf("pré") >= 0) return "preRes";
  // Com pago: tem pago_anticipo com valor (não null nem vazio)
  var temPago = (r.pago_anticipo && String(r.pago_anticipo).trim() !== "") || (r.pago_saldo && String(r.pago_saldo).trim() !== "");
  return temPago ? "comPag" : "semPag";
}

async function renderCalendario(){
  if(!_calMes){
    var hoje = new Date();
    _calMes = { y: hoje.getFullYear(), m: hoje.getMonth() };
  }
  var y = _calMes.y, m = _calMes.m;
  document.getElementById("calMesAtual").textContent = calMesLabel(y, m);

  var el = document.getElementById("calBody");
  el.innerHTML = '<div class="loading">Carregando...</div>';

  _calReservas = await loadCalReservas(y, m);

  var daysInMonth = new Date(y, m+1, 0).getDate();
  var hojeISO = new Date().toISOString().slice(0,10);

  // Unidades: canônicas + extras que aparecerem
  var aptosSet = {};
  UNIDADES_CANONICAS.forEach(function(u){ aptosSet[u] = true; });
  _calReservas.forEach(function(r){
    if(r.apto) aptosSet[r.apto] = true;
  });
  var aptos = Object.keys(aptosSet).sort(function(a,b){
    // Casa Nordestina al final, demás alfabético
    if(a.indexOf('Casa') >= 0) return 1;
    if(b.indexOf('Casa') >= 0) return -1;
    return a.localeCompare(b);
  });

  // Grid template: 110px para unidade + 1fr para cada día
  var gridCols = '110px repeat(' + daysInMonth + ', minmax(36px, 1fr))';
  el.style.gridTemplateColumns = gridCols;

  var html = "";
  // Header row
  html += '<div class="cal-unit header">Unidade</div>';
  var DOW = ['D','S','T','Q','Q','S','S'];
  for(var d = 1; d <= daysInMonth; d++){
    var dt = new Date(y, m, d);
    var dow = dt.getDay(); // 0=Dom
    var iso = dt.toISOString().slice(0,10);
    var isWeekend = (dow === 5 || dow === 6);
    var isHoje = iso === hojeISO;
    var cls = 'cal-header-day';
    if(isWeekend) cls += ' weekend';
    if(isHoje) cls += ' hoje';
    html += '<div class="'+cls+'"><div class="dow">'+DOW[dow]+'</div><div class="n">'+d+'</div></div>';
  }

  // Rows por apto
  aptos.forEach(function(apto){
    html += '<div class="cal-unit">'+escapeHtml(apto)+'</div>';
    // Celdas
    for(var d = 1; d <= daysInMonth; d++){
      var dt = new Date(y, m, d);
      var dow = dt.getDay();
      var iso = dt.toISOString().slice(0,10);
      var cls = 'cal-cell';
      if(dow === 5 || dow === 6) cls += ' weekend';
      if(iso === hojeISO) cls += ' hoje';
      html += '<div class="'+cls+'" data-apto="'+escapeHtml(apto)+'" data-dia="'+d+'"></div>';
    }
  });

  el.innerHTML = html;

  // Agora inserir as reservas como barras posicionadas absolutamente dentro das linhas
  // Usamos position:absolute relativo a .cal-grid
  var monthIni = new Date(y, m, 1);
  var monthFim = new Date(y, m, daysInMonth);

  // Calcular layout: primeiro día = col 2 (col 1 é unidade), cada día ocupa 1/(daysInMonth) do width restante
  // Melhor: medimos depois do render. Usamos offsetLeft/offsetWidth das celdas.
  // Delay para o layout se estabilizar
  setTimeout(function(){
    aptos.forEach(function(apto){
      // Filtra reservas deste apto que intersectam o mês
      var rs = _calReservas.filter(function(r){
        if((r.apto || "") !== apto) return false;
        if(!r.checkin || !r.checkout) return false;
        var ci = new Date(r.checkin + "T00:00:00");
        var co = new Date(r.checkout + "T00:00:00");
        return co >= monthIni && ci <= monthFim;
      });
      rs.forEach(function(r){
        var ci = new Date(r.checkin + "T00:00:00");
        var co = new Date(r.checkout + "T00:00:00");
        // Clamp to month
        var startDate = ci < monthIni ? monthIni : ci;
        var endDate   = co > monthFim ? new Date(y, m, daysInMonth) : co;
        var startDay = startDate.getDate();
        var endDay = endDate.getDate();

        // Pegar células de ancla (primeira) e última para calcular posição
        var startCell = el.querySelector('[data-apto="' + CSS.escape(apto) + '"][data-dia="' + startDay + '"]');
        var endCell = el.querySelector('[data-apto="' + CSS.escape(apto) + '"][data-dia="' + endDay + '"]');
        if(!startCell || !endCell) return;

        var gridRect = el.getBoundingClientRect();
        var sRect = startCell.getBoundingClientRect();
        var eRect = endCell.getBoundingClientRect();

        var left = sRect.left - gridRect.left + 2;
        var width = (eRect.left + eRect.width) - sRect.left - 4;
        var top = sRect.top - gridRect.top + 2;
        var height = sRect.height - 4;

        var cat = reservaCategoria(r);
        var bar = document.createElement('div');
        bar.className = 'cal-reserva ' + cat;
        bar.style.left = left + 'px';
        bar.style.top = top + 'px';
        bar.style.width = width + 'px';
        bar.style.height = height + 'px';
        bar.style.position = 'absolute';
        bar.style.bottom = 'auto';

        // Conteúdo: nome + pax + serviços
        var pax = (r.adultos || 0);
        var paxTxt = pax + 'A';
        if(r.criancas && r.criancas > 0) paxTxt += '+' + r.criancas + 'C';
        var servs = [];
        if(r.cafe) servs.push('☕');
        if(r.cozinheira) servs.push('👩‍🍳');
        if(r.adic_early_ci) servs.push('🌅');
        if(r.adic_late_co) servs.push('🌙');
        var servTxt = servs.join(' ');
        var nome = (r.nome || "—").split(' ')[0]; // primeiro nome
        if((r.nome||"").split(' ').length > 1){
          var parts = (r.nome||"").split(' ');
          nome = parts[0] + ' ' + parts[parts.length-1].charAt(0);
        }
        bar.innerHTML = '<div class="r-nome">' + escapeHtml(nome) + ' · ' + paxTxt + (servTxt ? ' ' + servTxt : '') + '</div>' +
                        '<div class="r-meta">' + fmtDate(r.checkin) + '–' + fmtDate(r.checkout) + '</div>';
        // Tooltip resumido: Nome Lx · dd/mm-dd/mm · 2A+1C · ☕👩‍🍳 · Ttal R$X · Sal R$Y
        function ddmm(iso){ if(!iso) return ''; var p = iso.slice(0,10).split('-'); return p[2]+'/'+p[1]; }
        var nomeCurto = (function(){
          var ps = String(r.nome || '—').trim().split(/\s+/);
          if(ps.length === 1) return ps[0];
          return ps[0] + ' ' + ps[ps.length-1].charAt(0) + '.';
        })();
        var svcShort = servs.join('');
        var totalNum = Number(r.total) || 0;
        var pagoNum = (Number(r.anticipo)||0) + (Number(r.saldo_cobrado)||0);
        var saldoNum = totalNum - pagoNum;
        var tt = nomeCurto + ' · ' + ddmm(r.checkin) + '-' + ddmm(r.checkout) + ' · ' + paxTxt;
        if(svcShort) tt += ' · ' + svcShort;
        tt += ' · Ttal R$ ' + Math.round(totalNum).toLocaleString('pt-BR');
        if(saldoNum > 0) tt += ' · Sal R$ ' + Math.round(saldoNum).toLocaleString('pt-BR');
        bar.title = tt;
        bar.addEventListener('click', function(){
          openFichaHospede(r.id);
        });
        el.appendChild(bar);
      });
    });
  }, 50);

  document.getElementById("calSubtitle").textContent = aptos.length + " unidades · " + _calReservas.length + " reservas no mês";
}

function calGoMes(delta){
  var y = _calMes.y, m = _calMes.m + delta;
  while(m < 0){ m += 12; y--; }
  while(m > 11){ m -= 12; y++; }
  _calMes = { y: y, m: m };
  renderCalendario();
}

async function goToCalendario(){
  showView("viewCalendario");
  if(!_calMes){
    var hoje = new Date();
    _calMes = { y: hoje.getFullYear(), m: hoje.getMonth() };
  }
  renderCalendario();
}

// ═════════════════════════════════════════════════════════════════════
// HÓSPEDES · CRM
// ═════════════════════════════════════════════════════════════════════
var _hospedesData = [];
var _hospedeAtual = null;
var _hospedeReservas = [];

function hospCategoria(h){
  if(h.blacklist) return 'blacklist';
  var n = Number(h.total_estadias)||0;
  if(n >= 5) return 'fiel';
  if(n >= 2) return 'recorrente';
  if(n === 1) return 'novo';
  return 'sem_estadia';
}

function hospBadges(h){
  var out = [];
  if(h.blacklist) out.push('<span class="hb hb-bl">🚫 Blacklist</span>');
  if(Array.isArray(h.tags) && h.tags.indexOf('VIP') >= 0) out.push('<span class="hb hb-vip">💎 VIP</span>');
  var cat = hospCategoria(h);
  if(cat === 'fiel') out.push('<span class="hb hb-fiel">⭐ Fiel</span>');
  else if(cat === 'recorrente') out.push('<span class="hb hb-rec">🔄 Recorrente</span>');
  else if(cat === 'novo') out.push('<span class="hb hb-novo">🆕 Novo</span>');
  (h.tags || []).filter(function(t){ return t !== 'VIP'; }).forEach(function(t){
    out.push('<span class="hb hb-tag">'+escapeHtml(t)+'</span>');
  });
  // Aniversário este mês
  if(h.data_nascimento){
    var dn = new Date(h.data_nascimento);
    if(dn.getMonth() === new Date().getMonth()) out.push('<span class="hb hb-bday">🎂 Aniversário</span>');
  }
  return out.join('');
}

async function goToHospedes(){
  showView("viewHospedes");
  await loadHospedesData();
}

async function loadHospedesData(){
  var r = await api("hospedes_stats?order=ultima_estadia.desc.nullslast");
  _hospedesData = r || [];
  // Popular filtro de países
  var paises = {};
  _hospedesData.forEach(function(h){ if(h.pais_residencia) paises[h.pais_residencia] = true; });
  var selP = document.getElementById("hospPais");
  var valAnterior = selP.value;
  selP.innerHTML = '<option value="">Todos os países</option>' +
    Object.keys(paises).sort().map(function(p){ return '<option value="'+escapeHtml(p)+'">'+escapeHtml(p)+'</option>'; }).join("");
  selP.value = valAnterior;
  // KPIs
  var total = _hospedesData.length;
  var fieis = _hospedesData.filter(function(h){ return hospCategoria(h) === 'fiel'; }).length;
  var rec = _hospedesData.filter(function(h){ return hospCategoria(h) === 'recorrente'; }).length;
  var novos = _hospedesData.filter(function(h){ return hospCategoria(h) === 'novo'; }).length;
  document.getElementById("hospKpiTotal").textContent = total;
  document.getElementById("hospKpiFieis").textContent = fieis;
  document.getElementById("hospKpiRec").textContent = rec;
  document.getElementById("hospKpiNovos").textContent = novos;
  renderHospedesTabela();
}

function renderHospedesTabela(){
  var busca = (document.getElementById("hospBusca").value || "").toLowerCase().trim();
  var cat = document.getElementById("hospCategoria").value;
  var pais = document.getElementById("hospPais").value;
  var ult = document.getElementById("hospUltima").value;
  var ord = document.getElementById("hospOrden").value;

  var hoje = new Date();
  var filtered = _hospedesData.filter(function(h){
    if(busca){
      var hay = [(h.nome||""), (h.documento||""), (h.email||""), (h.telefone||"")].join(" ").toLowerCase();
      if(hay.indexOf(busca) < 0) return false;
    }
    if(cat === 'vip' && !(Array.isArray(h.tags) && h.tags.indexOf('VIP') >= 0)) return false;
    if(cat === 'blacklist' && !h.blacklist) return false;
    if(['fiel','recorrente','novo'].indexOf(cat) >= 0 && hospCategoria(h) !== cat) return false;
    if(pais && h.pais_residencia !== pais) return false;
    if(ult){
      var ue = h.ultima_estadia ? new Date(h.ultima_estadia) : null;
      if(ult === 'nunca' && ue) return false;
      if(ult !== 'nunca' && !ue) return false;
      if(ult === 'old' && ue){
        var dias = (hoje - ue) / 86400000;
        if(dias <= 365) return false;
      }
      if(['30','90','180','365'].indexOf(ult) >= 0 && ue){
        var dias = (hoje - ue) / 86400000;
        if(dias > Number(ult)) return false;
      }
    }
    return true;
  });

  // Ordenação
  filtered.sort(function(a,b){
    if(ord === 'total_desc') return (Number(b.total_gasto)||0) - (Number(a.total_gasto)||0);
    if(ord === 'estadias_desc') return (Number(b.total_estadias)||0) - (Number(a.total_estadias)||0);
    if(ord === 'nome_asc') return (a.nome||"").localeCompare(b.nome||"");
    // ultima_desc default
    var ua = a.ultima_estadia ? new Date(a.ultima_estadia).getTime() : 0;
    var ub = b.ultima_estadia ? new Date(b.ultima_estadia).getTime() : 0;
    return ub - ua;
  });

  var tbody = document.getElementById("hospTbody");
  if(filtered.length === 0){
    tbody.innerHTML = '<tr><td colspan="8" class="empty" style="text-align:center;padding:20px;color:var(--text-soft)">Nenhum hóspede corresponde aos filtros</td></tr>';
    return;
  }
  tbody.innerHTML = filtered.map(function(h){
    var contato = [];
    if(h.telefone) contato.push('📱 '+escapeHtml(h.telefone));
    if(h.email) contato.push('✉ '+escapeHtml(h.email));
    var ult = h.ultima_estadia ? fmtDate(h.ultima_estadia) : '—';
    var diasHa = '';
    if(h.ultima_estadia){
      var d = Math.floor((hoje - new Date(h.ultima_estadia))/86400000);
      diasHa = ' <span class="hosp-dias-ha">('+(d===0?'hoje':(d===1?'ontem':'há '+d+'d'))+')</span>';
    }
    var total = Number(h.total_gasto)||0;
    return '<tr data-id="'+h.hospede_id+'">'+
      '<td><div class="hosp-nome">'+escapeHtml(h.nome||"—")+'</div><div class="hosp-badges">'+hospBadges(h)+'</div></td>'+
      '<td class="hosp-contato">'+contato.join('<br>')+'</td>'+
      '<td>'+escapeHtml(h.pais_residencia || h.nacionalidade || '—')+'</td>'+
      '<td style="text-align:center"><b>'+(h.total_estadias||0)+'</b></td>'+
      '<td>'+ult+diasHa+'</td>'+
      '<td>'+escapeHtml(h.ultima_unidade||'—')+'</td>'+
      '<td style="text-align:right"><b>R$ '+total.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</b></td>'+
      '<td><button class="btn-ghost btn-sm" data-abrir="'+h.hospede_id+'">Ver →</button></td>'+
    '</tr>';
  }).join("");
  tbody.querySelectorAll("[data-abrir]").forEach(function(b){
    b.onclick = function(){ openFichaHospedeCRM(b.dataset.abrir); };
  });
  tbody.querySelectorAll("tr[data-id]").forEach(function(tr){
    tr.style.cursor = 'pointer';
    tr.onclick = function(e){ if(e.target.closest('button')) return; openFichaHospedeCRM(tr.dataset.id); };
  });
}

async function openFichaHospedeCRM(id){
  var h = _hospedesData.find(function(x){ return String(x.hospede_id) === String(id); });
  if(!h) return;
  _hospedeAtual = h;
  // Buscar reservas do hóspede
  var r = await api("nordapp_reservas?hospede_id=eq." + id + "&select=id,codigo_reserva,apto,checkin,checkout,adultos,criancas,total,status,canal&order=checkin.desc");
  _hospedeReservas = r || [];
  renderHospedeFicha();
  document.getElementById("modalHospede").classList.add("open");
}

function renderHospedeFicha(){
  var h = _hospedeAtual;
  var noitesTot = Number(h.noites_totais)||0;
  var ticket = Number(h.ticket_medio)||0;
  var total = Number(h.total_gasto)||0;
  var est = Number(h.total_estadias)||0;
  document.getElementById("hospFichaTitle").textContent = "Ficha · " + (h.nome || "—");

  // KPIs
  var kpisHtml = '<div class="hosp-f-kpis">'+
    '<div class="hfk"><div class="hfk-n">'+est+'</div><div class="hfk-l">Estadias</div></div>'+
    '<div class="hfk"><div class="hfk-n">'+noitesTot+'</div><div class="hfk-l">Noites</div></div>'+
    '<div class="hfk"><div class="hfk-n">R$ '+total.toLocaleString("pt-BR",{minimumFractionDigits:0,maximumFractionDigits:0})+'</div><div class="hfk-l">Total gasto</div></div>'+
    '<div class="hfk"><div class="hfk-n">R$ '+ticket.toLocaleString("pt-BR",{minimumFractionDigits:0,maximumFractionDigits:0})+'</div><div class="hfk-l">Ticket médio</div></div>'+
  '</div>';

  // Dados editáveis
  var tagsVal = Array.isArray(h.tags) ? h.tags.join(", ") : "";
  var dadosHtml = '<div class="hosp-f-section"><h4>📇 Dados de contato</h4>'+
    '<div class="row-2">'+
      '<div><label>Nome</label><input id="hfNome" type="text" value="'+escapeHtml(h.nome||"")+'"></div>'+
      '<div><label>CPF/Passaporte</label><input id="hfDoc" type="text" value="'+escapeHtml(h.documento||"")+'"></div>'+
    '</div>'+
    '<div class="row-2">'+
      '<div><label>Email</label><input id="hfEmail" type="email" value="'+escapeHtml(h.email||"")+'"></div>'+
      '<div><label>Telefone</label><input id="hfTel" type="tel" value="'+escapeHtml(h.telefone||"")+'"></div>'+
    '</div>'+
    '<div class="row-2">'+
      '<div><label>Nacionalidade</label><input id="hfNac" type="text" value="'+escapeHtml(h.nacionalidade||"")+'"></div>'+
      '<div><label>País de residência</label><input id="hfPais" type="text" value="'+escapeHtml(h.pais_residencia||"")+'"></div>'+
    '</div>'+
    '<div class="row-2">'+
      '<div><label>Data de nascimento</label><input id="hfNasc" type="date" value="'+(h.data_nascimento||"")+'"></div>'+
      '<div><label>Tags (vírgula, ex: VIP, Família)</label><input id="hfTags" type="text" value="'+escapeHtml(tagsVal)+'"></div>'+
    '</div>'+
    '<div class="row-2">'+
      '<div><label><input id="hfBl" type="checkbox" '+(h.blacklist?"checked":"")+'> 🚫 Blacklist (não aceitar reservas)</label></div>'+
    '</div>'+
  '</div>';

  var notasHtml = '<div class="hosp-f-section"><h4>📝 Notas internas e preferências</h4>'+
    '<label>Notas internas</label><textarea id="hfNotas" rows="3" placeholder="Ex: Prefere check-in tardio. Reclamou do ruído em 2024.">'+escapeHtml(h.notas_internas||"")+'</textarea>'+
    '<label>Preferências</label><textarea id="hfPref" rows="2" placeholder="Ex: Alérgico a camarão. Gosta de café forte.">'+escapeHtml(h.preferencias||"")+'</textarea>'+
  '</div>';

  // Histórico de reservas
  var histHtml = '<div class="hosp-f-section"><h4>🗂 Histórico de reservas ('+_hospedeReservas.length+')</h4>';
  if(_hospedeReservas.length === 0){
    histHtml += '<div class="empty" style="padding:14px;text-align:center;color:var(--text-soft)">Sem reservas vinculadas</div>';
  } else {
    histHtml += '<table class="hosp-hist"><thead><tr><th>Código</th><th>Check-in → Check-out</th><th>Apto</th><th>Pax</th><th>Canal</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>';
    _hospedeReservas.forEach(function(r){
      var noites = (r.checkin && r.checkout) ? Math.round((new Date(r.checkout)-new Date(r.checkin))/86400000) : 0;
      var pax = (r.adultos||0)+"A"+(r.criancas>0?"+"+r.criancas+"C":"");
      var totR = Number(r.total)||0;
      var cod = r.codigo_reserva || ("#"+r.id);
      var stCls = r.status === 'confirmada' ? 'ok' : (r.status === 'cancelada' || r.status === 'expirada' ? 'bad' : '');
      histHtml += '<tr>'+
        '<td><b>'+escapeHtml(cod)+'</b></td>'+
        '<td>'+fmtDate(r.checkin)+' → '+fmtDate(r.checkout)+' ('+noites+'n)</td>'+
        '<td>'+escapeHtml(r.apto||'—')+'</td>'+
        '<td>'+pax+'</td>'+
        '<td>'+escapeHtml(r.canal||'—')+'</td>'+
        '<td>R$ '+totR.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</td>'+
        '<td><span class="status-pill '+stCls+'">'+escapeHtml(r.status||'—')+'</span></td>'+
        '<td><button class="btn-ghost btn-sm" data-rsv="'+r.id+'">Abrir</button></td>'+
      '</tr>';
    });
    histHtml += '</tbody></table>';
  }
  histHtml += '</div>';

  // Próxima estadia
  var proxHtml = '';
  if(h.proxima_estadia){
    proxHtml = '<div class="hosp-f-prox">🗓 Próxima estadia: <b>'+fmtDate(h.proxima_estadia)+'</b></div>';
  }

  document.getElementById("hospFichaBody").innerHTML = '<div class="hosp-f-badges">'+hospBadges(h)+'</div>' +
    proxHtml + kpisHtml + dadosHtml + notasHtml + histHtml;

  // Wire botones histórico
  document.querySelectorAll("#hospFichaBody [data-rsv]").forEach(function(b){
    b.onclick = function(){
      document.getElementById("modalHospede").classList.remove("open");
      openFichaHospede(b.dataset.rsv);
    };
  });
}

async function salvarHospede(){
  if(!_hospedeAtual) return;
  var tagsRaw = document.getElementById("hfTags").value.trim();
  var tags = tagsRaw ? tagsRaw.split(",").map(function(s){ return s.trim(); }).filter(function(s){ return s.length > 0; }) : [];
  var payload = {
    nome: document.getElementById("hfNome").value.trim(),
    documento: document.getElementById("hfDoc").value.trim() || null,
    email: document.getElementById("hfEmail").value.trim() || null,
    telefone: document.getElementById("hfTel").value.trim() || null,
    nacionalidade: document.getElementById("hfNac").value.trim() || null,
    pais_residencia: document.getElementById("hfPais").value.trim() || null,
    data_nascimento: document.getElementById("hfNasc").value || null,
    tags: tags,
    blacklist: document.getElementById("hfBl").checked,
    notas_internas: document.getElementById("hfNotas").value.trim() || null,
    preferencias: document.getElementById("hfPref").value.trim() || null,
    updated_at: new Date().toISOString()
  };
  if(!payload.nome){ showToast("Nome obrigatório"); return; }
  var r = await api("hospedes?id=eq."+_hospedeAtual.hospede_id, "PATCH", payload);
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast("Hóspede salvo ✓");
  document.getElementById("modalHospede").classList.remove("open");
  await loadHospedesData();
}

function abrirHospedeWa(){
  if(!_hospedeAtual || !_hospedeAtual.telefone){ showToast("Sem telefone cadastrado"); return; }
  var tel = _hospedeAtual.telefone.replace(/\D/g, "");
  window.open("https://wa.me/" + tel, "_blank");
}

// ═════════════════════════════════════════════════════════════════════
// COMUNICAÇÕES · Templates WhatsApp
// ═════════════════════════════════════════════════════════════════════
var _comTemplates = [];
var _comAtual = null;
var _comReservaPreview = null;
var _comReservasCache = null;

var COM_DADOS_FICTICIOS = {
  nome: "Ana Martinez",
  codigo: "26-11-0001",
  checkin: "15/12/2026",
  checkout: "18/12/2026",
  noites: "3",
  pax: "2A+1C",
  apto: "Loft 04",
  total: "1.800,00",
  antecipo: "900,00",
  saldo: "900,00",
  pix_chave: "24.123.456/0001-00",
  pix_banco: "Inter",
  link_rsv: "https://matfraga-gh.github.io/nordapp/#reserva/26-11-0001"
};

async function goToComunicacoes(){
  showView("viewComunicacoes");
  _comAtual = null;
  document.getElementById("comEditor").style.display = "none";
  document.getElementById("comVazio").style.display = "";
  await loadComTemplates();
  await loadComReservasSelect();
}

async function loadComTemplates(){
  var r = await api("templates_comunicacao?order=categoria.asc,nome.asc");
  _comTemplates = r || [];
  renderComLista();
}

function renderComLista(){
  var lista = document.getElementById("comLista");
  var busca = (document.getElementById("comBusca").value || "").toLowerCase();
  var cat = document.getElementById("comCategoria").value;
  var filtered = _comTemplates.filter(function(t){
    if(cat && t.categoria !== cat) return false;
    if(busca && t.nome.toLowerCase().indexOf(busca) < 0 && t.chave.toLowerCase().indexOf(busca) < 0) return false;
    return true;
  });
  if(filtered.length === 0){
    lista.innerHTML = '<div class="empty" style="padding:20px;text-align:center;color:var(--muted)">Nenhum template</div>';
    return;
  }
  var catIcons = { reserva:'📋', pagamento:'💰', pre_arrival:'🏠', pos_stay:'🙏', outro:'💬' };
  lista.innerHTML = filtered.map(function(t){
    var ativo = (_comAtual && _comAtual.id === t.id) ? ' ativo' : '';
    var ic = catIcons[t.categoria] || '💬';
    return '<div class="com-item'+ativo+'" data-id="'+t.id+'">' +
             '<div class="com-item-ic">'+ic+'</div>' +
             '<div class="com-item-txt">' +
               '<div class="com-item-nome">'+escapeHtml(t.nome)+'</div>' +
               '<div class="com-item-chave">'+escapeHtml(t.chave)+'</div>' +
             '</div>' +
           '</div>';
  }).join("");
  lista.querySelectorAll(".com-item").forEach(function(el){
    el.onclick = function(){ openComTemplate(el.dataset.id); };
  });
}

function openComTemplate(id){
  var t = _comTemplates.find(function(x){ return String(x.id) === String(id); });
  if(!t) return;
  _comAtual = t;
  document.getElementById("comVazio").style.display = "none";
  document.getElementById("comEditor").style.display = "";
  document.getElementById("comNome").value = t.nome;
  document.getElementById("comChave").value = t.chave;
  document.getElementById("comCat").value = t.categoria;
  document.getElementById("comCorpo").value = t.corpo || "";
  document.getElementById("comReservaSel").value = "";
  _comReservaPreview = null;
  renderComPreview();
  renderComLista();
}

function renderComPreview(){
  var corpo = document.getElementById("comCorpo").value || "";
  var dados = _comReservaPreview || COM_DADOS_FICTICIOS;
  var rendered = corpo.replace(/\{\{(\w+)\}\}/g, function(_, k){
    return dados[k] !== undefined ? dados[k] : ('{{'+k+'}}');
  });
  document.getElementById("comPreview").textContent = rendered;
}

async function loadComReservasSelect(){
  if(!_comReservasCache){
    var r = await api("nordapp_reservas?select=id,codigo_reserva,nome,checkin,checkout,adultos,criancas,total,anticipo,apto,status,telefone&order=created_at.desc&limit=100");
    _comReservasCache = r || [];
  }
  var sel = document.getElementById("comReservaSel");
  sel.innerHTML = '<option value="">— preview com dados fictícios —</option>' +
    _comReservasCache.map(function(r){
      var cod = r.codigo_reserva || ('#'+r.id);
      return '<option value="'+r.id+'">'+escapeHtml(cod+' · '+(r.nome||"—"))+'</option>';
    }).join("");
}

function buildComDadosFromReserva(r){
  if(!r) return COM_DADOS_FICTICIOS;
  function fmt(iso){ if(!iso) return "—"; var p=iso.split("-"); return p[2]+"/"+p[1]+"/"+p[0]; }
  function fmtN(v){ return Number(v||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}); }
  var noites = 0;
  if(r.checkin && r.checkout) noites = Math.round((new Date(r.checkout) - new Date(r.checkin))/86400000);
  var pax = (r.adultos||0)+"A"+(r.criancas>0?"+"+r.criancas+"C":"");
  var total = Number(r.total)||0;
  var ant = Number(r.anticipo)||(total*0.5);
  var saldo = Math.max(total - ant, 0);
  return {
    nome: r.nome || "—",
    codigo: r.codigo_reserva || ("#"+r.id),
    checkin: fmt(r.checkin),
    checkout: fmt(r.checkout),
    noites: String(noites),
    pax: pax,
    apto: r.apto || "a confirmar",
    total: fmtN(total),
    antecipo: fmtN(ant),
    saldo: fmtN(saldo),
    pix_chave: "24.123.456/0001-00",
    pix_banco: "Inter",
    link_rsv: "https://matfraga-gh.github.io/nordapp/#reserva/" + (r.codigo_reserva || r.id)
  };
}

function onComReservaChange(){
  var id = document.getElementById("comReservaSel").value;
  if(!id){ _comReservaPreview = null; renderComPreview(); return; }
  var r = (_comReservasCache || []).find(function(x){ return String(x.id) === String(id); });
  _comReservaPreview = buildComDadosFromReserva(r);
  renderComPreview();
}

function insertComVar(variable){
  var ta = document.getElementById("comCorpo");
  var start = ta.selectionStart, end = ta.selectionEnd;
  ta.value = ta.value.slice(0, start) + variable + ta.value.slice(end);
  ta.focus();
  ta.selectionStart = ta.selectionEnd = start + variable.length;
  renderComPreview();
}

async function salvarComTemplate(){
  if(!_comAtual) return;
  var payload = {
    nome: document.getElementById("comNome").value.trim(),
    chave: document.getElementById("comChave").value.trim(),
    categoria: document.getElementById("comCat").value,
    corpo: document.getElementById("comCorpo").value,
    updated_at: new Date().toISOString()
  };
  if(!payload.nome || !payload.chave){ showToast("Nome e chave obrigatórios"); return; }
  var r;
  if(_comAtual.id){
    r = await api("templates_comunicacao?id=eq."+_comAtual.id, "PATCH", payload);
  } else {
    r = await api("templates_comunicacao", "POST", payload);
  }
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast("Template salvo ✓");
  await loadComTemplates();
  // Reabrir pelo chave (caso id tenha mudado em POST)
  var t = _comTemplates.find(function(x){ return x.chave === payload.chave; });
  if(t) openComTemplate(t.id);
}

async function excluirComTemplate(){
  if(!_comAtual || !_comAtual.id) return;
  if(!confirm("Excluir o template \""+_comAtual.nome+"\"?")) return;
  var r = await api("templates_comunicacao?id=eq."+_comAtual.id, "DELETE");
  if(r === null){ showToast("Erro ao excluir"); return; }
  showToast("Template excluído");
  _comAtual = null;
  document.getElementById("comEditor").style.display = "none";
  document.getElementById("comVazio").style.display = "";
  await loadComTemplates();
}

function novoComTemplate(){
  _comAtual = { id: null, nome: "", chave: "", categoria: "reserva", corpo: "" };
  document.getElementById("comVazio").style.display = "none";
  document.getElementById("comEditor").style.display = "";
  document.getElementById("comNome").value = "";
  document.getElementById("comChave").value = "";
  document.getElementById("comCat").value = "reserva";
  document.getElementById("comCorpo").value = "";
  renderComPreview();
}

function copiarComPreview(){
  var txt = document.getElementById("comPreview").textContent;
  if(!txt){ showToast("Preview vazio"); return; }
  if(navigator.clipboard){
    navigator.clipboard.writeText(txt).then(function(){ showToast("Copiado! 📋"); });
  } else {
    var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta);
    ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    showToast("Copiado! 📋");
  }
}

function abrirComWa(){
  var txt = document.getElementById("comPreview").textContent;
  var tel = "";
  var id = document.getElementById("comReservaSel").value;
  if(id){
    var r = (_comReservasCache || []).find(function(x){ return String(x.id) === String(id); });
    if(r && r.telefone) tel = r.telefone.replace(/\D/g, "");
  }
  var url = "https://wa.me/" + tel + "?text=" + encodeURIComponent(txt);
  window.open(url, "_blank");
}

// ═════════════════════════════════════════════════════════════════════
// BANDEJA DE RESERVAS · pendentes de ação
// ═════════════════════════════════════════════════════════════════════
var _bandejaData = [];
var _bandejaTimer = null;

async function goToBandejaReservas(){
  showView("viewBandejaReservas");
  await renderBandejaReservas();
  // Auto-refresh timer cada 60s
  if(_bandejaTimer) clearInterval(_bandejaTimer);
  _bandejaTimer = setInterval(function(){
    if(document.getElementById("viewBandejaReservas").classList.contains("active")){
      renderBandejaReservas();
    } else {
      clearInterval(_bandejaTimer); _bandejaTimer = null;
    }
  }, 60000);
}

async function renderBandejaReservas(){
  var body = document.getElementById("bandejaBody");
  // Pendentes + confirmadas recentes (últimas 48h) + ficha completa
  var r = await api("nordapp_reservas?select=id,codigo_reserva,nome,apto,checkin,checkout,adultos,criancas,total,anticipo,status,canal,telefone,email,obs_comercial,adic_cafe,adic_cozinheira,adic_early_ci,adic_late_co,aguardando_desde,data_confirmacao,pago_anticipo,pago_saldo,created_at&status=in.(pre_reserva,em_cotizacao,cotizacao_enviada,aceita_pendente_dados,aguardando_anticipo,confirmada)&order=created_at.desc");
  if(!r){ body.innerHTML = '<div class="empty">Erro ao carregar</div>'; return; }
  _bandejaData = r;

  // Classificar
  var now = new Date();
  var limite48h = now.getTime() - 48*60*60*1000;
  var grupos = {
    urgentes: [],   // aguardando_anticipo com < 6h restantes
    aguardando: [], // aguardando_anticipo com > 6h
    cotizacao: [],  // em_cotizacao + cotizacao_enviada + aceita_pendente_dados
    pre: [],        // pre_reserva
    confirmadas: [] // confirmadas nas últimas 48h
  };

  r.forEach(function(res){
    if(res.status === 'aguardando_anticipo'){
      var desde = res.aguardando_desde ? new Date(res.aguardando_desde) : new Date(res.created_at);
      var expira = new Date(desde.getTime() + 24*60*60*1000);
      var horasRest = (expira - now) / (60*60*1000);
      res._horasRest = horasRest;
      res._expira = expira;
      if(horasRest < 6) grupos.urgentes.push(res);
      else grupos.aguardando.push(res);
    } else if(res.status === 'pre_reserva'){
      grupos.pre.push(res);
    } else if(res.status === 'confirmada'){
      var dc = res.data_confirmacao ? new Date(res.data_confirmacao).getTime() : 0;
      if(dc > limite48h) grupos.confirmadas.push(res);
    } else {
      grupos.cotizacao.push(res);
    }
  });

  // KPIs
  document.getElementById("bandKpiUrg").textContent = grupos.urgentes.length;
  document.getElementById("bandKpiAnt").textContent = grupos.aguardando.length + grupos.urgentes.length;
  document.getElementById("bandKpiCot").textContent = grupos.cotizacao.length;
  document.getElementById("bandKpiPre").textContent = grupos.pre.length;

  // Render sections
  var html = '';
  if(grupos.urgentes.length > 0){
    html += '<div class="band-section band-sec-urg">';
    html += '<h3>⚠️ Urgentes · menos de 6h para expirar ('+grupos.urgentes.length+')</h3>';
    html += grupos.urgentes.map(bandRow).join("");
    html += '</div>';
  }
  if(grupos.aguardando.length > 0){
    html += '<div class="band-section band-sec-ant">';
    html += '<h3>⏳ Aguardando antecipo ('+grupos.aguardando.length+')</h3>';
    html += grupos.aguardando.map(bandRow).join("");
    html += '</div>';
  }
  if(grupos.cotizacao.length > 0){
    html += '<div class="band-section band-sec-cot">';
    html += '<h3>💬 Em cotização ('+grupos.cotizacao.length+')</h3>';
    html += grupos.cotizacao.map(bandRow).join("");
    html += '</div>';
  }
  if(grupos.pre.length > 0){
    html += '<div class="band-section band-sec-pre">';
    html += '<h3>🆕 Pré-reservas novas ('+grupos.pre.length+')</h3>';
    html += grupos.pre.map(bandRow).join("");
    html += '</div>';
  }
  var pendentes = grupos.urgentes.length + grupos.aguardando.length + grupos.cotizacao.length + grupos.pre.length;
  if(pendentes === 0){
    html += '<div class="empty" style="padding:30px;text-align:center;color:var(--muted);background:var(--sand);border-radius:10px">✓ Nada pendente — tudo em dia!</div>';
  }
  if(grupos.confirmadas.length > 0){
    html += '<div class="band-section band-sec-ok">';
    html += '<h3>✓ Confirmadas recentes · últimas 48h ('+grupos.confirmadas.length+')</h3>';
    html += grupos.confirmadas.map(bandRow).join("");
    html += '</div>';
  }
  body.innerHTML = html;

  // Wire buttons
  body.querySelectorAll("[data-ficha]").forEach(function(b){
    b.onclick = function(){ openFichaHospede(b.dataset.ficha); };
  });
  body.querySelectorAll("[data-pagar]").forEach(function(b){
    b.onclick = function(){ openPagamentoReservaModal(b.dataset.pagar, 'antecipo'); };
  });
  body.querySelectorAll("[data-wa]").forEach(function(b){
    b.onclick = function(){
      var fone = b.dataset.wa.replace(/\D/g, "");
      window.open("https://wa.me/" + fone, "_blank");
    };
  });
}

function bandRow(res){
  var pax = (res.adultos||0) + "A" + (res.criancas>0 ? "+"+res.criancas+"C" : "");
  var ci = fmtDate(res.checkin);
  var co = fmtDate(res.checkout);
  var tel = res.telefone || "";
  var canalBadge = res.canal ? '<span class="band-canal">'+escapeHtml(res.canal)+'</span>' : '';
  var totalTxt = (Number(res.total)>0) ? ('R$ '+Number(res.total).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})) : '<em>— sem cotização</em>';
  var antTxt = (Number(res.anticipo)>0) ? ('R$ '+Number(res.anticipo).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})) : '—';
  var codigo = res.codigo_reserva || res.id.slice(0,8);

  // Timer
  var timerHtml = '';
  if(res.status === 'aguardando_anticipo' && typeof res._horasRest === 'number'){
    var h = res._horasRest;
    var cls = h < 2 ? 'timer-crit' : (h < 6 ? 'timer-warn' : 'timer-ok');
    var txt = h < 0 ? 'EXPIRADO' : (h < 1 ? Math.round(h*60)+' min' : Math.floor(h)+'h '+Math.round((h%1)*60)+'min');
    timerHtml = '<div class="band-timer '+cls+'">⏱️ '+txt+'</div>';
  }

  // Botões por estado
  var acoes = '';
  if(res.status === 'aguardando_anticipo'){
    acoes += '<button class="btn-primary btn-sm" data-pagar="'+res.id+'">💰 Registrar antecipo</button>';
  }
  acoes += '<button class="btn-ghost btn-sm" data-ficha="'+res.id+'">📋 Ficha</button>';
  if(tel){
    acoes += '<button class="btn-wa btn-sm" data-wa="'+escapeHtml(tel)+'" title="Abrir WhatsApp"><svg viewBox="0 0 32 32" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19.1 17.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.5-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.4 1.7 6.3L3 29l6.8-1.8c1.8 1 3.9 1.6 6.1 1.6h.1C23.2 28.8 29 23 29 15.8 29 8.8 23.2 3 16 3zm0 23.8c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4 1.1 1.1-3.9-.3-.4C6 20.3 5.4 18.2 5.4 16c0-5.9 4.8-10.6 10.6-10.6 2.8 0 5.5 1.1 7.5 3.1s3.1 4.7 3.1 7.5c0 5.9-4.7 10.8-10.6 10.8z"/></svg></button>';
  }

  return '<div class="band-row">'+
    '<div class="band-r-main">'+
      '<div class="band-r-top">'+
        '<span class="band-cod">'+escapeHtml(codigo)+'</span>'+
        '<span class="band-nome">'+escapeHtml(res.nome||"—")+'</span>'+
        canalBadge+
        timerHtml+
      '</div>'+
      '<div class="band-r-info">'+
        '<span>📅 '+ci+' → '+co+'</span>'+
        '<span>👥 '+pax+'</span>'+
        '<span>🏠 '+(res.apto||"—")+'</span>'+
        '<span>💵 Total '+totalTxt+' · Antecipo '+antTxt+'</span>'+
      '</div>'+
    '</div>'+
    '<div class="band-r-acoes">'+acoes+'</div>'+
  '</div>';
}

// ═════════════════════════════════════════════════════════════════════
// PAGAMENTO DE RESERVA · registro + impacto em caixa
// ═════════════════════════════════════════════════════════════════════
var _pagRsvAtual = null;

async function openPagamentoReservaModal(reservaId, tipoDefault){
  var r = await api("nordapp_reservas?id=eq." + reservaId + "&select=*");
  if(!r || r.length === 0){ showToast("Reserva não encontrada"); return; }
  var res = r[0];
  _pagRsvAtual = res;

  // Buscar pagamentos já registrados
  var pags = await api("nordapp_pagamentos_reserva?reserva_id=eq." + reservaId + "&anulado=is.false&select=*");
  pags = pags || [];
  var totalPago = pags.reduce(function(s,p){ return s + (Number(p.valor_brl||p.valor)||0); }, 0);
  var saldo = Number(res.total||0) - totalPago;

  var pax = (res.adultos||0)+"A"+(res.criancas>0?"+"+res.criancas+"C":"");
  document.getElementById("pagRsvTitle").textContent = "Registrar pagamento · " + (res.codigo_reserva || "");
  document.getElementById("pagRsvReservaInfo").innerHTML =
    '<div class="pri-row"><b>'+escapeHtml(res.nome||"—")+'</b> · '+pax+' · '+fmtDate(res.checkin)+' → '+fmtDate(res.checkout)+'</div>'+
    '<div class="pri-row">Total: <b>R$ '+Number(res.total||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</b> · Já pago: R$ '+totalPago.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+' · Saldo: <b>R$ '+saldo.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</b></div>';

  document.getElementById("pagRsvTipo").value = tipoDefault || 'antecipo';
  document.getElementById("pagRsvData").value = new Date().toISOString().slice(0,10);
  document.getElementById("pagRsvMeio").value = 'inter_pix';
  document.getElementById("pagRsvValor").value = (tipoDefault === 'antecipo' && Number(res.anticipo)>0)
    ? res.anticipo
    : (tipoDefault === 'saldo' ? Math.max(saldo,0).toFixed(2) : '');
  document.getElementById("pagRsvNroOp").value = "";
  document.getElementById("pagRsvObs").value = "";
  document.getElementById("pagRsvCambio").value = "";
  document.getElementById("pagRsvValorBRL").value = "";
  pagRsvUpdateMoeda();
  pagRsvUpdateImpacto();

  document.getElementById("modalPagamentoReserva").classList.add("open");
}

function pagRsvUpdateMoeda(){
  var meio = document.getElementById("pagRsvMeio").value;
  var isUsd = meio === 'dinheiro_usd';
  var isArs = meio === 'dinheiro_ars';
  document.getElementById("pagRsvCambioRow").style.display = (isUsd || isArs) ? "" : "none";
}

function pagRsvCalcBRL(){
  var v = Number(document.getElementById("pagRsvValor").value)||0;
  var c = Number(document.getElementById("pagRsvCambio").value)||0;
  var brl = v * c;
  document.getElementById("pagRsvValorBRL").value = brl > 0 ? brl.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}) : "";
  pagRsvUpdateImpacto();
}

function pagRsvUpdateImpacto(){
  var meio = document.getElementById("pagRsvMeio").value;
  var tipo = document.getElementById("pagRsvTipo").value;
  var v = Number(document.getElementById("pagRsvValor").value)||0;
  var meioLabel = (typeof MEIO_LABEL === 'object' && MEIO_LABEL[meio]) ? MEIO_LABEL[meio] : meio;
  var statusAfter = (tipo === 'antecipo') ? 'confirmada' : (tipo === 'saldo' ? 'saldo_pago' : '');
  var html = '<b>Impacto:</b> ';
  if(v > 0){
    html += 'Soma R$ '+v.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+' ao saldo de <b>'+escapeHtml(meioLabel)+'</b>';
    if(statusAfter) html += ' · Status da reserva → <b>'+statusAfter+'</b>';
  } else {
    html += '<em>informe um valor</em>';
  }
  document.getElementById("pagRsvImpacto").innerHTML = html;
}

async function salvarPagamentoReserva(){
  if(!_pagRsvAtual){ return; }
  var tipo = document.getElementById("pagRsvTipo").value;
  var data = document.getElementById("pagRsvData").value;
  var meio = document.getElementById("pagRsvMeio").value;
  var valor = Number(document.getElementById("pagRsvValor").value);
  var cambio = Number(document.getElementById("pagRsvCambio").value)||null;
  var moeda = (meio === 'dinheiro_usd') ? 'USD' : (meio === 'dinheiro_ars' ? 'ARS' : 'BRL');
  var valor_brl = (moeda === 'BRL') ? valor : (valor * (cambio||0));

  if(!data || !valor || valor <= 0){ showToast("Data e valor obrigatórios"); return; }
  if(moeda !== 'BRL' && (!cambio || cambio <= 0)){ showToast("Informe o câmbio"); return; }

  var btn = document.getElementById("btnSalvarPagRsv");
  btn.disabled = true; btn.textContent = "Salvando...";

  var payload = {
    reserva_id: _pagRsvAtual.id,
    tipo: tipo,
    data: data,
    meio: meio,
    moeda: moeda,
    valor: valor,
    valor_brl: valor_brl,
    cambio: cambio,
    nro_operacao: document.getElementById("pagRsvNroOp").value || null,
    obs: document.getElementById("pagRsvObs").value || null,
    registrado_por: (window._session && window._session.user && window._session.user.email) || 'app'
  };

  var r = await api("nordapp_pagamentos_reserva", "POST", payload);
  if(!r){ showToast("Erro ao salvar pagamento"); btn.disabled = false; btn.textContent = "Registrar pagamento e confirmar reserva"; return; }

  // Atualizar status da reserva
  var patch = {};
  if(tipo === 'antecipo') patch.status = 'confirmada';
  // Atualizar campos legados pago_anticipo / anticipo para compatibilidade
  if(tipo === 'antecipo'){
    patch.pago_anticipo = (typeof MEIO_LABEL === 'object' && MEIO_LABEL[meio]) ? MEIO_LABEL[meio] : meio;
    patch.anticipo = valor_brl;
  }
  if(tipo === 'saldo'){
    patch.pago_saldo = (typeof MEIO_LABEL === 'object' && MEIO_LABEL[meio]) ? MEIO_LABEL[meio] : meio;
    patch.saldo_cobrado = valor_brl;
  }
  if(Object.keys(patch).length > 0){
    await api("nordapp_reservas?id=eq." + _pagRsvAtual.id, "PATCH", patch);
  }

  btn.disabled = false; btn.textContent = "Registrar pagamento e confirmar reserva";
  document.getElementById("modalPagamentoReserva").classList.remove("open");
  _pagRsvAtual = null;

  // Refresh contextos
  if(document.getElementById("viewBandejaReservas").classList.contains("active")) renderBandejaReservas();
  if(typeof renderCaixa === 'function' && document.getElementById("viewCaixa") && document.getElementById("viewCaixa").classList.contains("active")) renderCaixa();

  showToast("✓ Pagamento registrado · reserva " + (tipo==='antecipo'?'confirmada':'atualizada'));
}

// ═════════════════════════════════════════════════════════════════════
// FICHA DO HÓSPEDE
// ═════════════════════════════════════════════════════════════════════
var _fichaReserva = null;

function fichaStatusLabel(r){
  var st = (r.status || "").toLowerCase();
  if(st.indexOf("cancel") >= 0) return { cls:'cancelada', label:'Cancelada' };
  if(r.data_hora_checkout) return { cls:'check_out', label:'Check-out realizado' };
  if(r.data_hora_checkin) return { cls:'check_in', label:'Hospedado (check-in OK)' };
  if(r.pago_saldo && String(r.pago_saldo).trim() !== "") return { cls:'com_pago', label:'Saldo pago' };
  if(r.pago_anticipo && String(r.pago_anticipo).trim() !== "") return { cls:'confirmada', label:'Antecipado pago' };
  if(st === 'pre_reserva') return { cls:'pre_reserva', label:'Pré-reserva' };
  return { cls:'pre_reserva', label:'Sem pagamento' };
}

async function openFichaHospede(id){
  var r = (_calReservas || []).find(function(x){ return String(x.id) === String(id); });
  if(!r){
    // Fetch individual se não está no cache
    var full = await api("nordapp_reservas?id=eq." + id + "&select=*");
    if(full && full.length > 0) r = full[0];
  } else {
    // Pegar dados completos (campos que o calendário não trazia)
    var full = await api("nordapp_reservas?id=eq." + id + "&select=*");
    if(full && full.length > 0) r = full[0];
  }
  if(!r){ showToast("Reserva não encontrada"); return; }
  _fichaReserva = r;

  document.getElementById("fichaTitle").textContent = "Ficha · " + (r.nome || "—");

  // Status badge
  var stObj = fichaStatusLabel(r);
  var sb = document.getElementById("fichaStatusBadge");
  sb.className = "ficha-status " + stObj.cls;
  sb.textContent = stObj.label;
  document.getElementById("fichaStatusInfo").textContent = "Código #" + r.id + " · reserva " + (r.data_reserva ? fmtDate(r.data_reserva) : '—');

  // Mostrar botão "Registrar pagamento" quando faltar antecipo ou saldo
  var btnPagFi = document.getElementById("btnRegistrarPagFicha");
  if(btnPagFi){
    var temTotal = Number(r.total) > 0;
    var faltaAnt = !r.pago_anticipo || String(r.pago_anticipo).trim() === "";
    var faltaSaldo = temTotal && (!r.pago_saldo || String(r.pago_saldo).trim() === "");
    btnPagFi.style.display = (faltaAnt || faltaSaldo) ? "" : "none";
    btnPagFi.onclick = function(){ openPagamentoReservaModal(r.id, faltaAnt ? 'antecipo' : 'saldo'); };
  }

  // Reserva
  // Popular select Apto com unidades canônicas
  var selApto = document.getElementById("fkApto");
  selApto.innerHTML = '<option value="">—</option>' +
    (UNIDADES_CANONICAS || []).map(function(u){ return '<option value="'+escapeHtml(u)+'">'+escapeHtml(u)+'</option>'; }).join("");
  // Se o valor atual não está na lista, adicionar para preservar
  if(r.apto && !(UNIDADES_CANONICAS || []).includes(r.apto)){
    selApto.innerHTML += '<option value="'+escapeHtml(r.apto)+'">'+escapeHtml(r.apto)+' (não canônico)</option>';
  }
  selApto.value = r.apto || "";
  document.getElementById("fkCodigo").value = r.codigo_reserva || ("NR-" + String(r.id).padStart(5,"0"));
  document.getElementById("fkCheckin").value = r.checkin || "";
  document.getElementById("fkCheckout").value = r.checkout || "";
  document.getElementById("fkCanal").value = r.canal || "";
  document.getElementById("fkDataReserva").value = r.data_reserva || "";

  // Hóspede
  document.getElementById("fkNome").value = r.nome || "";
  document.getElementById("fkDoc").value = r.documento || "";
  document.getElementById("fkNacio").value = r.nacionalidade || "";
  document.getElementById("fkEmail").value = r.email || "";
  document.getElementById("fkTel").value = r.telefone || "";

  // Pax
  document.getElementById("fkAdultos").value = r.adultos || "";
  document.getElementById("fkCriancas").value = r.criancas || "";
  var idades = r.idades_criancas;
  document.getElementById("fkIdades").value = Array.isArray(idades) ? idades.join(", ") : (idades || "");

  // Serviços
  document.getElementById("fkSvCafe").checked = !!(r.cafe || r.adic_cafe);
  document.getElementById("fkSvCozinheira").checked = !!(r.cozinheira || r.adic_cozinheira);
  document.getElementById("fkSvEarly").checked = !!r.adic_early_ci;
  document.getElementById("fkSvLate").checked = !!r.adic_late_co;
  document.getElementById("fkSvCozinheiraV").value = r.svc_cozinheira || "";
  document.getElementById("fkSvEarlyV").value = r.svc_early_checkin || "";
  document.getElementById("fkSvLateV").value = r.svc_late_checkout || "";
  document.getElementById("fkSvOutrosV").value = r.svc_outros_valor || "";
  document.getElementById("fkSvOutrosDesc").value = r.svc_outros_desc || "";

  // Cotização/Pagamentos
  document.getElementById("fkTotal").value = r.total || "";
  document.getElementById("fkDevolucao").value = r.devolucao || "";
  document.getElementById("fkAnticipo").value = r.anticipo || "";
  document.getElementById("fkDataAnt").value = r.data_anticipo || "";
  document.getElementById("fkPagoAnt").value = (r.pago_anticipo || "").toLowerCase();
  document.getElementById("fkSaldo").value = r.saldo_cobrado || "";
  document.getElementById("fkDataSaldo").value = r.data_saldo || "";
  document.getElementById("fkPagoSaldo").value = (r.pago_saldo || "").toLowerCase();

  // Obs
  document.getElementById("fkObsCom").value = r.obs_comercial || "";
  document.getElementById("fkObsCi").value = r.obs_checkin || "";

  // Check-in info
  var ci = document.getElementById("fkCheckinInfo");
  if(r.data_hora_checkin){
    ci.className = "ficha-info realizado";
    ci.innerHTML = "✓ Realizado em " + new Date(r.data_hora_checkin).toLocaleString('pt-BR') + " por " + (r.checkin_por || "—");
    document.getElementById("btnFazerCheckin").textContent = "Desfazer check-in";
  } else {
    ci.className = "ficha-info";
    ci.textContent = "Ainda não realizado · marcar quando o hóspede chegar";
    document.getElementById("btnFazerCheckin").textContent = "✓ Marcar check-in realizado";
  }

  // Check-out info + condições
  var co = document.getElementById("fkCheckoutInfo");
  if(r.data_hora_checkout){
    co.className = "ficha-info realizado";
    co.innerHTML = "✓ Realizado em " + new Date(r.data_hora_checkout).toLocaleString('pt-BR') + " por " + (r.checkout_por || "—");
    document.getElementById("btnFazerCheckout").textContent = "Desfazer check-out";
  } else {
    co.className = "ficha-info";
    co.textContent = "Ainda não realizado · marcar quando o hóspede sair";
    document.getElementById("btnFazerCheckout").textContent = "✓ Marcar check-out realizado";
  }
  document.getElementById("fkCoRoupas").checked = !!r.co_roupas;
  document.getElementById("fkCoEletro").checked = !!r.co_eletro;
  document.getElementById("fkCoInventario").checked = !!r.co_inventario;
  document.getElementById("fkCoChave").checked = !!r.co_chave;
  document.getElementById("fkCoObs").value = r.co_obs || "";

  document.getElementById("modalFicha").classList.add("open");
}

function closeFichaModal(){
  document.getElementById("modalFicha").classList.remove("open");
  _fichaReserva = null;
}

function _collectFichaPayload(){
  var idadesRaw = document.getElementById("fkIdades").value.trim();
  var idades = idadesRaw ? idadesRaw.split(',').map(function(s){ return parseInt(s.trim(),10); }).filter(function(n){return !isNaN(n);}) : null;
  return {
    apto: document.getElementById("fkApto").value.trim() || null,
    checkin: document.getElementById("fkCheckin").value || null,
    checkout: document.getElementById("fkCheckout").value || null,
    canal: document.getElementById("fkCanal").value || null,
    data_reserva: document.getElementById("fkDataReserva").value || null,
    nome: document.getElementById("fkNome").value.trim() || null,
    documento: document.getElementById("fkDoc").value.trim() || null,
    nacionalidade: document.getElementById("fkNacio").value.trim() || null,
    email: document.getElementById("fkEmail").value.trim() || null,
    telefone: document.getElementById("fkTel").value.trim() || null,
    adultos: parseInt(document.getElementById("fkAdultos").value, 10) || null,
    criancas: parseInt(document.getElementById("fkCriancas").value, 10) || null,
    idades_criancas: idades,
    cafe: document.getElementById("fkSvCafe").checked,
    cozinheira: document.getElementById("fkSvCozinheira").checked,
    adic_cafe: document.getElementById("fkSvCafe").checked,
    adic_cozinheira: document.getElementById("fkSvCozinheira").checked,
    adic_early_ci: document.getElementById("fkSvEarly").checked,
    adic_late_co: document.getElementById("fkSvLate").checked,
    svc_cozinheira: parseFloat(document.getElementById("fkSvCozinheiraV").value) || null,
    svc_early_checkin: parseFloat(document.getElementById("fkSvEarlyV").value) || null,
    svc_late_checkout: parseFloat(document.getElementById("fkSvLateV").value) || null,
    svc_outros_valor: parseFloat(document.getElementById("fkSvOutrosV").value) || null,
    svc_outros_desc: document.getElementById("fkSvOutrosDesc").value.trim() || null,
    total: parseFloat(document.getElementById("fkTotal").value) || null,
    devolucao: parseFloat(document.getElementById("fkDevolucao").value) || null,
    anticipo: parseFloat(document.getElementById("fkAnticipo").value) || null,
    data_anticipo: document.getElementById("fkDataAnt").value || null,
    pago_anticipo: document.getElementById("fkPagoAnt").value || null,
    saldo_cobrado: parseFloat(document.getElementById("fkSaldo").value) || null,
    data_saldo: document.getElementById("fkDataSaldo").value || null,
    pago_saldo: document.getElementById("fkPagoSaldo").value || null,
    obs_comercial: document.getElementById("fkObsCom").value.trim() || null,
    obs_checkin: document.getElementById("fkObsCi").value.trim() || null,
    co_roupas: document.getElementById("fkCoRoupas").checked,
    co_eletro: document.getElementById("fkCoEletro").checked,
    co_inventario: document.getElementById("fkCoInventario").checked,
    co_chave: document.getElementById("fkCoChave").checked,
    co_obs: document.getElementById("fkCoObs").value.trim() || null
  };
}

async function saveFicha(){
  if(!_fichaReserva){ showToast("Sem reserva ativa"); return; }
  var p = _collectFichaPayload();
  var r = await api("nordapp_reservas?id=eq." + _fichaReserva.id, "PATCH", p);
  if(!r){ showToast("Erro ao salvar"); return; }
  showToast("Ficha atualizada ✓");
  closeFichaModal();
  if(document.getElementById("viewCalendario").classList.contains("active")) renderCalendario();
  if(document.getElementById("viewBandejaReservas").classList.contains("active")) renderBandejaReservas();
}

async function fazerCheckin(){
  if(!_fichaReserva) return;
  var user = currentUser.username || "system";
  var patch;
  if(_fichaReserva.data_hora_checkin){
    if(!confirm("Desfazer check-in registrado?")) return;
    patch = { data_hora_checkin: null, checkin_por: null };
  } else {
    patch = { data_hora_checkin: new Date().toISOString(), checkin_por: user };
  }
  var r = await api("nordapp_reservas?id=eq." + _fichaReserva.id, "PATCH", patch);
  if(!r){ showToast("Erro"); return; }
  showToast(patch.data_hora_checkin ? "Check-in registrado ✓" : "Check-in desfeito");
  openFichaHospede(_fichaReserva.id);
  if(document.getElementById("viewCalendario").classList.contains("active")) renderCalendario();
}

async function fazerCheckout(){
  if(!_fichaReserva) return;
  var user = currentUser.username || "system";
  var patch;
  if(_fichaReserva.data_hora_checkout){
    if(!confirm("Desfazer check-out registrado?")) return;
    patch = { data_hora_checkout: null, checkout_por: null };
  } else {
    // Salvar também as condições de saída
    patch = {
      data_hora_checkout: new Date().toISOString(),
      checkout_por: user,
      co_roupas: document.getElementById("fkCoRoupas").checked,
      co_eletro: document.getElementById("fkCoEletro").checked,
      co_inventario: document.getElementById("fkCoInventario").checked,
      co_chave: document.getElementById("fkCoChave").checked,
      co_obs: document.getElementById("fkCoObs").value.trim() || null
    };
  }
  var r = await api("nordapp_reservas?id=eq." + _fichaReserva.id, "PATCH", patch);
  if(!r){ showToast("Erro"); return; }
  showToast(patch.data_hora_checkout ? "Check-out registrado ✓" : "Check-out desfeito");
  openFichaHospede(_fichaReserva.id);
  if(document.getElementById("viewCalendario").classList.contains("active")) renderCalendario();
}

async function cancelarReserva(){
  if(!_fichaReserva) return;
  if(!confirm("Cancelar esta reserva?")) return;
  var r = await api("nordapp_reservas?id=eq." + _fichaReserva.id, "PATCH", { status: 'cancelada' });
  if(!r){ showToast("Erro"); return; }
  showToast("Reserva cancelada");
  closeFichaModal();
  if(document.getElementById("viewCalendario").classList.contains("active")) renderCalendario();
}

// ═════════════════════════════════════════════════════════════════════
// VISTAS PÚBLICAS · Pre-reserva + Completar dados
// ═════════════════════════════════════════════════════════════════════
function showPublicPreReserva(){
  showView("viewPublicoPreReserva");
}

function showPublicOk(codigo, tipo){
  // tipo: 'pre' (pré-reserva recebida) ou 'confirmada' (confirmação final)
  document.getElementById("pbCodigoOk").textContent = codigo;
  if(tipo === 'confirmada'){
    document.getElementById("pbOkTitle").textContent = "Reserva confirmada!";
    document.getElementById("pbOkLbl").textContent = "Código:";
    document.getElementById("pbOkMsg").innerHTML = "Obrigado por confirmar! Você tem <b>24 horas</b> para realizar o pagamento do antecipado.<br>Em instantes retornaremos pelo mesmo canal com os dados de pagamento.";
  } else {
    document.getElementById("pbOkTitle").textContent = "Recebemos sua pré-reserva";
    document.getElementById("pbOkLbl").textContent = "Seu código é:";
    document.getElementById("pbOkMsg").innerHTML = "Em breve retornaremos pelo mesmo canal (WhatsApp/email) com a cotação completa.";
  }
  showView("viewPublicoOk");
}

function atualizarNoitesPreReserva(){
  var ci = document.getElementById("pbCheckin").value;
  var co = document.getElementById("pbCheckout").value;
  if(ci && co){
    var d1 = new Date(ci), d2 = new Date(co);
    var nts = Math.round((d2 - d1) / 86400000);
    if(nts > 0){
      document.getElementById("pbNoites").textContent = nts + " noite" + (nts !== 1 ? "s" : "");
    } else {
      document.getElementById("pbNoites").textContent = "Check-out deve ser depois do check-in";
    }
  } else {
    document.getElementById("pbNoites").textContent = "—";
  }
}

async function enviarPreReserva(){
  var nome = document.getElementById("pbNome").value.trim();
  var ci = document.getElementById("pbCheckin").value;
  var co = document.getElementById("pbCheckout").value;
  var ad = parseInt(document.getElementById("pbAdultos").value, 10) || 1;
  var cr = parseInt(document.getElementById("pbCriancas").value, 10) || 0;
  var idadesRaw = document.getElementById("pbIdades").value.trim();

  if(!nome){ alert("Preencha seu nome"); return; }
  if(!ci || !co){ alert("Selecione check-in e check-out"); return; }
  if(new Date(co) <= new Date(ci)){ alert("Check-out deve ser depois do check-in"); return; }
  if(cr > 0 && !idadesRaw){ alert("Informe as idades das crianças"); return; }

  var btn = document.getElementById("btnPbEnviar");
  btn.disabled = true; btn.textContent = "Enviando...";

  var idades = null;
  if(idadesRaw){
    idades = idadesRaw.split(',').map(function(s){ return parseInt(s.trim(), 10); }).filter(function(n){ return !isNaN(n); });
  }

  // Gerar código via RPC
  var codigo = null;
  try {
    var dataRef = new Date().toISOString().slice(0,10);
    var rpcUrl = SB_URL + "/rest/v1/rpc/nordapp_prox_codigo_reserva";
    var rpcResp = await fetch(rpcUrl, {
      method: "POST",
      headers: Object.assign({}, H),
      body: JSON.stringify({ data_ref: dataRef })
    });
    if(rpcResp.ok){
      codigo = await rpcResp.json();
    }
  } catch(e){ console.error("rpc error", e); }

  var payload = {
    nome: nome,
    checkin: ci,
    checkout: co,
    adultos: ad,
    criancas: cr,
    idades_criancas: idades,
    adic_cafe: document.getElementById("pbSvCafe").checked,
    adic_cozinheira: document.getElementById("pbSvCoz").checked,
    adic_early_ci: document.getElementById("pbSvEci").checked,
    adic_late_co: document.getElementById("pbSvLco").checked,
    status: 'pre_reserva',
    canal: 'Web pré-reserva',
    data_reserva: new Date().toISOString().slice(0,10),
    codigo_reserva: codigo
  };

  var r = await api("nordapp_reservas", "POST", payload);
  btn.disabled = false; btn.textContent = "Enviar pré-reserva";
  if(!r){ alert("Erro ao enviar. Tente novamente."); return; }
  var created = Array.isArray(r) ? r[0] : r;
  var codigoFinal = created.codigo_reserva || ("NR-" + created.id);
  showPublicOk(codigoFinal);
}

async function showPublicCompletar(codigo){
  // Buscar reserva pelo código
  var r = await api("nordapp_reservas?codigo_reserva=eq." + encodeURIComponent(codigo) + "&select=*");
  if(!r || r.length === 0){
    document.getElementById("pbcCodigo").textContent = "Reserva não encontrada";
    document.getElementById("pbcResumo").innerHTML = "Verifique o link ou entre em contato com a Pousada.";
    showView("viewPublicoCompletar");
    document.getElementById("btnPbCompletar").disabled = true;
    return;
  }
  var res = r[0];
  document.getElementById("pbcCodigo").textContent = codigo;
  document.getElementById("btnPbCompletar").dataset.resId = res.id;

  // Helper local · DD/MM/AAAA
  function fmtDDMM(iso){
    if(!iso) return "—";
    var p = iso.split("-");
    if(p.length < 3) return iso;
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  // Armar resumen
  var noites = 0;
  if(res.checkin && res.checkout){
    noites = Math.round((new Date(res.checkout) - new Date(res.checkin)) / 86400000);
  }
  var pax = (res.adultos || 0) + "A";
  if(res.criancas > 0) pax += " + " + res.criancas + "C";
  var servs = [];
  if(res.adic_cafe) servs.push("☕ Café da manhã");
  if(res.adic_cozinheira) servs.push("👩‍🍳 Cozinheira");
  if(res.adic_early_ci) servs.push("🌅 Early check-in");
  if(res.adic_late_co) servs.push("🌙 Late check-out");
  var total = Number(res.total) || 0;

  var html = '';
  html += '<div class="r-linha"><span class="r-k">Cód Rva</span><span class="r-v">'+escapeHtml(codigo)+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Hóspede</span><span class="r-v">'+escapeHtml(res.nome||"—")+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Check In</span><span class="r-v">'+fmtDDMM(res.checkin)+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Check Out</span><span class="r-v">'+fmtDDMM(res.checkout)+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Noites</span><span class="r-v">'+noites+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Pax</span><span class="r-v">'+pax+'</span></div>';
  html += '<div class="r-linha"><span class="r-k">Serv Adic</span><span class="r-v" style="font-size:12px">'+(servs.length>0 ? servs.join(" · ") : "—")+'</span></div>';
  html += '<div class="r-divider"></div>';
  if(total > 0){
    html += '<div class="r-linha"><span class="r-k">Total da Reserva</span><span class="r-v r-total">R$ '+total.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+'</span></div>';
  } else {
    html += '<div class="r-linha" style="font-size:11px;opacity:0.7">Valor cotado pela Pousada pelo mesmo canal.</div>';
  }

  document.getElementById("pbcResumo").innerHTML = html;
  showView("viewPublicoCompletar");
}

async function enviarCompletarDados(){
  var btn = document.getElementById("btnPbCompletar");
  var id = btn.dataset.resId;
  if(!id){ alert("Reserva não localizada"); return; }

  var doc = document.getElementById("pbcDoc").value.trim();
  var email = document.getElementById("pbcEmail").value.trim();
  var whats = document.getElementById("pbcWhats").value.trim();
  if(!doc){ alert("CPF/Passaporte obrigatório"); return; }
  if(!email){ alert("Email obrigatório"); return; }
  if(!whats){ alert("WhatsApp obrigatório"); return; }

  btn.disabled = true; btn.textContent = "Enviando...";
  var patch = {
    documento: doc,
    nacionalidade: document.getElementById("pbcNacio").value.trim() || null,
    email: email,
    telefone: whats,
    obs_comercial: document.getElementById("pbcObs").value.trim() || null,
    status: 'aguardando_anticipo'
  };
  var r = await api("nordapp_reservas?id=eq." + id, "PATCH", patch);
  btn.disabled = false; btn.textContent = "Confirmar Reserva";
  if(!r){ alert("Erro ao enviar"); return; }
  // Buscar código para mostrar
  var r2 = await api("nordapp_reservas?id=eq." + id + "&select=codigo_reserva");
  var codigo = r2 && r2.length > 0 ? r2[0].codigo_reserva : id;
  showPublicOk(codigo, 'confirmada');
}

function init(){
  // Listeners básicos
  document.getElementById("btnLogin").addEventListener("click", doLogin);
  document.getElementById("loginUser").addEventListener("keydown", function(e){ if(e.key === "Enter") doLogin(); });
  document.getElementById("loginPass").addEventListener("keydown", function(e){ if(e.key === "Enter") doLogin(); });
  document.getElementById("btnLogout").addEventListener("click", doLogout);

  // Botões "voltar" (data-nav)
  document.querySelectorAll("[data-nav]").forEach(function(b){
    b.addEventListener("click", function(){ handleNav(b.dataset.nav); });
  });

  // Botão back do placeholder em construção
  document.getElementById("emConstrucaoBack").addEventListener("click", function(){
    var parent = this.dataset.parent || "painel";
    if(parent === "painel") goToPainel();
    else goToHub(parent);
  });

  // ─── Módulo Fornecedores ───
  var btnExportF = document.getElementById("btnExportFornecedores");
  if(btnExportF) btnExportF.addEventListener("click", exportFornecedoresExcel);

  var btnNovoF = document.getElementById("btnNovoFornecedor");
  if(btnNovoF) btnNovoF.addEventListener("click", function(){
    if(!canEditFornecedores()){ showToast("Você não tem permissão"); return; }
    openFornecedorModal(null);
  });
  var btnCloseF = document.getElementById("btnCloseFornecedor");
  if(btnCloseF) btnCloseF.addEventListener("click", closeFornecedorModal);
  var btnSaveF = document.getElementById("btnSaveFornecedor");
  if(btnSaveF) btnSaveF.addEventListener("click", saveFornecedor);
  var btnDelF = document.getElementById("btnDeleteFornecedor");
  if(btnDelF) btnDelF.addEventListener("click", deleteFornecedor);
  var forneSearch = document.getElementById("forneSearch");
  if(forneSearch) forneSearch.addEventListener("input", renderFornecedoresList);
  var forneTipoF = document.getElementById("forneTipoFilter");
  if(forneTipoF) forneTipoF.addEventListener("change", renderFornecedoresList);
  var forneOrder = document.getElementById("forneOrderBy");
  if(forneOrder) forneOrder.addEventListener("change", renderFornecedoresList);
  // Clickar fuera do modal cierra
  var mf = document.getElementById("modalFornecedor");
  if(mf) mf.addEventListener("click", function(e){
    if(e.target === mf) closeFornecedorModal();
  });

  // ─── Módulo Comprobantes ───
  var btnNovoC = document.getElementById("btnNovoComp");
  if(btnNovoC) btnNovoC.addEventListener("click", function(){
    if(!canEditComps()){ showToast("Sem permissão"); return; }
    openCompModal(null);
  });
  var btnCloseC = document.getElementById("btnCloseComp");
  if(btnCloseC) btnCloseC.addEventListener("click", closeCompModal);
  var btnSaveC = document.getElementById("btnSaveComp");
  if(btnSaveC) btnSaveC.addEventListener("click", saveComp);
  var btnAnularC = document.getElementById("btnAnularComp");
  if(btnAnularC) btnAnularC.addEventListener("click", anularComp);
  ["compSearch","compEstadoFilter","compCentroFilter","compCategoriaFilter","compOrderBy","compDataIni","compDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("input", renderCompList);
    if(el) el.addEventListener("change", renderCompList);
  });
  // Clear preset chip ao mudar manualmente as datas
  ["compDataIni","compDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-periodo]").forEach(function(b){ b.classList.remove("active"); });
    });
  });
  // Período presets
  document.querySelectorAll(".chip-btn[data-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarPeriodoPreset(b.dataset.periodo); });
  });
  // Export Excel
  var btnExpC = document.getElementById("btnExportComps");
  if(btnExpC) btnExpC.addEventListener("click", exportCompsExcel);
  var mc = document.getElementById("modalComp");
  if(mc) mc.addEventListener("click", function(e){ if(e.target === mc) closeCompModal(); });

  // Nova categoria ao vuelo
  var cfCat = document.getElementById("cfCategoria");
  if(cfCat) cfCat.addEventListener("change", function(){
    if(cfCat.value === "__nova__"){ cfCat.value = ""; openCatModal(); }
  });
  var btnCloseCat = document.getElementById("btnCloseCat");
  if(btnCloseCat) btnCloseCat.addEventListener("click", closeCatModal);
  var btnSaveCat = document.getElementById("btnSaveCat");
  if(btnSaveCat) btnSaveCat.addEventListener("click", saveCategoria);
  var btnDelCat = document.getElementById("btnDeleteCat");
  if(btnDelCat) btnDelCat.addEventListener("click", deleteCategoria);
  var mcat = document.getElementById("modalCat");
  if(mcat) mcat.addEventListener("click", function(e){ if(e.target === mcat) closeCatModal(); });

  // Nova categoria desde a view Categorias
  var btnNovaC = document.getElementById("btnNovaCat");
  if(btnNovaC) btnNovaC.addEventListener("click", function(){
    if(!canEditCats()){ showToast("Sem permissão"); return; }
    openCatModal(null);
  });

  // ─── Módulo Pagos ───
  document.querySelectorAll(".tab-btn[data-tab]").forEach(function(b){
    b.addEventListener("click", function(){ switchPagTab(b.dataset.tab); });
  });
  document.querySelectorAll(".chip-btn[data-pag-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarPagPeriodoPreset(b.dataset.pagPeriodo); });
  });
  ["pagDataIni","pagDataFim","bandejaCentroFilter","bandejaFornFilter","realMeioFilter","realFornFilter","contaFornFilter"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", renderPagAtivo);
  });
  ["pagDataIni","pagDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-pag-periodo]").forEach(function(b){ b.classList.remove("active"); });
    });
  });
  var btnExpP = document.getElementById("btnExportPagamentos");
  if(btnExpP) btnExpP.addEventListener("click", exportPagamentosExcel);

  // ─── Ficha hóspede ───
  var btnCloseFi = document.getElementById("btnCloseFicha");
  if(btnCloseFi) btnCloseFi.addEventListener("click", closeFichaModal);
  var btnSaveFi = document.getElementById("btnSaveFicha");
  if(btnSaveFi) btnSaveFi.addEventListener("click", saveFicha);
  var btnCi = document.getElementById("btnFazerCheckin");
  if(btnCi) btnCi.addEventListener("click", fazerCheckin);
  var btnCo = document.getElementById("btnFazerCheckout");
  if(btnCo) btnCo.addEventListener("click", fazerCheckout);
  var btnDelR = document.getElementById("btnDeleteReserva");
  if(btnDelR) btnDelR.addEventListener("click", cancelarReserva);
  var mFi = document.getElementById("modalFicha");
  if(mFi) mFi.addEventListener("click", function(e){ if(e.target === mFi) closeFichaModal(); });

  // ─── Pagamento de Reserva ───
  function closePagRsv(){ document.getElementById("modalPagamentoReserva").classList.remove("open"); _pagRsvAtual = null; }
  var btnClPR = document.getElementById("btnClosePagRsv");
  if(btnClPR) btnClPR.addEventListener("click", closePagRsv);
  var btnCnPR = document.getElementById("btnCancelPagRsv");
  if(btnCnPR) btnCnPR.addEventListener("click", closePagRsv);
  var btnSvPR = document.getElementById("btnSalvarPagRsv");
  if(btnSvPR) btnSvPR.addEventListener("click", salvarPagamentoReserva);
  var selPRMeio = document.getElementById("pagRsvMeio");
  if(selPRMeio) selPRMeio.addEventListener("change", function(){ pagRsvUpdateMoeda(); pagRsvCalcBRL(); pagRsvUpdateImpacto(); });
  var selPRTipo = document.getElementById("pagRsvTipo");
  if(selPRTipo) selPRTipo.addEventListener("change", pagRsvUpdateImpacto);
  var inpPRVal = document.getElementById("pagRsvValor");
  if(inpPRVal) inpPRVal.addEventListener("input", function(){ pagRsvCalcBRL(); pagRsvUpdateImpacto(); });
  var inpPRCam = document.getElementById("pagRsvCambio");
  if(inpPRCam) inpPRCam.addEventListener("input", pagRsvCalcBRL);
  var mPR = document.getElementById("modalPagamentoReserva");
  if(mPR) mPR.addEventListener("click", function(e){ if(e.target === mPR) closePagRsv(); });

  // ─── Hóspedes CRM ───
  ["hospBusca","hospCategoria","hospPais","hospUltima","hospOrden"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener(id==="hospBusca" ? "input" : "change", renderHospedesTabela);
  });
  var btnClH = document.getElementById("btnCloseHosp");
  if(btnClH) btnClH.addEventListener("click", function(){ document.getElementById("modalHospede").classList.remove("open"); });
  var btnSvH = document.getElementById("btnHospSave");
  if(btnSvH) btnSvH.addEventListener("click", salvarHospede);
  var btnWaH = document.getElementById("btnHospWa");
  if(btnWaH) btnWaH.addEventListener("click", abrirHospedeWa);
  var mHosp = document.getElementById("modalHospede");
  if(mHosp) mHosp.addEventListener("click", function(e){ if(e.target === mHosp) mHosp.classList.remove("open"); });

  // ─── Comunicações ───
  var comB = document.getElementById("comBusca");
  if(comB) comB.addEventListener("input", renderComLista);
  var comC = document.getElementById("comCategoria");
  if(comC) comC.addEventListener("change", renderComLista);
  var comNov = document.getElementById("btnComNovo");
  if(comNov) comNov.addEventListener("click", novoComTemplate);
  var comSv = document.getElementById("btnComSave");
  if(comSv) comSv.addEventListener("click", salvarComTemplate);
  var comDl = document.getElementById("btnComDel");
  if(comDl) comDl.addEventListener("click", excluirComTemplate);
  var comCp = document.getElementById("btnComCopy");
  if(comCp) comCp.addEventListener("click", copiarComPreview);
  var comWa = document.getElementById("btnComWa");
  if(comWa) comWa.addEventListener("click", abrirComWa);
  var comCo = document.getElementById("comCorpo");
  if(comCo) comCo.addEventListener("input", renderComPreview);
  var comRs = document.getElementById("comReservaSel");
  if(comRs) comRs.addEventListener("change", onComReservaChange);
  document.querySelectorAll(".com-var").forEach(function(b){
    b.addEventListener("click", function(){ insertComVar(b.dataset.var); });
  });

  // ─── Calendário ───
  var btnCalPrev = document.getElementById("calMesPrev");
  if(btnCalPrev) btnCalPrev.addEventListener("click", function(){ calGoMes(-1); });
  var btnCalNext = document.getElementById("calMesNext");
  if(btnCalNext) btnCalNext.addEventListener("click", function(){ calGoMes(1); });

  // ─── DRE ───
  var btnPrev = document.getElementById("dreMesPrev");
  if(btnPrev) btnPrev.addEventListener("click", function(){ dreGoMes(-1); });
  var btnNext = document.getElementById("dreMesNext");
  if(btnNext) btnNext.addEventListener("click", function(){ dreGoMes(1); });
  var chkCons = document.getElementById("dreIncluirConsorcio");
  if(chkCons) chkCons.addEventListener("change", renderDRE);
  var btnExpDRE = document.getElementById("btnExportDRE");
  if(btnExpDRE) btnExpDRE.addEventListener("click", exportDREExcel);
  var chkCompare = document.getElementById("dreComparar");
  if(chkCompare) chkCompare.addEventListener("change", renderDRE);

  // Drill-down modal
  var btnCloseDrill = document.getElementById("btnCloseDrill");
  if(btnCloseDrill) btnCloseDrill.addEventListener("click", closeDrillModal);
  var md = document.getElementById("modalDrill");
  if(md) md.addEventListener("click", function(e){ if(e.target === md) closeDrillModal(); });

  // ─── Simples Nacional ───
  var btnSnPrev = document.getElementById("snAnoPrev");
  if(btnSnPrev) btnSnPrev.addEventListener("click", function(){ _snAno--; renderSimples(); });
  var btnSnNext = document.getElementById("snAnoNext");
  if(btnSnNext) btnSnNext.addEventListener("click", function(){ _snAno++; renderSimples(); });
  var snAnx = document.getElementById("snAnexo");
  if(snAnx) snAnx.addEventListener("change", renderSimples);
  var btnExpSN = document.getElementById("btnExportSN");
  if(btnExpSN) btnExpSN.addEventListener("click", exportSimplesExcel);

  // ─── Comissões ───
  document.querySelectorAll(".chip-btn[data-com-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarComPeriodoPreset(b.dataset.comPeriodo); });
  });
  ["comDataIni","comDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-com-periodo]").forEach(function(b){ b.classList.remove("active"); });
      renderComissoes();
    });
  });
  var btnExpCom = document.getElementById("btnExportCom");
  if(btnExpCom) btnExpCom.addEventListener("click", exportComissoesExcel);

  // ─── Pessoal ───
  var btnNovoEmp = document.getElementById("btnNovoEmpregado");
  if(btnNovoEmp) btnNovoEmp.addEventListener("click", function(){ openEmpModal(null); });
  var btnCloseEmp = document.getElementById("btnCloseEmpregado");
  if(btnCloseEmp) btnCloseEmp.addEventListener("click", closeEmpModal);
  var btnSaveEmp = document.getElementById("btnSaveEmpregado");
  if(btnSaveEmp) btnSaveEmp.addEventListener("click", saveEmpregado);
  var btnDelEmp = document.getElementById("btnDeleteEmpregado");
  if(btnDelEmp) btnDelEmp.addEventListener("click", deleteEmpregado);
  var mEmp = document.getElementById("modalEmpregado");
  if(mEmp) mEmp.addEventListener("click", function(e){ if(e.target === mEmp) closeEmpModal(); });
  document.querySelectorAll(".tab-btn[data-emp-tab]").forEach(function(b){
    b.addEventListener("click", function(){
      switchEmpTab(b.dataset.empTab);
      if(b.dataset.empTab === "historico" && _editingEmpId) renderEmpHistorico(_editingEmpId);
    });
  });
  var pesSearch = document.getElementById("pesSearch");
  if(pesSearch) pesSearch.addEventListener("input", renderPessoal);
  var btnHGP = document.getElementById("btnHistGlobalPes");
  if(btnHGP) btnHGP.addEventListener("click", openHistGlobalPes);
  var btnClHGP = document.getElementById("btnCloseHGP");
  if(btnClHGP) btnClHGP.addEventListener("click", function(){ document.getElementById("modalHistGlobalPes").classList.remove("open"); });
  var mHGP = document.getElementById("modalHistGlobalPes");
  if(mHGP) mHGP.addEventListener("click", function(e){ if(e.target === mHGP) mHGP.classList.remove("open"); });
  ["hgpBusca","hgpAno","hgpMes","hgpTipo"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener(id==="hgpBusca" ? "input" : "change", renderHistGlobalPes);
  });
  var hgpExp = document.getElementById("hgpExport");
  if(hgpExp) hgpExp.addEventListener("click", exportHistGlobalPes);

  // ─── Conciliação bancária ───
  var btnUp = document.getElementById("btnUploadExtrato");
  if(btnUp) btnUp.addEventListener("click", openUploadModal);
  var btnCloseUp = document.getElementById("btnCloseUpload");
  if(btnCloseUp) btnCloseUp.addEventListener("click", closeUploadModal);
  var btnProc = document.getElementById("btnProcessarUpload");
  if(btnProc) btnProc.addEventListener("click", processarUpload);
  var btnCloseC = document.getElementById("btnCloseConc");
  if(btnCloseC) btnCloseC.addEventListener("click", closeConcModal);
  var btnIgn = document.getElementById("btnIgnorarMov");
  if(btnIgn) btnIgn.addEventListener("click", ignorarMov);
  var btnCrC = document.getElementById("btnCriarCompDeMov");
  if(btnCrC) btnCrC.addEventListener("click", criarCompDeMov);
  var mup = document.getElementById("modalUpload");
  if(mup) mup.addEventListener("click", function(e){ if(e.target === mup) closeUploadModal(); });
  var mco = document.getElementById("modalConc");
  if(mco) mco.addEventListener("click", function(e){ if(e.target === mco) closeConcModal(); });
  ["concStatusFilter","concTipoFilter"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", renderConciliacao);
  });
  var btnIgnInt = document.getElementById("btnIgnorarInternas");
  if(btnIgnInt) btnIgnInt.addEventListener("click", ignorarTransferenciasInternas);
  var btnConfLote = document.getElementById("btnConfirmarMatchesLote");
  if(btnConfLote) btnConfLote.addEventListener("click", confirmarMatchesEmLote);
  var btnApag = document.getElementById("btnApagarExtratos");
  if(btnApag) btnApag.addEventListener("click", apagarExtratos);

  // ─── Retiros Sócios ───
  document.querySelectorAll(".chip-btn[data-ret-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarRetPeriodoPreset(b.dataset.retPeriodo); });
  });
  ["retDataIni","retDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-ret-periodo]").forEach(function(b){ b.classList.remove("active"); });
      renderRetiros();
    });
  });
  var btnNovoR = document.getElementById("btnNovoRetiro");
  if(btnNovoR) btnNovoR.addEventListener("click", function(){ openRetiroModal(null); });
  var btnCloseR = document.getElementById("btnCloseRetiro");
  if(btnCloseR) btnCloseR.addEventListener("click", closeRetiroModal);
  var btnSaveR = document.getElementById("btnSaveRetiro");
  if(btnSaveR) btnSaveR.addEventListener("click", saveRetiro);
  var btnDelR = document.getElementById("btnDeleteRetiro");
  if(btnDelR) btnDelR.addEventListener("click", deleteRetiro);
  var mret = document.getElementById("modalRetiro");
  if(mret) mret.addEventListener("click", function(e){ if(e.target === mret) closeRetiroModal(); });
  var btnExpRet = document.getElementById("btnExportRetiros");
  if(btnExpRet) btnExpRet.addEventListener("click", exportRetirosExcel);

  // ─── Egresos ───
  document.querySelectorAll(".chip-btn[data-egr-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarEgrPeriodoPreset(b.dataset.egrPeriodo); });
  });
  ["egrDataIni","egrDataFim","egrIncluirConsorcio"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      if(id.startsWith("egrData")) document.querySelectorAll(".chip-btn[data-egr-periodo]").forEach(function(b){ b.classList.remove("active"); });
      renderEgresos();
    });
  });
  var btnExpEgr = document.getElementById("btnExportEgresos");
  if(btnExpEgr) btnExpEgr.addEventListener("click", exportEgresosExcel);

  // ─── Caixa · Declarar saldo ───
  var btnCloseDS = document.getElementById("btnCloseDS");
  if(btnCloseDS) btnCloseDS.addEventListener("click", closeDeclararSaldoModal);
  var btnSaveDS = document.getElementById("btnSaveDS");
  if(btnSaveDS) btnSaveDS.addEventListener("click", saveDeclararSaldo);
  var mds = document.getElementById("modalDeclararSaldo");
  if(mds) mds.addEventListener("click", function(e){ if(e.target === mds) closeDeclararSaldoModal(); });

  // ─── Caixa ───
  document.querySelectorAll(".chip-btn[data-caixa-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarCaixaPeriodoPreset(b.dataset.caixaPeriodo); });
  });
  ["caixaDataIni","caixaDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-caixa-periodo]").forEach(function(b){ b.classList.remove("active"); });
      renderCaixa();
    });
  });

  // ─── Ingresos ───
  document.querySelectorAll(".chip-btn[data-ing-periodo]").forEach(function(b){
    b.addEventListener("click", function(){ aplicarIngPeriodoPreset(b.dataset.ingPeriodo); });
  });
  ["ingDataIni","ingDataFim"].forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener("change", function(){
      document.querySelectorAll(".chip-btn[data-ing-periodo]").forEach(function(b){ b.classList.remove("active"); });
      renderIngresos();
    });
  });
  var btnExpIng = document.getElementById("btnExportIng");
  if(btnExpIng) btnExpIng.addEventListener("click", exportIngresosExcel);

  // Pedido WhatsApp
  var btnPWA = document.getElementById("btnPedidoWhatsApp");
  if(btnPWA) btnPWA.addEventListener("click", copiarPedidoWhatsApp);

  // Despesa rápida
  var btnRap = document.getElementById("btnDespesaRapida");
  if(btnRap) btnRap.addEventListener("click", openRapidaModal);
  var btnCloseR = document.getElementById("btnCloseRapida");
  if(btnCloseR) btnCloseR.addEventListener("click", closeRapidaModal);
  var btnSaveR = document.getElementById("btnSaveRapida");
  if(btnSaveR) btnSaveR.addEventListener("click", saveRapida);
  var mr = document.getElementById("modalRapida");
  if(mr) mr.addEventListener("click", function(e){ if(e.target === mr) closeRapidaModal(); });

  // Modal pagamento
  var btnClosePag = document.getElementById("btnClosePag");
  if(btnClosePag) btnClosePag.addEventListener("click", closePagamentoModal);
  var btnSavePag = document.getElementById("btnSavePag");
  if(btnSavePag) btnSavePag.addEventListener("click", savePagamento);
  var mp = document.getElementById("modalPag");
  if(mp) mp.addEventListener("click", function(e){ if(e.target === mp) closePagamentoModal(); });

  // ─── Vistas públicas (sem login) · routing por hash ───
  function checkPublicRoute(){
    var hash = window.location.hash || "";
    if(hash.indexOf("#reserva") === 0){
      showPublicPreReserva();
      return true;
    }
    if(hash.indexOf("#completar/") === 0){
      var codigo = hash.replace("#completar/", "");
      showPublicCompletar(codigo);
      return true;
    }
    return false;
  }
  // Pre-reserva pública
  var btnPbEnv = document.getElementById("btnPbEnviar");
  if(btnPbEnv) btnPbEnv.addEventListener("click", enviarPreReserva);
  var pbCi = document.getElementById("pbCheckin");
  var pbCo = document.getElementById("pbCheckout");
  if(pbCi && pbCo){
    [pbCi, pbCo].forEach(function(e){ e.addEventListener("change", atualizarNoitesPreReserva); });
  }
  var pbCrian = document.getElementById("pbCriancas");
  if(pbCrian) pbCrian.addEventListener("change", function(){
    document.getElementById("pbIdadesWrap").style.display = Number(pbCrian.value) > 0 ? "block" : "none";
  });
  // Completar dados
  var btnPbCompl = document.getElementById("btnPbCompletar");
  if(btnPbCompl) btnPbCompl.addEventListener("click", enviarCompletarDados);

  // Check route público primeiro
  if(checkPublicRoute()) return;

  // Session restore
  var savedUser = sessionStorage.getItem("nordapp_user");
  var savedRole = sessionStorage.getItem("nordapp_role");
  if(savedUser && savedRole){
    try {
      currentUser = JSON.parse(savedUser);
      currentRole = savedRole;
      goToPainel();
    } catch(e){
      sessionStorage.removeItem("nordapp_user");
      sessionStorage.removeItem("nordapp_role");
    }
  }

  // Listener para mudanças de hash (navegação pública)
  window.addEventListener("hashchange", checkPublicRoute);

  // Atualiza relógio no painel a cada minuto
  setInterval(function(){
    if(document.getElementById("viewPainel").classList.contains("active")){
      updatePainelHeader();
    }
  }, 30000);
}

if(document.readyState === "loading"){
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

})();
