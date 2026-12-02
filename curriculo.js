/*
 * CURRÍCULO: Farmácia UFRJ (Integral e Noturno), matriz 2026
 * Fonte: Projeto Pedagógico do Curso (PPC) de Farmácia, FF/UFRJ, versão de 26/02/2026
 * (Quadro 3 "Componentes da Integralização Curricular", Quadro 4 de equivalências
 * e Requisitos Curriculares Suplementares).
 *
 * Os códigos são os do SIGA. Exceção: "EXT-FF" (extensão) é um identificador interno do
 * site, pois nem o PPC nem a lista do SIGA trazem código para esse componente.
 *
 * Campos de cada componente:
 *   codigo, nome
 *   periodo        número do período sugerido (1 a 10) ou null
 *   coluna         título da coluna na grade quando não há período (texto)
 *   creditos, carga_horaria (horas)
 *   categoria      id de uma das categorias abaixo
 *   grupo          (opcional) grupo de escolha restrita: só UMA opção do grupo é exigida
 *   acumulativo    (opcional) true = horas cumpridas aos poucos (extensão, complementares)
 *   prerequisitos  códigos que precisam estar concluídos antes
 *   corequisitos   códigos cursados junto (ou já concluídos)
 *   eixo, obs      (opcionais) informações extras mostradas nos detalhes
 */
