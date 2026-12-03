# Planejador Curricular: Farmácia UFRJ (matriz 2026)

Site estático (HTML + CSS + JavaScript puro, sem dependências) para acompanhar a graduação:

- marcar disciplinas como **pendente / cursando / concluída**;
- ver detalhes (créditos, carga horária, **pré e co-requisitos**, o que cada disciplina libera);
- **planejar os próximos períodos**, com validação de requisitos e limite de créditos por período;
- acompanhar **carga horária, créditos, disciplinas e % da graduação** (feito, cursando e faltante), por categoria;
- registrar as **horas de extensão (415 h)** aos poucos e marcar as **atividades complementares (60 h)** concluídas;
- **exportar/importar** o progresso em JSON;
- **tutorial guiado** com a Capivara na primeira visita (reabra pelo botão **? Ajuda / Tutorial**).

O progresso fica no `localStorage` do navegador de cada pessoa. Nenhum dado pessoal vai para servidor.

## Fonte dos dados

`curriculo.js` foi transcrito do **Projeto Pedagógico do Curso de Farmácia da UFRJ** (Integral e Noturno), versão de 26/02/2026, matriz curricular 2026 (vigente a partir de 2026/1):

| Componente | Horas |
|---|---|
| Disciplinas obrigatórias | 2.610 h |
| TCC | 45 h |
| Optativas de escolha condicionada | 180 h (12 créditos) |
| Estágios curriculares | 840 h |
| Atividades complementares | 60 h |
| Extensão | 415 h |
| **Total** | **4.150 h** (190 créditos) |

Os totais do arquivo foram conferidos contra esses valores.

### O que você precisa conferir

- Os códigos são os do SIGA. A única exceção é `EXT-FF` (Atividade Curricular de Extensão), um identificador interno: nem o PPC nem a lista do SIGA trazem código para esse componente.
- Equivalências de código aceitas nos requisitos (por exemplo `IMW357` para `IMW360`) aparecem no campo de observações de cada disciplina.
- As 12 atividades complementares valem 1 crédito / 45 h cada, e o curso exige 2 créditos / 60 h no total.
- As três optativas de 4 créditos que o PPC mostra nos 8º, 9º e 10º períodos aparecem aqui nas colunas de optativas, pois a escolha é livre entre os eixos.
- Estágios I, II e III são de **escolha restrita**: só uma opção de cada grupo é exigida (7 cr/320 h, 6 cr/250 h e 2 cr/90 h).
- Este site não substitui o SIGA nem a orientação da coordenação. Estudantes da matriz 2011 devem seguir as regras de transição do PPC.

## Arquivos

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Visual (com tema escuro automático) |
| `curriculo.js` | **Dados do curso**: é aqui que se edita o currículo |
| `app.js` | Lógica: estado, requisitos, cálculos, interface, tour |
| `assets/` | Mascote Capivara: `mascote-padrao.png` (favicon e logo), `mascote-alerta.png`, `mascote-feliz.png`, `mascote-formado.png` |

## Publicar no GitHub Pages

1. Crie um repositório público (ex.: `planejador-farmacia-ufrj`).
2. Envie os arquivos e a pasta `assets/` para a raiz (**Add file → Upload files**).
3. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
4. Aguarde alguns minutos: `https://SEU-USUARIO.github.io/planejador-farmacia-ufrj/`.

Para testar localmente, abra o `index.html` no navegador.

## Adaptar para outro curso

Edite `curriculo.js` (e troque o `id`, para o progresso salvo não se misturar). Cada componente:

```js
d("FFW231", "Farmácia Clínica", 3, 2, 30, "obrigatoria", ["FFW111", "CFF122"])
//  código   nome               período créd. horas categoria  pré-requisitos
```

Campos opcionais no último argumento: `grupo` (escolha restrita), `acumulativo: true` (horas cumpridas aos poucos), `eixo` e `obs`. Em vez de período numérico, passe um texto para criar uma coluna própria na grade. As `categorias` podem ter `exigencia` (total exigido, para optativas) e os `grupos` definem quanto é exigido de cada escolha restrita.

## Regras do planejamento

- **Semestre atual**: escolha no topo do Planejamento (padrão `2026.2`). Os blocos futuros seguem a sequência da UFRJ a partir dele: `2027.1`, `2027.2`, `2028.1`, `2028.2`… O primeiro bloco mostra "Próximo CRID" e o último com disciplinas, "Previsão de Formatura".
- **Nome do bloco**: clique no título para personalizar (Enter confirma, Esc cancela; vazio volta ao semestre automático).
- Disciplinas "cursando" contam como o semestre atual. Por baixo, o plano continua salvo como bloco 1, 2, 3… e por isso dados antigos seguem compatíveis.
- **Pré-requisito**: precisa estar concluído, cursando ou planejado em período anterior.
- **Co-requisito**: pode estar no mesmo período, em período anterior ou já concluído.
- **Limites de créditos por período**: máximo padrão **32** e mínimo **6** ("o mínimo permitido pela UFRJ é 6 créditos"). Os dois são editáveis na tela de Planejamento. Quem tinha o limite antigo (26) salvo é migrado para 32; limites personalizados são mantidos.
- Avisos aparecem quando há requisito faltando ou o total de créditos sai da faixa mín./máx.

## Mascote

Na tela inicial e no planejamento a Capivara reage ao seu progresso: **alerta** (conflito de requisitos ou créditos fora de 6–32), **feliz** (ao concluir um período inteiro ou com a grade planejada 100% válida), **formado** (100% das 4.150 h) e **padrão** nos demais casos. Os arquivos ficam em `assets/` com esses nomes.

## Tutorial (tour)

Na primeira visita abre um tour de 4 passos (pode pular com **Pular** ou **Esc**). Ele grava `farmaflow_tour_concluido = true` no `localStorage` e não reaparece sozinho; o botão **? Ajuda / Tutorial** no cabeçalho o reabre quando quiser.

## Ideias para evoluir

- Seletor de curso/matriz (incluindo a matriz 2011) e contribuições via Pull Request.
- Cálculo de CR com notas.
- PWA (instalável no celular, funciona offline).
- Grafo de dependências com Mermaid ou vis-network.
