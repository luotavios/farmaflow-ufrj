# Planejador Curricular: Farmácia UFRJ (matriz 2026)

Site estático (HTML + CSS + JavaScript puro, sem dependências) para acompanhar a graduação:

🔗 **Acesse o planejador online:** https://luotavios.github.io/farmaflow-ufrj/

- marcar disciplinas como **pendente / cursando / concluída** (individualmente ou o período inteiro de uma vez);
- ver detalhes (créditos, carga horária, **pré e co-requisitos**, o que cada disciplina libera);
- **planejar os próximos semestres** (`2027.1`, `2027.2`, etc.), com validação de requisitos e limite de créditos da UFRJ;
- acompanhar **carga horária, créditos, disciplinas e % da graduação** (feito, cursando e faltante), por categoria;
- registrar as **horas de extensão (415 h)** aos poucos e marcar as **atividades complementares (60 h)** concluídas;
- **exportar/importar** o progresso em JSON.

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

- Os códigos são os oficiais do SIGA. A única exceção é `EXT-FF` (Atividade Curricular de Extensão), um identificador interno: nem o PPC nem a lista do SIGA trazem código para esse componente.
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
| `app.js` | Lógica: estado, requisitos, cálculos, interface |
| `assets/` | Ilustrações do mascote (capivara) e favicon |

## Publicar no GitHub Pages

1. Crie um repositório público (`farmaflow-ufrj`).
2. Envie os arquivos e a pasta `assets/` para a raiz (**Add file → Upload files**).
3. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
4. Aguarde alguns minutos: `https://luotavios.github.io/farmaflow-ufrj/`.

Para testar localmente, abra o `index.html` no navegador.

## Adaptar para outro curso

Edite `curriculo.js` (e troque o `id`, para o progresso salvo não se misturar). Cada componente:

```js
d("FFW231", "Farmácia Clínica", 3, 2, 30, "obrigatoria", ["FFW111", "CFF122"])
//  código   nome               período créd. horas categoria  pré-requisitos