(function () {
  function d(codigo, nome, onde, creditos, ch, categoria, pre, co, extra) {
    var o = {
      codigo: codigo,
      nome: nome,
      periodo: typeof onde === "number" ? onde : null,
      coluna: typeof onde === "string" ? onde : null,
      creditos: creditos,
      carga_horaria: ch,
      categoria: categoria,
      prerequisitos: pre || [],
      corequisitos: co || []
    };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }

  // Códigos do SIGA usados em várias referências
  var QGER = "IQG114";     // Química Geral I
  var FQ1 = "IQF120";      // Físico-Química I F
  var MESP = "IQO220";     // Métodos Espectrométricos
  var FTER = "FFW501";     // Farmacoterapia no Cuidado Farmacêutico
  var CIF7 = "FFW502";     // Cuidado Integrado em Farmácia VII

  // Auxiliares para optativas e complementares
  var CUI = "Cuidado em Saúde", TEC = "Tecnologia e Inovação", GES = "Gestão em Saúde", EDU = "Cuidado e Educação em Saúde";
  var ACOBS = "Atividade complementar: 1 crédito / 45 h. O curso exige 2 créditos / 60 h no total.";
  function ex(eixo, obs) { var r = { eixo: eixo }; if (obs) r.obs = obs; return r; }
  function ac(obs) { return { obs: ACOBS + (obs ? " " + obs : "") }; }

  var OB = "obrigatoria", EST = "estagio", OPT = "optativa";
  var COL_EST1 = "Estágio I · 5º período (escolha 1)";
  var COL_EST2 = "Estágio II · 7º período (escolha 1)";
  var COL_EST3 = "Estágio III · 9º período (escolha 1)";
  var COL_EXT = "Extensão (415 h)";
  var COL_AC = "Atividades complementares (60 h)";
  var E_CUI = "Optativas · Cuidado em Saúde";
  var E_TEC = "Optativas · Tecnologia e Inovação";
  var E_GES = "Optativas · Gestão em Saúde";
  var E_EDU = "Optativas · Cuidado e Educação em Saúde";

  window.CURRICULO = {
    id: "farmacia-ufrj-2026",
    curso: "Farmácia (Integral e Noturno) · matriz 2026",
    instituicao: "UFRJ · PPC de 26/02/2026",
    aviso: "Dados transcritos do PPC 2026 e dos códigos do SIGA. Confira sempre com a coordenação do curso.",
    limiteCreditosPeriodo: 32,   // máximo de créditos por período (regra UFRJ)
    minCreditosPeriodo: 6,       // mínimo de créditos por período planejado (regra UFRJ)

    categorias: [
      { id: "obrigatoria", nome: "Disciplinas obrigatórias" },
      { id: "tcc", nome: "Trabalho de Conclusão de Curso" },
      { id: "estagio", nome: "Estágios curriculares" },
      { id: "optativa", nome: "Optativas de escolha condicionada", exigencia: { creditos: 12, horas: 180 } },
      { id: "complementar", nome: "Atividades complementares", exigencia: { creditos: 2, horas: 60 } },
      { id: "extensao", nome: "Extensão" }
    ],

    // Grupos de escolha restrita: só uma opção de cada grupo é exigida.
    grupos: {
      EST1: { nome: "Estágio Supervisionado em Atividades Farmacêuticas I", creditos: 7, horas: 320 },
      EST2: { nome: "Estágio Supervisionado em Atividades Farmacêuticas II", creditos: 6, horas: 250 },
      EST3: { nome: "Estágio Supervisionado em Atividades Farmacêuticas III", creditos: 2, horas: 90 }
    },

    disciplinas: [
      // ===== 1º período =====
      d("BMW103", "Bases Morfológicas Aplicadas à Farmácia", 1, 6, 105, OB),
      d("BQM101", "Bioquímica I FF", 1, 3, 45, OB),
      d("MAC108", "Cálculo para Farmácia", 1, 3, 45, OB),
      d("FFW111", "Farmacêutico e Sociedade", 1, 2, 30, OB),
      d(QGER, "Química Geral I", 1, 4, 60, OB),

      // ===== 2º período =====
      d("BQM103", "Bioquímica II", 2, 3, 45, OB, ["BQM101"]),
      d(FQ1, "Físico-Química I F", 2, 2, 30, OB, ["MAC108", QGER]),
      d("CFF122", "Fisiologia Humana", 2, 6, 90, OB, ["BMW103", "BQM101"]),
      d("FFW121", "Políticas e Planejamento em Saúde Pública", 2, 2, 30, OB, ["FFW111"]),
      d("IQG122", "Química Inorgânica Estrutural FF", 2, 2, 30, OB, [QGER]),
      d("IQO120", "Química Orgânica I", 2, 4, 60, OB, [QGER]),

      // ===== 3º período =====
      d("BMF310", "Farmacocinética e Farmacodinâmica Fundamental", 3, 4, 60, OB, ["CFF122"]),
      d("IQF232", "Físico-Química II", 3, 2, 30, OB, [FQ1]),
      d(MESP, "Métodos Espectrométricos", 3, 3, 60, OB, ["IQO120"]),
      d("FFW231", "Farmácia Clínica", 3, 2, 30, OB, ["FFW111", "CFF122"]),
      d("FFW232", "Diagnóstico Laboratorial no Cuidado Farmacêutico", 3, 2, 30, OB, ["BQM103", "CFF122"]),
      d("IQA123", "Química Analítica Farmacêutica I", 3, 2, 30, OB, [QGER]),
      d("IQO230", "Química Orgânica II", 3, 4, 60, OB, ["IQO120"]),
      d("FFMU10", "Estágio Supervisionado em Farmácia Comunitária", 3, 3, 120, EST, ["FFW121"]),

      // ===== 4º período =====
      d("FFW241", "Produção e Controle de Qualidade de Produtos Farmacêuticos I (PCQ I)", 4, 3, 60, OB, ["IQA123", MESP]),
      d("FFW243", "Métodos Computacionais Aplicados a Ciências Farmacêuticas (MACF)", 4, 1, 30, OB, ["BMF310", "IQO230"], ["FFW242"]),
      d("FFW242", "Química Farmacêutica e Medicinal I", 4, 2, 30, OB, ["BMF310", "IQO230"]),
      d("IQA240", "Química Analítica Farmacêutica Experimental", 4, 1, 30, OB, ["IQA123"], ["IQA233"]),
      d("IQA233", "Química Analítica Farmacêutica II", 4, 2, 30, OB, ["IQA123"]),
      d("IQG241", "Química de Coordenações", 4, 2, 30, OB, ["IQG122"]),
      d("IQO242", "Química Orgânica Experimental FF", 4, 2, 60, OB, ["IQO230", MESP]),

      // ===== 5º período =====
      d("FFW353", "Gestão e Planejamento da Assistência Farmacêutica", 5, 4, 60, OB, ["FFW121"]),
      d("FFW351", "Toxicologia Geral", 5, 2, 30, OB, ["FFW242"]),
      d("FFW352", "Química Farmacêutica II & Toxicológica (QFIIT)", 5, 2, 30, OB, ["FFW242", "FFW243"], ["FFW351"]),
      d("IMW360", "Microbiologia e Imunologia Fundamental", 5, 5, 90, OB, ["CFF122", "BQM103"]),
      d("FFW354", "Produção e Controle de Qualidade de Produtos Farmacêuticos II (PCQ II)", 5, 4, 60, OB, ["FFW241"]),
      d("FFW355", "Hematologia F", 5, 2, 30, OB, ["FFW232", "BMF310"]),

      // ===== 6º período =====
      d("FFW361", "Cuidado Integrado em Farmácia I (CIF I)", 6, 5, 90, OB, ["IMW360", "FFW242", "FFW231", "FFW232"], null, { obs: "Agentes infecciosos." }),
      d("FFW363", "Farmacobotânica", 6, 1, 30, OB, ["BMW103"]),
      d("FFW362", "Cuidado Integrado em Farmácia II (CIF II)", 6, 4, 60, OB, ["IMW360", "FFW231", "FFW232", "FFW242"], null, { obs: "Imunologia e doenças sistêmicas." }),
      d("FFW364", "Gestão Farmacêutica", 6, 2, 30, OB, ["FFW121"]),
      d("FFW365", "Produção e Controle de Qualidade de Produtos Farmacêuticos III (PCQ III)", 6, 3, 45, OB, ["FFW241"]),

      // ===== 7º período =====
      d("FFW471", "Cuidado Integrado em Farmácia III (CIF III)", 7, 6, 90, OB, ["FFW242", "FFW231", "FFW232"], null, { obs: "Farmacoterapia cardiovascular e renal." }),
      d("FFW472", "Cuidado Integrado em Farmácia IV (CIF IV)", 7, 4, 60, OB, ["FFW242", "FFW231", "FFW232"], null, { obs: "Endócrino e metabólico." }),
      d("FFW473", "Farmacognosia", 7, 4, 90, OB, ["IQO242", "FFW363"]),
      d("FFW474", "Produção e Controle de Qualidade de Produtos Farmacêuticos IV (PCQ IV)", 7, 2, 60, OB, ["FFW354", "FFW365"]),

      // ===== 8º período =====
      d("FFW481", "Cuidado Integrado em Farmácia V (CIF V)", 8, 4, 75, OB, ["FFW242", "FFW231", "FFW232"], null, { obs: "Neurologia." }),
      d("FFW482", "Farmacoepidemiologia e Bioestatística Aplicada", 8, 3, 45, OB, ["FFW121"]),
      d("FFW483", "Produção e Controle de Qualidade de Produtos Farmacêuticos V (PCQ V)", 8, 2, 30, OB, ["FFW354", "FFW365"], null, { obs: "Cosméticos (teoria)." }),
      d("FFW484", "Genética e Biologia Molecular Aplicadas à Farmácia", 8, 2, 30, OB, ["BMW103", "BQM103"]),
      d("FFW485", "Produção e Controle de Qualidade de Produtos Farmacêuticos VIII (PCQ VIII)", 8, 2, 30, OB, ["IMW360"], null, { obs: "Biotecnologia farmacêutica." }),
      d("FFW486", "Metodologia Científica", 8, 2, 30, OB),
      d("FFWU11", "Estágio Supervisionado em Farmácia Magistral", 8, 1, 60, EST, ["FFW474"]),

      // ===== 9º período =====
      d("FFW591", "Cuidado Integrado em Farmácia VI (CIF VI)", 9, 6, 90, OB, ["FFW242", "FFW231", "FFW232"], null, { obs: "Parasitologia e micologia." }),
      d("FFW592", "Processamento e Controle de Qualidade de Alimentos", 9, 3, 60, OB, ["IQA233", "BQM103"]),
      d("FFW593", "Produção e Controle de Qualidade de Produtos Farmacêuticos VI (PCQ VI)", 9, 1, 30, OB, ["FFW483"], null, { obs: "Cosméticos (prática)." }),
      d("IEE326", "Economia e Administração de Empresas Farmacêuticas", 9, 3, 45, OB),
      d("FFWK03", "Trabalho de Conclusão de Curso (TCC)", 9, 1, 45, "tcc", ["FFW486"]),

      // ===== 10º período =====
      d(FTER, "Farmacoterapia no Cuidado Farmacêutico", 10, 3, 60, OB, ["FFW361", "FFW362", "FFW471", "FFW472", "FFW481", "FFW591"]),
      d(CIF7, "Cuidado Integrado em Farmácia VII (CIF VII)", 10, 4, 60, OB, ["FFW242", "FFW231", "FFW232"], null, { obs: "Oncologia." }),
      d("FFW503", "Produção e Controle de Qualidade de Produtos Farmacêuticos VII (PCQ VII)", 10, 2, 30, OB, ["FFW473", "FFW483"], null, { obs: "IFAVs e fitoterápicos." }),

      // ===== Estágio I (escolha restrita: 7 cr / 320 h) =====
      d("FFMU15", "Est. Sup. Produção e Controle de Medicamentos e Insumos I", COL_EST1, 7, 320, EST, ["FFW241"], null, { grupo: "EST1" }),
      d("FFMU16", "Est. Sup. Farmácia Comunitária I", COL_EST1, 7, 320, EST, ["FFW121"], null, { grupo: "EST1" }),
      d("FFMU17", "Est. Sup. Farmácia Magistral Alopática I", COL_EST1, 7, 320, EST, ["FFW241"], null, { grupo: "EST1" }),
      d("FFMU18", "Est. Sup. Assistência Farmacêutica I", COL_EST1, 7, 320, EST, ["FFW231", "BMF310"], null, { grupo: "EST1" }),

      // ===== Estágio II (escolha restrita: 6 cr / 250 h) =====
      d("FFCU04", "Est. Sup. Análises Clínicas e Toxicológicas II", COL_EST2, 6, 250, EST, ["FFW232"], null, { grupo: "EST2" }),
      d("FFPU04", "Est. Sup. Análises de Alimentos II", COL_EST2, 6, 250, EST, ["BQM103", MESP], null, { grupo: "EST2" }),

      // ===== Estágio III (escolha restrita: 2 cr / 90 h) =====
      d("FFCU05", "Est. Sup. Análises Clínicas e Toxicológicas III", COL_EST3, 2, 90, EST, ["FFW232"], null, { grupo: "EST3" }),
      d("FFCU06", "Est. Sup. Farmácia de Manipulação Homeopática III", COL_EST3, 3, 120, EST, ["FFW483"], null, { grupo: "EST3", obs: "Vale 120 h; o curso exige 90 h neste grupo." }),
      d("FFMU19", "Est. Sup. Produção e Controle de Medicamentos e Insumos III", COL_EST3, 2, 90, EST, ["FFW241"], null, { grupo: "EST3" }),
      d("FFMU20", "Est. Sup. Farmácia Comunitária III", COL_EST3, 2, 90, EST, ["FFW121"], null, { grupo: "EST3" }),
      d("FFMU21", "Est. Sup. Farmácia Magistral Alopática III", COL_EST3, 2, 90, EST, ["FFW474"], null, { grupo: "EST3" }),
      d("FFPU05", "Est. Sup. em Alimentos III", COL_EST3, 2, 90, EST, ["BQM103", MESP], null, { grupo: "EST3" }),
      d("FFMU22", "Est. Sup. Assistência Farmacêutica III", COL_EST3, 2, 90, EST, ["FFW231", "BMF310"], null, { grupo: "EST3" }),
      d("FFPU06", "Est. Sup. em Fitoterapia III", COL_EST3, 3, 120, EST, ["FFW473", "FFW474"], null, { grupo: "EST3", obs: "Vale 120 h; o curso exige 90 h neste grupo." }),

      // ===== Extensão (horas acumulativas) =====
      // EXT-FF é um identificador interno do site: nem o PPC nem a lista do SIGA trazem código para a extensão.
      d("EXT-FF", "Atividade Curricular de Extensão FF", COL_EXT, 0, 415, "extensao", [], null, {
        acumulativo: true,
        obs: "415 h disponíveis durante todo o curso. Informe as horas já cumpridas."
      }),

      // ===== Atividades complementares (exigência do curso: 2 créditos / 60 h) =====
      d("FFCU07", "Estágio Supervisionado em Análises Clínicas (Ac)", COL_AC, 1, 45, "complementar", ["FFW232"], null, ac()),
      d("FFMU23", "Estágio Supervisionado em Farmácia Comunitária (Ac)", COL_AC, 1, 45, "complementar", ["FFW121"], null, ac("Equivalência do pré-requisito FFW121: FFM311.")),
      d("FFMU24", "Estágio Supervisionado em Farmácia de Manipulação Alopática (Ac)", COL_AC, 1, 45, "complementar", ["FFW474"], null, ac()),
      d("FFMU25", "Estágio Supervisionado em Assistência Farmacêutica (Ac)", COL_AC, 1, 45, "complementar", ["BMF310", "FFW231"], null, ac("Equivalência do pré-requisito FFW231: FFM300.")),
      d("FFMU26", "Estágio Supervisionado em Produção e Controle de Medicamentos Industriais (Ac)", COL_AC, 1, 45, "complementar", ["FFW241"], null, ac("Equivalência do pré-requisito FFW241: FFM302 + FFM408.")),
      d("FFPU07", "Estágio Supervisionado em Fitoterapia (Ac)", COL_AC, 1, 45, "complementar", ["FFW473", "FFW474"], null, ac()),
      d("FFPU08", "Estágio Supervisionado em Alimentos (Ac)", COL_AC, 1, 45, "complementar", [MESP], null, ac()),
      d("FFPX03", "Programa Especial de Treinamento - PET (Ac)", COL_AC, 1, 45, "complementar", [], null, ac()),
      d("FFWX06", "Internato Extensionista (Ac)", COL_AC, 1, 45, "complementar", [], null, ac()),
      d("FFWX07", "Participação em Evento Científico (Ac)", COL_AC, 1, 45, "complementar", [], null, ac()),
      d("FFWX08", "Pesquisa e Desenvolvimento - Iniciação Científica (Ac)", COL_AC, 1, 45, "complementar", [], null, ac()),
      d("FFWY03", "Monitoria (Ac)", COL_AC, 1, 45, "complementar", [], null, ac()),

      // ===== Optativas de escolha condicionada: Cuidado em Saúde =====
      d("BMF001", "Farmacologia Clínica", E_CUI, 2, 30, OPT, ["FFW471"], null, ex(CUI)),
      d("FFC003", "Toxicologia Aplicada às Análises Clínicas", E_CUI, 3, 60, OPT, ["IMW360"], null, ex(CUI, "Equivalências aceitas no pré-requisito: IMW357, ou MCF243 + MCF352.")),
      d("FFC004", "Parasitologia Clínica Avançada", E_CUI, 3, 60, OPT, ["FFW472"], null, ex(CUI)),
      d("FFC005", "Hematologia Clínica", E_CUI, 3, 60, OPT, ["FFW355"], null, ex(CUI)),
      d("FFC007", "Microbiologia Clínica Aplicada", E_CUI, 3, 60, OPT, ["FFW361"], null, ex(CUI)),
      d("FFC008", "Citopatologia Clínica Aplicada", E_CUI, 3, 60, OPT, ["FFW232"], null, ex(CUI)),
      d("FFC009", "Micologia Médica", E_CUI, 3, 60, OPT, ["FFW591"], null, ex(CUI)),
      d("FFC011", "Metapsicologia na Atenção à Saúde", E_CUI, 2, 30, OPT, [], null, ex(CUI)),
      d("FFC501", "Bioquímica Clínica Experimental", E_CUI, 3, 60, OPT, ["FFW232"], null, ex(CUI)),
      d("FFI005", "Bases Moleculares das Doenças Metabólicas", E_CUI, 2, 30, OPT, [], null, ex(CUI)),
      d("FFI019", "Metabolismo de Lipídeos e Obesidade", E_CUI, 2, 30, OPT, ["BQM103"], null, ex(CUI, "Equivalência do pré-requisito BQM103: BQM102.")),
      d("FFM009", "Bases da Terapêutica Racional", E_CUI, 2, 30, OPT, ["FFW471"], ["FFW482"], ex(CUI)),
      d("FFM010", "Análise Proteômica Aplicada ao Diagnóstico e Terapêutica", E_CUI, 2, 30, OPT, ["BMW103", "BQM103"], null, ex(CUI)),
      d("FFM012", "Farmacometria no Laboratório Clínico", E_CUI, 2, 30, OPT, ["BMF310"], null, ex(CUI)),
      d("FFM024", "Farmácia Estética", E_CUI, 2, 30, OPT, ["FFW483"], null, ex(CUI)),
      d("FFP001", "Técnicas de Socorrismo", E_CUI, 2, 30, OPT, [], null, ex(CUI)),
      d("FFP002", "Técnicas de Aplicações de Injetáveis", E_CUI, 2, 30, OPT, [], null, ex(CUI)),
      d("FFP015", "Bases de Fitoterapia", E_CUI, 4, 60, OPT, ["FFW473"], null, ex(CUI)),
      d("FFW003", "Diabetes", E_CUI, 3, 45, OPT, ["BQM103", "CFF122"], null, ex(CUI)),

      // ===== Optativas: Tecnologia e Inovação =====
      d("FFC015", "Análises Forenses", E_TEC, 2, 30, OPT, [], null, ex(TEC)),
      d("FFI013", "Biocatálise em Processos Industriais", E_TEC, 2, 30, OPT, ["BQM103", "IQO230"], null, ex(TEC)),
      d("FFM006", "Técnicas de Modelagem Molecular Aplicadas às Ciências Farmacêuticas", E_TEC, 2, 30, OPT, [QGER], ["IQO120"], ex(TEC, "Equivalências: IQG114 = MCQ131; IQO120 = MCQ132 ou IQO127.")),
      d("FFM018", "Técnicas de Purificação na Indústria Farmacêutica", E_TEC, 2, 35, OPT, ["BQM103", QGER], null, ex(TEC)),
      d("FFM022", "Química Industrial Farmacêutica", E_TEC, 3, 45, OPT, ["IQO230"], null, ex(TEC)),
      d("FFM026", "Tópicos Especiais em Cromatografia na Indústria Farmacêutica", E_TEC, 1, 30, OPT, ["FFW241"], null, ex(TEC)),
      d("FFM027", "Cosmetologia: Produção, Desenvolvimento, Informação e Sustentabilidade", E_TEC, 2, 45, OPT, ["FFW483", "FFW593"], null, ex(TEC)),
      d("FFM413", "Farmacotécnica Homeopática", E_TEC, 3, 60, OPT, ["FFW354"], null, ex(TEC)),
      d("FFM415", "Tecnologia Farmacêutica", E_TEC, 3, 60, OPT, ["FFW354"], null, ex(TEC)),
      d("FFP004", "Controle Microscópico de Drogas e Alimentos de Origem Vegetal", E_TEC, 2, 45, OPT, ["FFW363"], null, ex(TEC)),
      d("FFP007", "Botânica Aplicada", E_TEC, 2, 30, OPT, ["FFW363"], null, ex(TEC)),
      d("FFP008", "Botânica Forense", E_TEC, 2, 30, OPT, ["FFW363"], null, ex(TEC)),
      d("FFP016", "Tópicos Especiais em Produtos Naturais", E_TEC, 2, 30, OPT, ["FFW473"], null, ex(TEC)),
      d("FFP304", "Introdução à Química de Produtos Naturais", E_TEC, 2, 30, OPT, ["IQO230"], null, ex(TEC, "Equivalência do pré-requisito IQO230: MCQ253.")),
      d("FFW006", "Tecnologia de Produção de Hemocomponentes e Hemoderivados", E_TEC, 2, 30, OPT, ["FFW355"], null, ex(TEC)),
      d("PNN015", "Cromatografia", E_TEC, 3, 60, OPT, ["IQO230"], null, ex(TEC)),

      // ===== Optativas: Gestão em Saúde =====
      d("FFI010", "Inovação em Ciências Farmacêuticas", E_GES, 3, 45, OPT, [], null, ex(GES)),
      d("FFI021", "Empreendedorismo em Ciências Farmacêuticas", E_GES, 3, 60, OPT, [], null, ex(GES)),
      d("FFM025", "Patentes na Indústria Farmacêutica e Farmoquímica", E_GES, 2, 30, OPT, [], null, ex(GES)),
      d("FFW001", "Tópicos Especiais em Farmácia I", E_GES, 2, 30, OPT, [], null, ex(GES)),
      d("FFW002", "Tópicos Especiais em Farmácia II", E_GES, 4, 60, OPT, [], null, ex(GES)),
      d("FFW005", "História da Descoberta de Fármacos", E_GES, 1, 15, OPT, [], null, ex(GES)),
      d("FFW007", "Gestão de Projetos e Comportamento Organizacional", E_GES, 2, 30, OPT, ["FFW364"], null, ex(GES)),
      d("FFW008", "Gestão Farmacêutica Aplicada", E_GES, 1, 30, OPT, ["FFW364"], null, ex(GES)),
      d("FFW009", "Gestão de Projetos e Comportamento Organizacional (II)", E_GES, 2, 30, OPT, ["FFW121"], null, ex(GES)),

      // ===== Optativas: Cuidado e Educação em Saúde (atendem legislações específicas) =====
      d("LEB599", "Estudo da Língua Brasileira de Sinais I", E_EDU, 4, 60, OPT, [], null, ex(EDU)),
      d("NEP148", "Direitos Humanos, Pensamento Negro e Racismo", E_EDU, 4, 60, OPT, [], null, ex(EDU)),
      d("NEP149", "Direitos Humanos e Meio Ambiente", E_EDU, 4, 60, OPT, [], null, ex(EDU))
    ]
  };
})();
