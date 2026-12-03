(function () {
  "use strict";

  var C = window.CURRICULO;
  var KEY = "planejador-curricular:" + C.id;
  var STATUS = ["pendente", "cursando", "concluida"];
  var ROTULO = { pendente: "Pendente", cursando: "Cursando", concluida: "Concluída" };
  var MAX_PLANO = 12;
  var SEMESTRE_PADRAO = "2026.2"; // semestre letivo atual, até a pessoa escolher outro
  var LIMITE_PADRAO = C.limiteCreditosPeriodo || 32;   // máximo de créditos por período (UFRJ)
  var MINIMO_PADRAO = C.minCreditosPeriodo || 6;       // mínimo de créditos por período (UFRJ)
  var LIMITE_ANTIGO = 26;                              // padrão das versões anteriores do site

  var CATEGORIAS = C.categorias;
  var catNome = {};
  CATEGORIAS.forEach(function (c) { catNome[c.id] = c.nome; });

  var porCodigo = {};
  C.disciplinas.forEach(function (d) { porCodigo[d.codigo] = d; });

  var estado = carregar();

  /* ---------- ícones (traços simples, sem dependências) ---------- */
  var ICONES = {
    logo: '<path d="M12 5v14M5 12h14"/>',
    painel: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    grade: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    plano: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    horas: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    config: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',
    upload: '<path d="M12 15V3m0 0L8 7m4-4l4 4M4 21h16"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    livro: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/>'
  };
  function ic(nome) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONES[nome] || "") + "</svg>";
  }

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function soma(lista, campo) { return lista.reduce(function (t, d) { return t + d[campo]; }, 0); }
  function $(id) { return document.getElementById(id); }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function isAcum(d) { return !!d.acumulativo; }
  function arred(n) { return Math.round(n); }

  /* ---------- estado e armazenamento ---------- */
  function estadoVazio() {
    return { status: {}, plano: {}, horas: {}, limite: LIMITE_PADRAO, minimo: MINIMO_PADRAO, nome: "", semestre: SEMESTRE_PADRAO, rotulos: {} };
  }
  function normalizar(e) {
    var r = estadoVazio();
    if (!e || typeof e !== "object") return r;
    Object.keys(e.status || {}).forEach(function (k) {
      var d = porCodigo[k];
      if (d && !isAcum(d) && STATUS.indexOf(e.status[k]) > 0) r.status[k] = e.status[k];
    });
    Object.keys(e.horas || {}).forEach(function (k) {
      var d = porCodigo[k], h = Number(e.horas[k]);
      if (d && isAcum(d) && h > 0) r.horas[k] = Math.min(Math.round(h), d.carga_horaria);
    });
    Object.keys(e.plano || {}).forEach(function (k) {
      var n = e.plano[k], d = porCodigo[k];
      if (d && !isAcum(d) && !r.status[k] && Number.isInteger(n) && n >= 1 && n <= MAX_PLANO) r.plano[k] = n;
    });
    var l = Number(e.limite), m = Number(e.minimo);
    // Compatibilidade: versões antigas salvavam o padrão 26 sem o campo "minimo".
    // Nesse caso 26 era só o padrão antigo e passa para o novo (32).
    if (e.minimo === undefined && l === LIMITE_ANTIGO) l = LIMITE_PADRAO;
    if (l >= 1 && l <= 80) r.limite = Math.round(l);
    if (m >= 1 && m <= 80) r.minimo = Math.round(m);
    if (r.minimo > r.limite) r.minimo = Math.min(MINIMO_PADRAO, r.limite);
    if (typeof e.nome === "string") r.nome = e.nome.slice(0, 40);
    // Semestre atual e nomes personalizados dos blocos (dados antigos sem esses campos usam o padrão).
    if (typeof e.semestre === "string" && /^20\d\d\.[12]$/.test(e.semestre)) r.semestre = e.semestre;
    if (e.rotulos && typeof e.rotulos === "object") {
      Object.keys(e.rotulos).forEach(function (k) {
        var n = Number(k), v = e.rotulos[k];
        if (Number.isInteger(n) && n >= 1 && n <= MAX_PLANO && typeof v === "string" && v.trim()) r.rotulos[n] = v.trim().slice(0, 30);
      });
    }
    return r;
  }
  function carregar() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return normalizar(JSON.parse(raw));
    } catch (_) { /* ignora */ }
    return estadoVazio();
  }
  function salvar() {
    try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (_) { /* ignora */ }
  }

  // Disciplinas acumulativas (extensão, complementares) têm status derivado das horas.
  function status(cod) {
    var d = porCodigo[cod];
    if (d && isAcum(d)) {
      var h = estado.horas[cod] || 0;
      return h >= d.carga_horaria ? "concluida" : (h > 0 ? "cursando" : "pendente");
    }
    return estado.status[cod] || "pendente";
  }
  function fracao(d) {
    if (isAcum(d)) return Math.min(1, (estado.horas[d.codigo] || 0) / d.carga_horaria);
    return status(d.codigo) === "concluida" ? 1 : 0;
  }
  function fracaoProjecao(d) {
    if (isAcum(d)) return fracao(d);
    return (status(d.codigo) !== "pendente" || estado.plano[d.codigo]) ? 1 : 0;
  }
  function setStatus(cod, s) {
    if (isAcum(porCodigo[cod])) return;
    if (s === "pendente") delete estado.status[cod];
    else { estado.status[cod] = s; delete estado.plano[cod]; }
    salvar();
    renderTudo();
  }
  function setHoras(cod, v) {
    var d = porCodigo[cod];
    if (!d || !isAcum(d)) return;
    var h = Math.max(0, Math.min(d.carga_horaria, Math.round(Number(v) || 0)));
    if (h) estado.horas[cod] = h; else delete estado.horas[cod];
    salvar();
    renderTudo();
    if ($("modal").open) abrirDetalhes(cod);
  }
  function setPlano(cod, n) {
    if (!n) delete estado.plano[cod];
    else estado.plano[cod] = n;
    salvar();
    renderTudo();
  }

  /* ---------- regras de requisitos ----------
   * Índice efetivo na linha do tempo: concluída = -1, cursando = 0, planejada = n, senão infinito.
   * Pré-requisito: índice MENOR que o período da disciplina.
   * Co-requisito: índice MENOR OU IGUAL ao período da disciplina.
   * "Posso cursar agora?" usa n = 0.
   */
  function indice(cod) {
    var s = status(cod);
    if (s === "concluida") return -1;
    if (s === "cursando") return 0;
    if (estado.plano[cod]) return estado.plano[cod];
    return Infinity;
  }
  function nomeCurto(cod) {
    var d = porCodigo[cod];
    return d ? d.nome + " (" + cod + ")" : cod;
  }
  function problemas(d, n) {
    var lista = [];
    (d.prerequisitos || []).forEach(function (p) {
      if (!(indice(p) < n)) lista.push("Pré-requisito pendente: " + nomeCurto(p));
    });
    (d.corequisitos || []).forEach(function (c) {
      if (!(indice(c) <= n)) lista.push("Co-requisito deve ser cursado junto ou antes: " + nomeCurto(c));
    });
    return lista;
  }

  /* ---------- cálculos ----------
   * fr(d) devolve a fração (0 a 1) do componente considerada cumprida.
   * Categorias com "exigencia" usam o total exigido; as demais somam os componentes,
   * contando de cada "grupo" de escolha restrita apenas o exigido (uma opção).
   */
  function calcular(fr) {
    var res = { cats: [], exigC: 0, exigH: 0, feitoC: 0, feitoH: 0 };
    CATEGORIAS.forEach(function (cat) {
      var itens = C.disciplinas.filter(function (d) { return d.categoria === cat.id; });
      if (!itens.length) return;
      var exC = 0, exH = 0, fC = 0, fH = 0;
      if (cat.exigencia) {
        exC = cat.exigencia.creditos; exH = cat.exigencia.horas;
        itens.forEach(function (d) { var f = fr(d); fC += d.creditos * f; fH += d.carga_horaria * f; });
        fC = Math.min(fC, exC); fH = Math.min(fH, exH);
      } else {
        var grupos = {};
        itens.forEach(function (d) {
          var f = fr(d);
          if (d.grupo) {
            var g = grupos[d.grupo] || (grupos[d.grupo] = { c: 0, h: 0 });
            g.c += d.creditos * f; g.h += d.carga_horaria * f;
          } else {
            exC += d.creditos; exH += d.carga_horaria;
            fC += d.creditos * f; fH += d.carga_horaria * f;
          }
        });
        Object.keys(grupos).forEach(function (k) {
          var req = C.grupos[k];
          exC += req.creditos; exH += req.horas;
          fC += Math.min(grupos[k].c, req.creditos);
          fH += Math.min(grupos[k].h, req.horas);
        });
      }
      res.cats.push({ id: cat.id, nome: cat.nome, exigC: exC, exigH: exH, feitoC: fC, feitoH: fH });
      res.exigC += exC; res.exigH += exH; res.feitoC += fC; res.feitoH += fH;
    });
    return res;
  }
  function emAndamento() {
    return C.disciplinas.filter(function (d) { return !isAcum(d) && status(d.codigo) === "cursando"; });
  }

  /* ---------- peças de interface ---------- */
  function cabecalho(titulo, sub, acoes) {
    return '<div class="page-head"><div><h1>' + titulo + "</h1>" +
      (sub ? '<p class="sub">' + esc(sub) + "</p>" : "") + "</div>" +
      '<div class="head-acoes">' + (acoes || "") + "</div></div>";
  }
  function miniProgresso() {
    var c = calcular(fracao);
    return '<span class="pill"><strong>' + pct(c.feitoH, c.exigH) + "%</strong> concluído · " +
      arred(c.feitoH) + " / " + c.exigH + " h</span>";
  }
  function irPara(rota, rotulo, primario) {
    return '<button type="button" class="btn' + (primario ? " primario" : "") + '" data-go="' + rota + '">' + rotulo + "</button>";
  }
  function controleHoras(d) {
    return '<label class="horas">Horas: <input type="number" min="0" max="' + d.carga_horaria +
      '" value="' + (estado.horas[d.codigo] || 0) + '" data-acao="horas" data-codigo="' + esc(d.codigo) +
      '" aria-label="Horas cumpridas de ' + esc(d.nome) + '"> / ' + d.carga_horaria + "</label>";
  }
  function saudacao() {
    var h = new Date().getHours();
    var s = h < 12 ? "Bom dia" : (h < 18 ? "Boa tarde" : "Boa noite");
    return s + (estado.nome ? ", " + esc(estado.nome) : "") + "!";
  }
  function barra(feito, andamento) {
    return '<div class="barra" role="progressbar" aria-valuenow="' + feito + '" aria-valuemin="0" aria-valuemax="100">' +
      (andamento ? '<div class="andamento" style="width:' + Math.min(100, feito + andamento) + '%"></div>' : "") +
      '<div class="feito" style="width:' + feito + '%"></div></div>';
  }

  /* ---------- vista: painel ---------- */
  function viewPainel() {
    var concl = calcular(fracao);
    var proj = calcular(fracaoProjecao);
    var cursando = emAndamento();
    var pFeito = pct(concl.feitoH, concl.exigH);
    var pAnd = Math.min(100 - pFeito, pct(soma(cursando, "carga_horaria"), concl.exigH));
    var obrig = C.disciplinas.filter(function (d) { return d.categoria === "obrigatoria"; });
    var obrigOk = obrig.filter(function (d) { return status(d.codigo) === "concluida"; }).length;
    var obrigAnd = obrig.filter(function (d) { return status(d.codigo) === "cursando"; }).length;
    var pProj = pct(proj.feitoH, proj.exigH);

    var kpis =
      '<div class="kpi-grid">' +
        '<div class="kpi">' +
          '<div class="kpi-topo"><span class="kpi-ic">' + ic("livro") + "</span>Progresso da graduação</div>" +
          '<div class="kpi-valor">' + pFeito + "%</div>" + barra(pFeito, pAnd) +
          '<div class="legenda">' +
            '<span><i class="ponto" style="background:var(--ok)"></i>Concluído ' + pFeito + "%</span>" +
            '<span><i class="ponto" style="background:var(--and)"></i>Cursando ' + pAnd + "%</span>" +
            '<span><i class="ponto" style="background:var(--borda)"></i>Faltante ' + Math.max(0, 100 - pFeito - pAnd) + "%</span>" +
          "</div></div>" +
        kpiCard("horas", "Carga horária", arred(concl.feitoH) + ' <small>/ ' + concl.exigH + " h</small>",
          "faltam " + Math.max(0, arred(concl.exigH - concl.feitoH)) + " h · " + arred(concl.feitoC) + " / " + concl.exigC + " créditos") +
        kpiCard("grade", "Disciplinas obrigatórias", obrigOk + ' <small>/ ' + obrig.length + "</small>",
          obrigAnd ? '<span class="mais">' + obrigAnd + " em andamento</span>" : "nenhuma em andamento") +
        kpiCard("plano", "Com o plano atual", pProj + "%",
          pProj > pFeito ? '<span class="mais">+' + (pProj - pFeito) + "%</span> se cumprir o planejamento" : "monte o planejamento para ver a projeção") +
      "</div>";

    var acoes =
      '<div class="acao-grid">' +
        acaoCard("c1", "check", "grade", "Marcar disciplinas cursadas", "Acompanhe a grade por período, veja requisitos e detalhes de cada disciplina.") +
        acaoCard("c2", "plano", "planejamento", "Planejar próximos períodos", "Distribua as disciplinas nos próximos períodos com validação de requisitos.") +
        acaoCard("c3", "horas", "horas", "Extensão e complementares", "Registre as horas já cumpridas de extensão e atividades complementares.") +
      "</div>";

    // Cursando agora
    var listaCursando = cursando.length
      ? cursando.map(function (d) {
          return '<div class="lista-item"><span class="rot-per">' + (d.periodo ? d.periodo + "º" : "—") + "</span>" +
            '<div class="li-corpo"><strong>' + esc(d.nome) + "</strong><small>" + esc(d.codigo) + " · " + d.creditos + " cr · " + d.carga_horaria + " h</small></div>" +
            '<div class="li-acoes"><button type="button" class="btn pequeno" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">Detalhes</button>' +
            '<button type="button" class="btn pequeno" data-acao="concluir" data-codigo="' + esc(d.codigo) + '">Concluir</button></div></div>';
        }).join("")
      : '<p class="vazio">Nenhuma disciplina marcada como "cursando". Abra a grade curricular e use o botão de status.</p>';

    // Próximas disponíveis (requisitos cumpridos)
    var disponiveis = C.disciplinas.filter(function (d) {
      return !isAcum(d) && status(d.codigo) === "pendente" && d.categoria !== "optativa" && problemas(d, 0).length === 0;
    }).sort(function (a, b) { return (a.periodo || 99) - (b.periodo || 99); });
    var listaDisp = disponiveis.length
      ? disponiveis.slice(0, 7).map(function (d) {
          var plan = estado.plano[d.codigo];
          return '<div class="lista-item"><span class="rot-per">' + (d.periodo ? d.periodo + "º" : "—") + "</span>" +
            '<div class="li-corpo"><strong>' + esc(d.nome) + "</strong><small>" + esc(d.codigo) + " · " + d.creditos + " cr · " + d.carga_horaria + " h</small></div>" +
            '<div class="li-acoes"><button type="button" class="btn pequeno" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">Detalhes</button>' +
            (plan ? '<span class="chip">' + esc(rotuloBloco(plan)) + "</span>"
                  : '<button type="button" class="btn pequeno" data-acao="planejar-rapido" data-codigo="' + esc(d.codigo) + '">Planejar</button>') +
            "</div></div>";
        }).join("")
      : '<p class="vazio">Nada liberado no momento. Marque o que você já concluiu na grade curricular.</p>';

    var duo =
      '<div class="duo">' +
        '<section class="bloco"><div class="bloco-topo"><div><h2>Cursando agora</h2><small>' + cursando.length + " em andamento</small></div>" +
          '<button type="button" class="link" data-go="grade">Ver grade</button></div><div class="lista">' + listaCursando + "</div></section>" +
        '<section class="bloco"><div class="bloco-topo"><div><h2>Disponíveis para cursar</h2><small>' + disponiveis.length + " com requisitos cumpridos</small></div>" +
          '<button type="button" class="link" data-go="planejamento">Planejar</button></div><div class="lista">' + listaDisp + "</div></section>" +
      "</div>";

    var cats = '<section class="bloco" style="margin-top:14px"><div class="bloco-topo"><div><h2>Progresso por categoria</h2><small>Carga horária e créditos</small></div></div><div class="cat-grid">' +
      concl.cats.map(function (c) {
        var p = pct(c.feitoH, c.exigH);
        return '<div class="cat"><div class="cat-topo"><strong>' + esc(c.nome) + "</strong><span>" + p + "%</span></div>" +
          '<div class="barra fina"><div class="feito" style="width:' + p + '%"></div></div>' +
          "<small>" + arred(c.feitoH) + " / " + c.exigH + " h · " + arred(c.feitoC) + " / " + c.exigC + " cr</small></div>";
      }).join("") + "</div></section>";

    var aviso = C.aviso ? '<div class="aviso">' + esc(C.aviso) + "</div>" : "";

    return cabecalho(saudacao(), "Acompanhe seu progresso, planeje os próximos períodos e veja o que falta para se formar.",
      irPara("grade", "Grade curricular") + irPara("horas", "Registrar horas") + irPara("planejamento", ic("plus") + " Planejar período", true)) +
      aviso + mascoteHTML("grande") + kpis + acoes + duo + cats;
  }
  function kpiCard(icone, rotulo, valor, detalhe) {
    return '<div class="kpi"><div class="kpi-topo"><span class="kpi-ic">' + ic(icone) + "</span>" + esc(rotulo) + "</div>" +
      '<div class="kpi-valor">' + valor + '</div><div class="kpi-det">' + detalhe + "</div></div>";
  }
  function acaoCard(cor, icone, rota, titulo, desc) {
    return '<button type="button" class="acao" data-go="' + rota + '"><div class="acao-img"><span class="acao-ic ' + cor + '">' + ic(icone) + "</span></div>" +
      "<strong>" + esc(titulo) + '</strong><span class="desc">' + esc(desc) + "</span></button>";
  }

  /* ---------- vista: grade ---------- */
  function cartao(d) {
    var s = status(d.codigo);
    var trava = !isAcum(d) && s === "pendente" && problemas(d, 0).length;
    var controle = isAcum(d)
      ? controleHoras(d)
      : '<button type="button" class="chip st-' + s + '" data-acao="status" data-codigo="' + esc(d.codigo) +
        '" title="Clique para alternar o status">' + ROTULO[s] + "</button>";
    return '<article class="card st-' + s + '">' +
      '<button type="button" class="card-main" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">' +
        '<span class="cod">' + esc(d.codigo) + "</span>" +
        "<strong>" + esc(d.nome) + "</strong>" +
        '<span class="meta">' + d.creditos + " cr · " + d.carga_horaria + " h</span>" +
      "</button>" +
      '<div class="card-foot">' + controle +
        (trava ? '<span class="trava" title="Há pré/co-requisitos pendentes">🔒 requisitos</span>' : "") +
      "</div></article>";
  }
  /* ---------- concluir / desmarcar período inteiro ----------
   * Só entram os componentes da coluna do período (obrigatórias e TCC). Os estágios
   * ficam na seção própria e não são afetados. O formato salvo no localStorage não muda.
   */
  function itensDoPeriodo(p) {
    return C.disciplinas.filter(function (d) {
      return d.periodo === p && d.categoria !== "estagio" && !isAcum(d);
    });
  }
  function periodoCompleto(p) {
    var l = itensDoPeriodo(p);
    return l.length > 0 && l.every(function (d) { return status(d.codigo) === "concluida"; });
  }
  function alternarPeriodo(p) {
    var lista = itensDoPeriodo(p);
    if (!lista.length) return;
    var desfazer = periodoCompleto(p);
    lista.forEach(function (d) {
      if (desfazer) delete estado.status[d.codigo];
      else { estado.status[d.codigo] = "concluida"; delete estado.plano[d.codigo]; }
    });
    salvar();
    renderTudo();
  }

  /* ---------- vista: grade ---------- */
  function catPill(id) {
    var c = calcular(fracao).cats.filter(function (x) { return x.id === id; })[0];
    if (!c) return "";
    return '<span class="pill"><strong>' + pct(c.feitoH, c.exigH) + "%</strong> · " + arred(c.feitoH) + " / " + c.exigH + " h · " +
      arred(c.feitoC) + " / " + c.exigC + " cr</span>";
  }
  // Agrupa em colunas: períodos numéricos primeiro (em ordem), depois colunas nomeadas.
  function colunasPor(lista, prefixoPeriodo) {
    var chaves = [], mapa = {};
    lista.forEach(function (d) {
      var k = d.periodo ? "p" + d.periodo : "c" + (d.coluna || "Outras");
      if (!mapa[k]) {
        mapa[k] = {
          periodo: d.periodo || 0,
          titulo: d.periodo ? (prefixoPeriodo || "") + d.periodo + "º período" : (d.coluna || "Outras"),
          lista: []
        };
        chaves.push(k);
      }
      mapa[k].lista.push(d);
    });
    var nums = chaves.filter(function (k) { return k.charAt(0) === "p"; })
      .sort(function (a, b) { return mapa[a].periodo - mapa[b].periodo; });
    var nomes = chaves.filter(function (k) { return k.charAt(0) === "c"; });
    return nums.concat(nomes).map(function (k) { return mapa[k]; });
  }
  function totaisColuna(lista) {
    var feitos = lista.filter(function (d) { return status(d.codigo) === "concluida"; });
    var g = lista[0] && lista[0].grupo && C.grupos ? C.grupos[lista[0].grupo] : null;
    if (g) {
      return "Escolha 1 opção · " + Math.min(soma(feitos, "creditos"), g.creditos) + "/" + g.creditos + " cr · " +
        Math.min(soma(feitos, "carga_horaria"), g.horas) + "/" + g.horas + " h";
    }
    return feitos.length + "/" + lista.length + " · " + soma(feitos, "creditos") + "/" + soma(lista, "creditos") + " cr · " +
      soma(feitos, "carga_horaria") + "/" + soma(lista, "carga_horaria") + " h";
  }
  function blocoColuna(col, comBotao) {
    var botao = "";
    if (comBotao && col.periodo) {
      var feito = periodoCompleto(col.periodo);
      var dica = feito ? "Desmarcar todas as disciplinas do " + col.periodo + "º período (voltam para pendente)"
                       : "Marcar todas as disciplinas do " + col.periodo + "º período como concluídas";
      botao = '<button type="button" class="btn-periodo" data-acao="periodo" data-periodo="' + col.periodo + '" aria-pressed="' + feito +
        '" title="' + esc(dica) + '" aria-label="' + esc(dica) + '">' + ic("check") + (feito ? "Desmarcar" : "Concluir") + "</button>";
    }
    return '<div class="coluna"><div class="coluna-topo"><h3>' + esc(col.titulo) + "</h3>" + botao + "</div>" +
      '<div class="totais">' + totaisColuna(col.lista) + "</div>" + col.lista.map(cartao).join("") + "</div>";
  }
  function viewGrade() {
    var obrig = C.disciplinas.filter(function (d) { return d.categoria === "obrigatoria" || d.categoria === "tcc"; });
    var opt = C.disciplinas.filter(function (d) { return d.categoria === "optativa"; });
    var est = C.disciplinas.filter(function (d) { return d.categoria === "estagio"; });
    var outros = C.disciplinas.filter(function (d) {
      return d.categoria !== "obrigatoria" && d.categoria !== "tcc" && d.categoria !== "optativa" && d.categoria !== "estagio";
    });

    var html = cabecalho("Grade curricular",
      "Clique no nome para ver detalhes e no botão de status para alternar entre pendente, cursando e concluída. Use “Concluir” no topo de cada período para marcar todas as disciplinas dele de uma vez.",
      miniProgresso());

    html += '<section class="secao"><div class="secao-topo"><div><h2>Disciplinas</h2>' +
      "<small>Obrigatórias do 1º ao 10º período e optativas de escolha condicionada.</small></div></div>" +
      '<div class="subsecao-titulo"><h3>Obrigatórias</h3>' + catPill("obrigatoria") + "</div>" +
      '<div class="colunas">' + colunasPor(obrig).map(function (c) { return blocoColuna(c, true); }).join("") + "</div>";
    if (opt.length) {
      html += '<div class="subsecao-titulo"><h3>Optativas de escolha condicionada</h3>' + catPill("optativa") +
        '<span class="vazio">Escolha livre entre os eixos, até completar a carga exigida.</span></div>' +
        '<div class="colunas">' + colunasPor(opt).map(function (c) { return blocoColuna(c, false); }).join("") + "</div>";
    }
    html += "</section>";

    if (est.length) {
      html += '<section class="secao"><div class="secao-topo"><div><h2>Estágios obrigatórios</h2>' +
        "<small>Estágios I, II e III são de escolha restrita: só uma opção de cada grupo é exigida. Os demais são fixos.</small></div>" +
        catPill("estagio") + "</div>" +
        '<div class="colunas">' + colunasPor(est, "Estágio obrigatório · ").map(function (c) { return blocoColuna(c, false); }).join("") + "</div></section>";
    }

    if (outros.length) {
      html += '<section class="secao"><div class="secao-topo"><div><h2>Extensão e atividades complementares</h2>' +
        "<small>Registre as horas de extensão e as atividades complementares concluídas.</small></div>" +
        catPill("extensao") + catPill("complementar") + "</div>" +
        '<div class="colunas">' + colunasPor(outros).map(function (c) { return blocoColuna(c, false); }).join("") + "</div></section>";
    }
    return html;
  }

  /* ---------- vista: planejamento ---------- */
  function maiorPlano() {
    var m = 0;
    Object.keys(estado.plano).forEach(function (k) { if (estado.plano[k] > m) m = estado.plano[k]; });
    return m;
  }
  /* Nomes dos blocos futuros: o bloco n é o n-ésimo semestre letivo depois do atual (…2026.2 → 2027.1 → 2027.2 → 2028.1…). */
  function semestreMais(sem, n) {
    var a = String(sem).split("."), total = parseInt(a[0], 10) * 2 + (parseInt(a[1], 10) - 1) + n;
    return Math.floor(total / 2) + "." + ((total % 2) + 1);
  }
  function rotuloBloco(p) { return estado.rotulos[p] || semestreMais(estado.semestre, p); }
  function subtituloBloco(p) {
    var s = [];
    if (p === 1) s.push("Próximo CRID");
    if (p === maiorPlano()) s.push("Previsão de Formatura");
    return s.join(" · ");
  }
  function opcoesSemestre() {
    var o = "";
    for (var y = 2024; y <= 2034; y++) {
      [1, 2].forEach(function (h) {
        var v = y + "." + h;
        o += '<option value="' + v + '"' + (v === estado.semestre ? " selected" : "") + ">" + v + "</option>";
      });
    }
    return o;
  }
  function opcoesPeriodo(sel) {
    var max = Math.min(MAX_PLANO, Math.max(4, maiorPlano() + 1));
    var o = '<option value="">Planejar em…</option>';
    for (var i = 1; i <= max; i++) {
      o += '<option value="' + i + '"' + (sel === i ? " selected" : "") + ">" + esc(rotuloBloco(i)) + "</option>";
    }
    return o;
  }
  function cartaoPlanejado(d, p) {
    var probs = problemas(d, p);
    return '<article class="card">' +
      '<button type="button" class="card-main" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">' +
        '<span class="cod">' + esc(d.codigo) + "</span><strong>" + esc(d.nome) + "</strong>" +
        '<span class="meta">' + d.creditos + " cr · " + d.carga_horaria + " h</span></button>" +
      '<div class="card-foot"><select data-acao="planejar" data-codigo="' + esc(d.codigo) + '" aria-label="Mover ' + esc(d.nome) + '">' +
        opcoesPeriodo(p) + '</select><button type="button" class="chip" data-acao="remover" data-codigo="' + esc(d.codigo) + '">Remover</button></div>' +
      (probs.length ? '<ul class="problemas">' + probs.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" : "") +
      "</article>";
  }
  function viewPlano() {
    var pendentes = C.disciplinas.filter(function (d) {
      return !isAcum(d) && status(d.codigo) === "pendente" && !estado.plano[d.codigo];
    });
    var disponiveis = pendentes.length
      ? pendentes.map(function (d) {
          return '<article class="card"><button type="button" class="card-main" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">' +
            '<span class="cod">' + esc(d.codigo) + "</span><strong>" + esc(d.nome) + "</strong>" +
            '<span class="meta">' + d.creditos + " cr · " + d.carga_horaria + " h</span></button>" +
            '<div class="card-foot"><select data-acao="planejar" data-codigo="' + esc(d.codigo) + '" aria-label="Planejar ' + esc(d.nome) + '">' +
            opcoesPeriodo(0) + "</select></div></article>";
        }).join("")
      : '<p class="vazio">Nenhuma disciplina pendente fora do plano.</p>';

    var n = Math.min(MAX_PLANO, Math.max(3, maiorPlano() + 1));
    var cols = "";
    for (var p = 1; p <= n; p++) {
      var lista = C.disciplinas.filter(function (d) { return estado.plano[d.codigo] === p; });
      var cred = soma(lista, "creditos");
      var estouro = cred > estado.limite;
      var abaixo = lista.length > 0 && cred < estado.minimo;
      cols += '<div class="coluna' + (estouro || abaixo ? " aviso-limite" : "") + '"><h3><button type="button" class="rotulo-bloco" data-acao="renomear-bloco" data-bloco="' + p + '" title="Clique para renomear este bloco" aria-label="Renomear ' + esc(rotuloBloco(p)) + '">' + esc(rotuloBloco(p)) + "</button></h3>" +
        (subtituloBloco(p) ? '<small class="sub-bloco">' + subtituloBloco(p) + "</small>" : "") +
        '<div class="totais">' + cred + " cr (mín. " + estado.minimo + " · máx. " + estado.limite + ") · " + soma(lista, "carga_horaria") + " h</div>" +
        (abaixo ? '<p class="aviso-minimo" role="alert">O mínimo permitido pela UFRJ é ' + estado.minimo + " créditos por período. Este período soma " + cred + ".</p>" : "") +
        (estouro ? '<p class="aviso-minimo" role="alert">Acima do máximo de ' + estado.limite + " créditos por período (soma " + cred + ").</p>" : "") +
        (lista.length ? lista.map(function (d) { return cartaoPlanejado(d, p); }).join("") : '<p class="vazio">Vazio</p>') +
        "</div>";
    }
    var proj = calcular(fracaoProjecao);
    var topo =
      '<div class="plano-topo">' +
        mascoteHTML("mini") +
        '<label class="campo">Semestre atual' +
          '<select data-acao="semestre" class="sel-semestre">' + opcoesSemestre() + "</select></label>" +
        '<label class="campo">Mínimo de créditos por período' +
          '<input type="number" data-acao="minimo" min="1" max="' + estado.limite + '" value="' + estado.minimo + '"></label>' +
        '<label class="campo">Máximo de créditos por período' +
          '<input type="number" data-acao="limite" min="' + estado.minimo + '" max="80" value="' + estado.limite + '"></label>' +
        '<span class="pill">Projeção: <strong>' + pct(proj.feitoH, proj.exigH) + "%</strong> da graduação ao cumprir o plano</span>" +
      "</div>";
    return cabecalho("Planejamento", "Escolha seu semestre atual e planeje os semestres seguintes (por exemplo, " + semestreMais(estado.semestre, 1) + " é o próximo CRID); disciplinas “cursando” contam como o semestre atual. Clique no nome de um bloco para personalizá-lo. Extensão e atividades complementares ficam na página própria.", miniProgresso()) +
      topo +
      '<div class="plano-layout">' +
        '<div class="painel"><h3>Disponíveis para planejar</h3>' + disponiveis + "</div>" +
        '<div class="colunas">' + cols + "</div>" +
      "</div>";
  }

  /* ---------- vista: extensão e complementares ---------- */
  function cardComplementares(c, lista) {
    var p = pct(c.feitoH, c.exigH);
    return '<article class="horas-card" style="grid-column:1/-1">' +
      '<div class="hc-topo"><strong>' + esc(c.nome) + "</strong></div>" +
      '<p style="color:var(--suave);font-size:.84rem">Cada atividade vale 1 crédito / 45 h. O curso exige ' + c.exigC + " créditos / " + c.exigH + " h: marque as que você já concluiu.</p>" +
      '<div class="kpi-valor">' + arred(c.feitoH) + " <small>/ " + c.exigH + " h</small></div>" + barra(p, 0) +
      '<div class="hc-linha"><span>' + p + "% · faltam " + Math.max(0, arred(c.exigH - c.feitoH)) + " h</span></div>" +
      '<div class="lista">' + lista.map(function (d) {
        var s = status(d.codigo);
        return '<div class="lista-item"><div class="li-corpo"><strong>' + esc(d.nome) + "</strong><small>" + esc(d.codigo) + " · " + d.creditos + " cr · " + d.carga_horaria + " h</small></div>" +
          '<div class="li-acoes"><button type="button" class="btn pequeno" data-acao="detalhes" data-codigo="' + esc(d.codigo) + '">Detalhes</button>' +
          '<button type="button" class="chip st-' + s + '" data-acao="status" data-codigo="' + esc(d.codigo) + '">' + ROTULO[s] + "</button></div></div>";
      }).join("") + "</div></article>";
  }
  function viewHoras() {
    var itens = C.disciplinas.filter(isAcum);
    var cards = itens.map(function (d) {
      var h = estado.horas[d.codigo] || 0;
      var p = pct(h, d.carga_horaria);
      var s = status(d.codigo);
      return '<article class="horas-card">' +
        '<div class="hc-topo"><strong>' + esc(d.nome) + '</strong><span class="chip st-' + s + '">' + ROTULO[s] + "</span></div>" +
        (d.obs ? '<p class="sub" style="color:var(--suave);font-size:.84rem">' + esc(d.obs) + "</p>" : "") +
        '<div class="kpi-valor">' + h + ' <small>/ ' + d.carga_horaria + " h</small></div>" + barra(p, 0) +
        '<div class="hc-linha">' + controleHoras(d) + "<span>" + p + "% · faltam " + (d.carga_horaria - h) + " h</span></div>" +
      "</article>";
    }).join("");
    var compl = calcular(fracao).cats.filter(function (c) { return c.id === "complementar"; })[0];
    var listaCompl = C.disciplinas.filter(function (d) { return d.categoria === "complementar" && !isAcum(d); });
    if (compl && listaCompl.length) cards += cardComplementares(compl, listaCompl);
    return cabecalho("Extensão e atividades complementares", "Registre as horas de extensão e marque as atividades complementares concluídas. O progresso entra automaticamente no cálculo da graduação.", miniProgresso()) +
      '<div class="horas-grid">' + (cards || '<p class="vazio">Este currículo não tem componentes acumulativos.</p>') + "</div>";
  }

  /* ---------- vista: configurações ---------- */
  function viewConfig() {
    return cabecalho("Configurações", "Preferências e dados salvos neste navegador.") +
      '<div class="cfg-grid">' +
        '<section class="bloco"><div class="bloco-topo"><h2>Perfil</h2></div>' +
          '<label class="campo">Seu nome (aparece na saudação do painel)<input type="text" data-acao="nome" maxlength="40" value="' + esc(estado.nome) + '"></label></section>' +
        '<section class="bloco"><div class="bloco-topo"><h2>Planejamento</h2></div>' +
          '<label class="campo">Mínimo de créditos por período (UFRJ: ' + MINIMO_PADRAO + ')<input type="number" data-acao="minimo" min="1" max="' + estado.limite + '" value="' + estado.minimo + '"></label>' +
          '<label class="campo" style="margin-top:10px">Máximo de créditos por período (UFRJ: ' + LIMITE_PADRAO + ')<input type="number" data-acao="limite" min="' + estado.minimo + '" max="80" value="' + estado.limite + '"></label></section>' +
        '<section class="bloco"><div class="bloco-topo"><h2>Aparência</h2></div>' +
          '<div class="cfg-acoes"><button type="button" class="btn" data-acao="tema" data-tema="light">' + ic("sun") + ' Claro</button>' +
          '<button type="button" class="btn" data-acao="tema" data-tema="dark">' + ic("moon") + " Escuro</button>" +
          '<button type="button" class="btn" data-acao="tema" data-tema="auto">Automático</button></div></section>' +
        '<section class="bloco"><div class="bloco-topo"><h2>Seus dados</h2></div>' +
          '<p class="nota">Tudo fica salvo apenas neste navegador. Exporte um backup para trocar de aparelho.</p>' +
          '<div class="cfg-acoes"><button type="button" class="btn" data-acao="exportar">' + ic("download") + " Exportar progresso</button>" +
          '<label class="btn" for="arquivo-importar">' + ic("upload") + " Importar progresso</label>" +
          '<button type="button" class="btn perigo" data-acao="limpar">' + ic("trash") + " Limpar tudo</button></div></section>" +
        '<section class="bloco"><div class="bloco-topo"><h2>Sobre os dados</h2></div>' +
          '<p class="nota">' + esc(C.curso) + " · " + esc(C.instituicao || "") + "</p>" +
          '<p class="nota">' + esc(C.aviso || "") + "</p></section>" +
      "</div>";
  }

  /* ---------- modal de detalhes ---------- */
  function chips(codigos) {
    if (!codigos || !codigos.length) return "—";
    return '<div class="lista-chips">' + codigos.map(function (c) {
      var s = porCodigo[c] ? status(c) : "pendente";
      return '<span class="chip st-' + s + '">' + esc(nomeCurto(c)) + " · " + ROTULO[s] + "</span>";
    }).join("") + "</div>";
  }
  function abrirDetalhes(cod) {
    var d = porCodigo[cod];
    if (!d) return;
    var libera = C.disciplinas.filter(function (x) { return (x.prerequisitos || []).indexOf(cod) >= 0; })
      .map(function (x) { return x.codigo; });
    var s = status(cod);
    var controle = isAcum(d)
      ? controleHoras(d)
      : STATUS.map(function (st) {
          return '<button type="button" class="btn" data-acao="status-modal" data-codigo="' + esc(cod) + '" data-status="' + st + '"' +
            (st === s ? ' aria-pressed="true" style="border-color:var(--link);font-weight:600"' : "") + ">" + ROTULO[st] + "</button>";
        }).join("");
    var periodo = d.periodo ? d.periodo + "º período" : (d.coluna || "Sem período fixo");
    var grupo = d.grupo && C.grupos && C.grupos[d.grupo]
      ? "Escolha restrita: é exigida uma opção do grupo (" + C.grupos[d.grupo].creditos + " cr / " + C.grupos[d.grupo].horas + " h)"
      : "";
    var m = $("modal");
    m.innerHTML =
      '<h2 id="modal-titulo">' + esc(d.nome) + "</h2>" +
      '<div class="sub">' + esc(d.codigo) + " · " + esc(catNome[d.categoria] || d.categoria) + "</div>" +
      "<dl>" +
        "<dt>Período sugerido</dt><dd>" + esc(periodo) + "</dd>" +
        (d.eixo ? "<dt>Eixo</dt><dd>" + esc(d.eixo) + "</dd>" : "") +
        "<dt>Créditos</dt><dd>" + d.creditos + "</dd>" +
        "<dt>Carga horária</dt><dd>" + d.carga_horaria + " h</dd>" +
        "<dt>Pré-requisitos</dt><dd>" + chips(d.prerequisitos) + "</dd>" +
        "<dt>Co-requisitos</dt><dd>" + chips(d.corequisitos) + "</dd>" +
        "<dt>Libera</dt><dd>" + chips(libera) + "</dd>" +
        (grupo ? "<dt>Grupo</dt><dd>" + esc(grupo) + "</dd>" : "") +
        (d.obs ? "<dt>Observações</dt><dd>" + esc(d.obs) + "</dd>" : "") +
      "</dl>" +
      '<div class="modal-acoes">' + controle + "</div>" +
      '<div class="modal-acoes"><button type="button" class="btn" data-acao="fechar">Fechar</button></div>';
    if (typeof m.showModal === "function") { if (!m.open) m.showModal(); } else m.setAttribute("open", "");
  }
  function fecharModal() {
    var m = $("modal");
    if (typeof m.close === "function") m.close(); else m.removeAttribute("open");
  }

  /* ---------- exportar / importar / limpar / tema ---------- */
  function exportar() {
    var dados = {
      curriculo: C.id,
      exportadoEm: new Date().toISOString(),
      status: estado.status, plano: estado.plano, horas: estado.horas, limite: estado.limite, minimo: estado.minimo, nome: estado.nome,
      semestre: estado.semestre, rotulos: estado.rotulos
    };
    var blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "progresso-" + C.id + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function importar(arquivo) {
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () {
      try {
        var dados = JSON.parse(leitor.result);
        if (dados.curriculo && dados.curriculo !== C.id &&
            !confirm("Este arquivo é de outro currículo (" + dados.curriculo + "). Importar mesmo assim?")) return;
        if (!confirm("Substituir seu progresso atual pelo conteúdo do arquivo?")) return;
        estado = normalizar(dados);
        completosAnt = periodosCompletos();
        salvar();
        renderTudo();
      } catch (_) {
        alert("Não foi possível ler o arquivo. Verifique se é um JSON exportado por este site.");
      }
    };
    leitor.readAsText(arquivo);
  }
  function limpar() {
    if (!confirm("Apagar todo o progresso e o planejamento deste navegador? Exporte um backup antes, se quiser.")) return;
    estado = estadoVazio();
    completosAnt = [];
    salvar();
    renderTudo();
  }
  function setTema(t) {
    try {
      if (t === "light" || t === "dark") {
        document.documentElement.setAttribute("data-tema", t);
        localStorage.setItem("planejador-tema", t);
      } else {
        document.documentElement.removeAttribute("data-tema");
        localStorage.removeItem("planejador-tema");
      }
    } catch (_) { /* ignora */ }
  }

  /* ---------- mascote (Capivara) ----------
   * Estado por prioridade: formado (100% da graduação) > comemoração temporária de período
   * concluído > alerta (conflito de requisitos ou créditos fora do mínimo/máximo) >
   * feliz (planejamento 100% válido) > padrão.
   */
  var MASCOTES = {
    padrao: { src: "assets/mascote-padrao.png", alt: "Capivara de óculos e camisa, sorrindo" },
    alerta: { src: "assets/mascote-alerta.png", alt: "Capivara suando, preocupada" },
    feliz: { src: "assets/mascote-feliz.png", alt: "Capivara animada, com os olhos brilhando" },
    formado: { src: "assets/mascote-formado.png", alt: "Capivara formada, de óculos escuros e capelo" }
  };
  var felizAte = 0, felizMsg = "", timerFeliz = null, completosAnt = [], ultimoMascote = "";

  function periodosCompletos() {
    var ps = [];
    C.disciplinas.forEach(function (d) { if (d.periodo && ps.indexOf(d.periodo) < 0) ps.push(d.periodo); });
    return ps.filter(periodoCompleto);
  }
  // Chamada a cada render: se algum período acabou de ficar completo, o mascote comemora por 6 s.
  function verificarComemoracao() {
    var agora = periodosCompletos();
    var novos = agora.filter(function (p) { return completosAnt.indexOf(p) < 0; });
    completosAnt = agora;
    if (!novos.length) return;
    felizMsg = novos.map(function (n) { return n + "º"; }).join(" e ") +
      (novos.length === 1 ? " período concluído" : " períodos concluídos") + ". Mandou bem!";
    felizAte = Date.now() + 6000;
    clearTimeout(timerFeliz);
    timerFeliz = setTimeout(atualizarMascotes, 6100);
  }
  function problemasPlano() {
    var lista = [];
    var max = maiorPlano();
    for (var p = 1; p <= max; p++) {
      var itens = C.disciplinas.filter(function (d) { return estado.plano[d.codigo] === p; });
      if (!itens.length) continue;
      var cred = soma(itens, "creditos");
      if (cred < estado.minimo) lista.push(rotuloBloco(p) + ": " + cred + " cr, abaixo do mínimo de " + estado.minimo + " cr");
      if (cred > estado.limite) lista.push(rotuloBloco(p) + ": " + cred + " cr, acima do máximo de " + estado.limite + " cr");
      itens.forEach(function (d) {
        problemas(d, p).forEach(function (m) { lista.push(rotuloBloco(p) + " · " + d.nome + ": " + m); });
      });
    }
    return lista;
  }
  function mascoteEstado() {
    var c = calcular(fracao);
    if (c.exigH && c.feitoH >= c.exigH - 0.001) {
      return { id: "formado", titulo: "Parabéns, você se formou!", msg: "Você cumpriu as " + c.exigH + " h da graduação.", itens: [] };
    }
    if (Date.now() < felizAte) return { id: "feliz", titulo: "Período concluído!", msg: felizMsg, itens: [] };
    var probs = problemasPlano();
    if (probs.length) {
      return {
        id: "alerta",
        titulo: probs.length === 1 ? "1 ponto de atenção" : probs.length + " pontos de atenção",
        msg: "Revise o planejamento: conflito de requisitos ou créditos fora do mínimo/máximo.",
        itens: probs.slice(0, 3), mais: probs.length - 3
      };
    }
    if (Object.keys(estado.plano).length) {
      return { id: "feliz", titulo: "Planejamento válido!", msg: "Requisitos e créditos de todos os períodos planejados estão em dia.", itens: [] };
    }
    return { id: "padrao", titulo: "Tudo certo por aqui", msg: "Marque o que você já cursou e monte o plano dos próximos períodos.", itens: [] };
  }
  function mascoteHTML(modo) {
    var e = mascoteEstado(), m = MASCOTES[e.id];
    var tam = modo === "mini" ? 48 : 104;
    var img = '<img class="mascote-img ' + e.id + (e.id !== ultimoMascote ? " anima" : "") + '" src="' + m.src +
      '" alt="' + esc(m.alt) + '" width="' + tam + '" height="' + tam + '">';
    if (modo === "mini") {
      return '<div class="mascote-slot mascote-mini estado-' + e.id + '" data-modo="mini" role="status">' + img +
        "<div><strong>" + esc(e.titulo) + "</strong><span>" + esc(e.msg) + "</span></div></div>";
    }
    var itens = e.itens && e.itens.length
      ? '<ul class="mascote-itens">' + e.itens.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
        (e.mais > 0 ? "<li>… e mais " + e.mais + "</li>" : "") + "</ul>"
      : "";
    var acao = e.id === "alerta" && rota() !== "planejamento" ? irPara("planejamento", "Ver planejamento") : "";
    return '<section class="mascote-slot mascote-card estado-' + e.id + '" data-modo="grande" role="status" aria-live="polite">' + img +
      '<div class="mascote-txt"><strong>' + esc(e.titulo) + "</strong><p>" + esc(e.msg) + "</p>" + itens + acao + "</div></section>";
  }
  function atualizarMascotes() {
    Array.prototype.forEach.call(document.querySelectorAll(".mascote-slot"), function (el) {
      el.outerHTML = mascoteHTML(el.getAttribute("data-modo"));
    });
    ultimoMascote = mascoteEstado().id;
  }

  /* ---------- rotas e render geral ---------- */
  var ROTAS = {
    painel: { titulo: "Painel", icone: "painel" },
    grade: { titulo: "Grade curricular", icone: "grade" },
    planejamento: { titulo: "Planejamento", icone: "plano" },
    horas: { titulo: "Extensão e complementares", icone: "horas" },
    config: { titulo: "Configurações", icone: "config" }
  };
  var NAV = [
    { r: "painel" },
    { sec: "Currículo" },
    { r: "grade" },
    { r: "planejamento" },
    { r: "horas" },
    { sec: "Dados" },
    { acao: "exportar", t: "Exportar progresso", i: "download" },
    { label: "arquivo-importar", t: "Importar progresso", i: "upload" },
    { r: "config" }
  ];
  function rota() {
    var h = (location.hash || "#painel").slice(1);
    return ROTAS[h] ? h : "painel";
  }
  function renderNav(atual) {
    $("nav").innerHTML = NAV.map(function (n) {
      if (n.sec) return '<p class="nav-sec">' + esc(n.sec) + "</p>";
      if (n.r) {
        var R = ROTAS[n.r];
        return '<a class="nav-item" href="#' + n.r + '"' + (n.r === atual ? ' aria-current="page"' : "") + ">" + ic(R.icone) + esc(R.titulo) + "</a>";
      }
      if (n.acao) return '<button type="button" class="nav-item" data-acao="' + n.acao + '">' + ic(n.i) + esc(n.t) + "</button>";
      return '<label class="nav-item" for="' + n.label + '">' + ic(n.i) + esc(n.t) + "</label>";
    }).join("");
  }
  function renderTudo() {
    verificarComemoracao();
    var r = rota();
    var rolagens = Array.prototype.map.call(document.querySelectorAll("#vista .colunas, #vista .painel"), function (el) {
      return [el.scrollLeft, el.scrollTop];
    });
    var html = r === "painel" ? viewPainel() : r === "grade" ? viewGrade() : r === "planejamento" ? viewPlano() : r === "horas" ? viewHoras() : viewConfig();
    $("vista").innerHTML = html;
    Array.prototype.forEach.call(document.querySelectorAll("#vista .colunas, #vista .painel"), function (el, i) {
      if (rolagens[i]) { el.scrollLeft = rolagens[i][0]; el.scrollTop = rolagens[i][1]; }
    });
    renderNav(r);
    $("crumb").innerHTML = ic(ROTAS[r].icone) + esc(ROTAS[r].titulo);
    document.title = ROTAS[r].titulo + " · Planejador Curricular";
    ultimoMascote = mascoteEstado().id;
    fecharMenu();
  }
  function abrirMenu() { $("lateral").classList.add("aberto"); $("fundo-menu").classList.add("aberto"); }
  function fecharMenu() { $("lateral").classList.remove("aberto"); $("fundo-menu").classList.remove("aberto"); }

  /* Renomear bloco: o título vira um campo de texto; Enter/saída confirma, Esc cancela, vazio volta ao nome automático. */
  function editarRotulo(btn) {
    var p = parseInt(btn.getAttribute("data-bloco"), 10);
    var inp = document.createElement("input");
    inp.type = "text"; inp.className = "rotulo-input"; inp.maxLength = 30; inp.value = rotuloBloco(p);
    inp.setAttribute("aria-label", "Nome do bloco");
    var fim = false;
    function sair(salvarNome) {
      if (fim) return; fim = true;
      if (salvarNome) {
        var v = inp.value.trim().slice(0, 30);
        if (!v || v === semestreMais(estado.semestre, p)) delete estado.rotulos[p]; else estado.rotulos[p] = v;
        salvar();
      }
      renderTudo();
    }
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); sair(true); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); sair(false); }
    });
    inp.addEventListener("blur", function () { sair(true); });
    btn.replaceWith(inp);
    inp.focus(); inp.select();
  }

  /* ---------- tour guiado (onboarding) ----------
   * Aparece sozinho só na primeira visita (flag "farmaflow_tour_concluido" no localStorage) e pode
   * ser reaberto pelo botão "? Ajuda / Tutorial". Pular, Esc e "Começar!" gravam a flag.
   * Cada passo leva para a página que explica e destaca a área com um spotlight.
   */
  var TOUR_KEY = "farmaflow_tour_concluido";
  var PASSOS = [
    { titulo: "Boas-vindas", rota: "painel", alvo: null,
      texto: "Oi! Eu sou a Capivara do Fundão. Vou te mostrar rapidinho como montar sua grade da Farmácia UFRJ (matriz 2026) sem dor de cabeça." },
    { titulo: "Status das matérias", rota: "grade", alvo: "#vista .colunas .coluna",
      texto: "Clique em qualquer disciplina para alternar entre Pendente, Cursando e Concluída — ou use o botão no topo de cada período para concluir tudo de uma vez!" },
    { titulo: "Planejamento e créditos", rota: "planejamento", alvo: "#vista .plano-topo",
      texto: "Simule seus próximos semestres (2027.1, 2027.2...). Eu aviso na hora se faltar algum pré-requisito ou se você sair dos limites da UFRJ (mín. " +
        MINIMO_PADRAO + " e máx. " + LIMITE_PADRAO + " créditos)." },
    { titulo: "Progresso e backup", rota: "painel", alvo: "#vista .kpi-grid",
      texto: "Acompanhe suas horas de extensão, estágios e optativas aqui em cima, e lembre-se de exportar seu backup em JSON quando quiser salvar em outro dispositivo!" }
  ];
  var tour = null; // { i, rotaOrigem, foco, timer } enquanto o tour está aberto
  var OPCAO_SCROLL = { capture: true, passive: true };

  function tourVisto() {
    try { return localStorage.getItem(TOUR_KEY) === "true"; } catch (_) { return true; } // sem storage: não repete sozinho
  }
  function marcarTourVisto() {
    try { localStorage.setItem(TOUR_KEY, "true"); } catch (_) { /* ignora */ }
  }
  function iniciarTour() {
    if (tour) return;
    fecharMenu();
    if ($("modal").open) fecharModal();
    tour = { i: 0, rotaOrigem: rota(), foco: document.activeElement, timer: null };
    var el = document.createElement("div");
    el.id = "tour";
    el.className = "tour";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "tour-titulo");
    el.innerHTML =
      '<div class="tour-fundo" id="tour-fundo"></div>' +
      '<div class="tour-spot" id="tour-spot"></div>' +
      '<div class="tour-card" id="tour-card">' +
        '<img class="tour-img" src="assets/mascote-padrao.png" alt="Capivara do Fundão, mascote do Planejador" width="64" height="64">' +
        '<div class="tour-corpo">' +
          '<div class="tour-topo"><span class="tour-passo" id="tour-passo"></span>' +
            '<button type="button" class="tour-pular" data-tour="pular">Pular</button></div>' +
          '<h2 id="tour-titulo"></h2><p id="tour-texto"></p>' +
          '<div class="tour-rodape"><div class="tour-pontos" id="tour-pontos" aria-hidden="true"></div>' +
            '<div class="tour-botoes"><button type="button" class="btn" data-tour="anterior" id="tour-anterior">Anterior</button>' +
            '<button type="button" class="btn primario" data-tour="proximo" id="tour-proximo">Próximo</button></div></div>' +
        "</div></div>";
    document.body.appendChild(el);
    el.addEventListener("click", cliqueTour);
    document.addEventListener("keydown", teclaTour, true);
    window.addEventListener("resize", posicionarTour);
    window.addEventListener("scroll", posicionarTour, OPCAO_SCROLL);
    mostrarPasso(0);
  }
  function fecharTour() {
    if (!tour) return;
    var t = tour;
    tour = null;
    clearTimeout(t.timer);
    document.removeEventListener("keydown", teclaTour, true);
    window.removeEventListener("resize", posicionarTour);
    window.removeEventListener("scroll", posicionarTour, OPCAO_SCROLL);
    var el = $("tour");
    if (el) el.remove();
    marcarTourVisto();
    if (rota() !== t.rotaOrigem) location.hash = "#" + t.rotaOrigem; // volta para onde a pessoa estava
    if (t.foco && t.foco !== document.body && document.contains(t.foco)) {
      try { t.foco.focus({ preventScroll: true }); } catch (_) { /* ignora */ }
    }
  }
  function mostrarPasso(i) {
    tour.i = i;
    var p = PASSOS[i];
    $("tour-passo").textContent = "Passo " + (i + 1) + " de " + PASSOS.length;
    $("tour-titulo").textContent = p.titulo;
    $("tour-texto").textContent = p.texto;
    $("tour-anterior").hidden = i === 0;
    $("tour-proximo").textContent = i === PASSOS.length - 1 ? "Começar!" : "Próximo";
    $("tour-pontos").innerHTML = PASSOS.map(function (_, k) { return '<span class="' + (k === i ? "ativo" : "") + '"></span>'; }).join("");
    var mudou = rota() !== p.rota;
    if (mudou) location.hash = "#" + p.rota;
    clearTimeout(tour.timer);
    tour.timer = setTimeout(function () {
      if (!tour) return;
      rolarAteAlvo();
      posicionarTour();
      try { $("tour-proximo").focus({ preventScroll: true }); } catch (_) { /* ignora */ }
    }, mudou ? 160 : 0);
  }
  function alvoDoPasso() {
    var p = PASSOS[tour.i];
    return p.alvo ? document.querySelector(p.alvo) : null;
  }
  function rolarAteAlvo() {
    var el = alvoDoPasso();
    if (!el) return;
    var r = el.getBoundingClientRect(), vh = window.innerHeight, dy = 0;
    if (window.innerWidth < 700) dy = r.top - 72;                 // celular: alvo no alto, balão embaixo
    else if (r.top < 24 || r.bottom > vh - 24) dy = r.top - 24;   // elemento alto: mostra o início
    if (!dy) return;
    var html = document.documentElement;
    html.style.scrollBehavior = "auto";
    window.scrollBy(0, dy);
    html.style.scrollBehavior = "";
  }
  function posicionarTour() {
    if (!tour) return;
    var spot = $("tour-spot"), card = $("tour-card"), fundo = $("tour-fundo");
    if (!spot || !card) return;
    var vw = window.innerWidth, vh = window.innerHeight, m = 12, gap = 14, pad = 8;
    var el = alvoDoPasso();
    var r = el ? el.getBoundingClientRect() : null;
    if (r && (r.width === 0 || r.height === 0)) r = null;
    card.style.width = Math.min(400, vw - 2 * m) + "px";
    var cw = card.offsetWidth, ch = card.offsetHeight;
    function entre(v, a, b) { return Math.max(a, Math.min(v, b)); }

    if (!r) { // sem destaque: balão centralizado sobre o fundo escurecido
      spot.style.display = "none";
      fundo.classList.add("escuro");
      card.style.left = entre((vw - cw) / 2, m, vw) + "px";
      card.style.top = entre((vh - ch) / 2, m, vh) + "px";
      return;
    }
    fundo.classList.remove("escuro");
    var top = Math.max(r.top - pad, m), bottom = Math.min(r.bottom + pad, vh - m);
    var left = Math.max(r.left - pad, m), right = Math.min(r.right + pad, vw - m);
    var x, y;
    if (vw < 700) {                                   // celular: balão fixo embaixo
      x = (vw - cw) / 2; y = vh - ch - m;
      bottom = Math.min(bottom, y - 8);
    } else if (bottom + gap + ch <= vh - m) {          // abaixo do destaque
      y = bottom + gap; x = entre(left, m, vw - cw - m);
    } else if (top - gap - ch >= m) {                  // acima
      y = top - gap - ch; x = entre(left, m, vw - cw - m);
    } else if (right + gap + cw <= vw - m) {           // à direita
      x = right + gap; y = entre(top, m, vh - ch - m);
    } else if (left - gap - cw >= m) {                 // à esquerda
      x = left - gap - cw; y = entre(top, m, vh - ch - m);
    } else { x = (vw - cw) / 2; y = vh - ch - m; }     // sem espaço: embaixo, sobre o destaque
    if (bottom <= top) { top = Math.max(m, bottom - 40); }
    spot.style.display = "block";
    spot.style.top = top + "px";
    spot.style.left = left + "px";
    spot.style.width = Math.max(0, right - left) + "px";
    spot.style.height = Math.max(0, bottom - top) + "px";
    card.style.left = Math.max(m, x) + "px";
    card.style.top = Math.max(m, y) + "px";
  }
  function cliqueTour(e) {
    var b = e.target.closest("[data-tour]");
    if (!b || !tour) return;
    var a = b.getAttribute("data-tour");
    if (a === "pular") fecharTour();
    else if (a === "anterior") { if (tour.i > 0) mostrarPasso(tour.i - 1); }
    else if (a === "proximo") { if (tour.i < PASSOS.length - 1) mostrarPasso(tour.i + 1); else fecharTour(); }
  }
  function teclaTour(e) {
    if (!tour) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecharTour(); return; }
    if (e.key !== "Tab") return;
    var card = $("tour-card");
    var f = Array.prototype.filter.call(card.querySelectorAll("button"), function (b) { return !b.hidden; });
    if (!f.length) return;
    var ini = f[0], fim = f[f.length - 1], at = document.activeElement;
    if (!card.contains(at)) { e.preventDefault(); ini.focus(); }
    else if (e.shiftKey && at === ini) { e.preventDefault(); fim.focus(); }
    else if (!e.shiftKey && at === fim) { e.preventDefault(); ini.focus(); }
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", function (e) {
    var go = e.target.closest("[data-go]");
    if (go) { location.hash = "#" + go.getAttribute("data-go"); return; }

    var el = e.target.closest("[data-acao]");
    if (el) {
      var acao = el.getAttribute("data-acao");
      var cod = el.getAttribute("data-codigo");
      if (acao === "detalhes") abrirDetalhes(cod);
      else if (acao === "status") {
        var prox = STATUS[(STATUS.indexOf(status(cod)) + 1) % STATUS.length];
        setStatus(cod, prox);
      } else if (acao === "status-modal") {
        setStatus(cod, el.getAttribute("data-status"));
        abrirDetalhes(cod);
      } else if (acao === "concluir") setStatus(cod, "concluida");
      else if (acao === "planejar-rapido") setPlano(cod, 1);
      else if (acao === "periodo") alternarPeriodo(parseInt(el.getAttribute("data-periodo"), 10));
      else if (acao === "remover") setPlano(cod, 0);
      else if (acao === "renomear-bloco") editarRotulo(el);
      else if (acao === "fechar") fecharModal();
      else if (acao === "exportar") exportar();
      else if (acao === "limpar") limpar();
      else if (acao === "tema") setTema(el.getAttribute("data-tema"));
      else if (acao === "abrir-menu") abrirMenu();
      else if (acao === "fechar-menu") fecharMenu();
      else if (acao === "tour") iniciarTour();
      return;
    }
    if (e.target === $("modal")) fecharModal(); // clique no fundo
  });

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var acao = t.getAttribute("data-acao");
    if (acao === "planejar") {
      setPlano(t.getAttribute("data-codigo"), parseInt(t.value, 10) || 0);
    } else if (acao === "horas") {
      setHoras(t.getAttribute("data-codigo"), t.value);
    } else if (acao === "limite") {
      var v = Number(t.value);
      if (v >= estado.minimo && v <= 80) { estado.limite = Math.round(v); salvar(); }
      renderTudo(); // valor inválido volta ao anterior
    } else if (acao === "minimo") {
      var mn = Number(t.value);
      if (mn >= 1 && mn <= estado.limite) { estado.minimo = Math.round(mn); salvar(); }
      renderTudo();
    } else if (acao === "semestre") {
      if (/^20\d\d\.[12]$/.test(t.value)) { estado.semestre = t.value; salvar(); }
      renderTudo();
    } else if (acao === "nome") {
      estado.nome = String(t.value).trim().slice(0, 40);
      salvar();
    } else if (t.id === "arquivo-importar") {
      importar(t.files[0]);
      t.value = "";
    }
  });

  window.addEventListener("hashchange", function () {
    renderTudo();
    var html = document.documentElement; // volta ao topo sem animação (o tour depende da posição final)
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = "";
  });

  /* ---------- início ---------- */
  Object.keys(MASCOTES).forEach(function (k) { var i = new Image(); i.src = MASCOTES[k].src; });
  completosAnt = periodosCompletos(); // não comemora períodos já concluídos ao abrir o site
  $("curso-ic").innerHTML = ic("livro");
  $("curso-nome").textContent = C.curso;
  $("curso-sub").textContent = C.instituicao || "";
  $("btn-menu").innerHTML = ic("menu");
  $("btn-fechar-menu").innerHTML = ic("x");
  $("btn-exportar-lateral").innerHTML = ic("download") + " Exportar";
  $("btn-tema-claro").innerHTML = ic("sun");
  $("btn-tema-escuro").innerHTML = ic("moon");
  renderTudo();
  if (!tourVisto()) setTimeout(iniciarTour, 700); // primeira visita: oferece o tour (dá para pular)
})();
