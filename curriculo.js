/*
 * CURRÍCULO: Farmácia UFRJ (Integral e Noturno), matriz 2026
 * Fonte: Projeto Pedagógico do Curso (PPC) de Farmácia, FF/UFRJ, versão de 26/02/2026
 * (Quadro 3 "Componentes da Integralização Curricular", Quadro 4 de equivalências
 * e Requisitos Curriculares Suplementares).
 *
 * ATENÇÃO: códigos que começam com "PPC-" NÃO aparecem no PPC. São identificadores
 * provisórios deste site. Troque pelos códigos reais do SIGA (basta editar o campo
 * "codigo" aqui e, se usar o código em prerequisitos/corequisitos, nos demais lugares).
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

  // Códigos provisórios (não constam no PPC)
  var QGER = "PPC-QGER";   // Química Geral
  var FQ1 = "PPC-FQ1";     // Físico-Química I
  var MESP = "PPC-MESP";   // Métodos Espectrométricos
  var FTER = "PPC-FTER";   // Farmacoterapia no Cuidado Farmacêutico
  var CIF7 = "PPC-CIF7";   // Cuidado Integrado em Farmácia VII

  var OB = "obrigatoria", EST = "estagio", OPT = "optativa";
  var COL_EST1 = "Estágio I · 5º período (escolha 1)";
  var COL_EST2 = "Estágio II · 7º período (escolha 1)";
  var COL_EST3 = "Estágio III · 9º período (escolha 1)";
  var COL_EXT = "Extensão e atividades complementares";
  var E_CUI = "Optativas · Cuidado em Saúde";
  var E_TEC = "Optativas · Tecnologia e Inovação";
  var E_GES = "Optativas · Gestão em Saúde";
  var E_EDU = "Optativas · Cuidado e Educação em Saúde";

  window.CURRICULO = {
    id: "farmacia-ufrj-2026",
    curso: "Farmácia (Integral e Noturno) · matriz 2026",
    instituicao: "UFRJ · PPC de 26/02/2026",
    aviso: "Códigos começando com PPC- não constam no PPC: substitua pelos códigos do SIGA. Confira sempre com a coordenação do curso.",
    limiteCreditosPeriodo: 26,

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
      d("IQG11A", "Química Geral", 1, 4, 60, OB),

      // ===== 2º período =====
      d("BQM103", "Bioquímica II", 2, 3, 45, OB, ["BQM101"]),
      d("IQF120", "Físico-Química I", 2, 2, 30, OB, ["MAC108", QGER]),
      d("CFF122", "Fisiologia Humana", 2, 6, 90, OB, ["BMW103", "BQM101"]),
      d("FFW121", "Políticas e Planejamento em Saúde Pública", 2, 2, 30, OB, ["FFW111"]),
      d("IQG122", "Química Inorgânica Estrutural FF", 2, 2, 30, OB, [QGER]),
      d("IQO120", "Química Orgânica I", 2, 4, 60, OB, [QGER]),

      // ===== 3º período =====
      d("BMF310", "Farmacocinética e Farmacodinâmica Fundamental", 3, 4, 60, OB, ["CFF122"]),
      d("IQF232", "Físico-Química II", 3, 2, 30, OB, [FQ1]),
      d("IQO220", "Métodos Espectrométricos", 3, 3, 60, OB, ["IQO120"]),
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

      // ===== Extensão e atividades complementares (horas acumulativas) =====
      d("PPC-EXT", "Atividade Curricular de Extensão FF", COL_EXT, 0, 415, "extensao", [], null, {
        acumulativo: true,
        obs: "415 h disponíveis durante todo o curso. Informe as horas já cumpridas."
      }),
      d("PPC-AC", "Atividades Complementares", COL_EXT, 2, 60, "complementar", [], null, {
        acumulativo: true,
        obs: "60 h. Exemplos aceitos (máx. por atividade conforme o PPC): monitoria, iniciação científica, PET, participação em eventos científicos, internato extensionista e estágios não obrigatórios. Informe as horas já cumpridas."
      }),

      // ===== Optativas de escolha condicionada: Cuidado em Saúde =====
      d("PPC-OPT01", "Análise Proteômica Aplicada ao Diagnóstico e Terapêutica", E_CUI, 2, 30, OPT, ["BMW103", "BQM103"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC501", "Bioquímica Clínica Experimental", E_CUI, 2, 60, OPT, ["FFW232"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC008", "Citopatologia Clínica Aplicada", E_CUI, 3, 60, OPT, ["FFW232"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC005", "Hematologia Clínica", E_CUI, 3, 60, OPT, ["FFW355"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC009", "Micologia Médica", E_CUI, 3, 60, OPT, ["FFW591"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC007", "Microbiologia Clínica Aplicada", E_CUI, 3, 60, OPT, ["FFW361"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC004", "Parasitologia Clínica Avançada", E_CUI, 3, 60, OPT, ["FFW591"], null, { eixo: "Cuidado em Saúde" }),
      d("FFC003", "Toxicologia Aplicada a Análises Clínicas", E_CUI, 3, 60, OPT, ["IMW360"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT02", "Bases da Terapêutica Racional", E_CUI, 2, 30, OPT, ["FFW471"], ["FFW482"], { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT03", "Bases Moleculares das Doenças Metabólicas", E_CUI, 2, 30, OPT, [], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT04", "Diabetes", E_CUI, 3, 45, OPT, ["CFF122", "BQM103"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT05", "Farmácia Estética", E_CUI, 2, 30, OPT, ["FFW483"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT06", "Farmacologia Clínica", E_CUI, 2, 30, OPT, ["FFW471"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT07", "Farmacometria em Laboratório Clínico", E_CUI, 2, 30, OPT, ["BMF310"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT08", "Metabolismo de Lipídeos e Obesidade", E_CUI, 2, 30, OPT, ["BQM103"], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT09", "Técnicas de Aplicação de Injetáveis", E_CUI, 2, 45, OPT, [], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT10", "Técnicas de Socorrismo", E_CUI, 2, 45, OPT, [], null, { eixo: "Cuidado em Saúde" }),
      d("PPC-OPT11", "Bases da Fitoterapia", E_CUI, 4, 60, OPT, ["FFW473"], null, { eixo: "Cuidado em Saúde" }),

      // ===== Optativas: Tecnologia e Inovação =====
      d("PPC-OPT12", "Botânica Aplicada", E_TEC, 2, 30, OPT, ["FFW363"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFM413", "Farmacotécnica Homeopática", E_TEC, 3, 60, OPT, ["FFW354"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFP304", "Introdução à Química de Produtos Naturais", E_TEC, 2, 30, OPT, ["IQO230"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFP004", "Controle Microbiológico de Drogas e Alimentos de Origem Vegetal", E_TEC, 2, 45, OPT, ["FFW363"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT13", "Tópicos Especiais em Produtos Naturais", E_TEC, 2, 30, OPT, ["FFW473"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT14", "Biocatálise em Processos Industriais", E_TEC, 2, 30, OPT, ["BQM103", "IQO230"], null, { eixo: "Tecnologia e Inovação", obs: "Requisitos transcritos de um quadro com formatação confusa; confira no PPC/SIGA." }),
      d("PPC-OPT15", "Cosmetologia: Produtos Decorativos, Infantis e Sustentáveis", E_TEC, 2, 45, OPT, ["FFW593"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFM022", "Química Industrial Farmacêutica", E_TEC, 3, 45, OPT, ["IQO230"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT16", "Técnicas de Purificação na Indústria Farmacêutica", E_TEC, 2, 35, OPT, ["BQM103", QGER], null, { eixo: "Tecnologia e Inovação", obs: "Requisitos transcritos de um quadro com formatação confusa; confira no PPC/SIGA." }),
      d("FFM415", "Tecnologia Farmacêutica", E_TEC, 4, 90, OPT, ["FFW354"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT17", "Tópicos Especiais em Cromatografia na Indústria Farmacêutica", E_TEC, 1, 30, OPT, ["FFW241"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFW006", "Tecnologia de Produção de Hemocomponentes e Hemoderivados", E_TEC, 2, 30, OPT, ["FFW355"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT18", "Cromatografia", E_TEC, 3, 60, OPT, ["IQO230"], null, { eixo: "Tecnologia e Inovação" }),
      d("FFC015", "Análises Forenses", E_TEC, 2, 30, OPT, [], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT19", "Botânica Forense", E_TEC, 2, 30, OPT, ["FFW353"], null, { eixo: "Tecnologia e Inovação", obs: "Requisito transcrito de um quadro com formatação confusa; confira no PPC/SIGA." }),
      d("PPC-OPT20", "Técnicas de Modelagem de Proteínas Aplicadas a Ciências Farmacêuticas", E_TEC, 2, 30, OPT, [QGER], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT21", "Problemas de Química Orgânica: Apoio Pedagógico", E_TEC, 2, 45, OPT, [QGER, "IQO120", "IQO230"], null, { eixo: "Tecnologia e Inovação" }),
      d("PPC-OPT22", "Química Forense", E_TEC, 2, 30, OPT, [], null, { eixo: "Tecnologia e Inovação" }),

      // ===== Optativas: Gestão em Saúde =====
      d("PPC-OPT23", "Empreendedorismo em Ciências Farmacêuticas", E_GES, 3, 60, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT24", "Gestão de Projetos e Comportamento Organizacional", E_GES, 2, 30, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT25", "Gestão Farmacêutica Aplicada", E_GES, 1, 30, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT26", "Inovação em Ciências Farmacêuticas", E_GES, 3, 45, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT27", "Patentes Farmacêuticas e Farmoquímicas", E_GES, 2, 30, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("FFW005", "História da Descoberta de Fármacos", E_GES, 1, 15, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT28", "Tópicos Especiais em Farmácia I", E_GES, 2, 30, OPT, [], null, { eixo: "Gestão em Saúde" }),
      d("PPC-OPT29", "Tópicos Especiais em Farmácia II", E_GES, 4, 60, OPT, [], null, { eixo: "Gestão em Saúde" }),

      // ===== Optativas: Cuidado e Educação em Saúde (atendem legislações específicas) =====
      d("LEB599", "Estudos da Língua Brasileira de Sinais I", E_EDU, 4, 60, OPT, [], null, { eixo: "Cuidado e Educação em Saúde" }),
      d("PPC-OPT30", "Direitos Humanos, Pensamento Negro e Racismo", E_EDU, 4, 60, OPT, [], null, { eixo: "Cuidado e Educação em Saúde" }),
      d("PPC-OPT31", "Direitos Humanos e Meio Ambiente", E_EDU, 4, 60, OPT, [], null, { eixo: "Cuidado e Educação em Saúde" })
    ]
  };
})();
