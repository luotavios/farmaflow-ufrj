# Planejador Curricular: Farmácia UFRJ (matriz 2026)

Site estático (HTML + CSS + JavaScript puro, sem dependências) para acompanhar a graduação:

- marcar disciplinas como **pendente / cursando / concluída**;
- ver detalhes (créditos, carga horária, **pré e co-requisitos**, o que cada disciplina libera);
- **planejar os próximos períodos**, com validação de requisitos e limite de créditos por período;
- acompanhar **carga horária, créditos, disciplinas e % da graduação** (feito, cursando e faltante), por categoria;
- registrar as **horas de extensão (415 h) e de atividades complementares (60 h)** aos poucos;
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

- Códigos começando com `PPC-` **não constam no PPC** (por exemplo Química Geral, Físico-Química I, Métodos Espectrométricos, Farmacoterapia, CIF VII e várias optativas). Troque pelo código do SIGA no campo `codigo` e, se aparecer em `prerequisitos`/`corequisitos`, nos demais lugares.
- Algumas optativas (Biocatálise, Técnicas de Purificação, Botânica Forense) tiveram os requisitos transcritos de um quadro com formatação confusa e estão sinalizadas no campo `obs`.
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

## Publicar no GitHub Pages

1. Crie um repositório público (ex.: `planejador-farmacia-ufrj`).
2. Envie os 5 arquivos para a raiz (**Add file → Upload files**).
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

- "Período +1" é o próximo período após o atual; disciplinas "cursando" contam como período atual.
- **Pré-requisito**: precisa estar concluído, cursando ou planejado em período anterior.
- **Co-requisito**: pode estar no mesmo período, em período anterior ou já concluído.
- Avisos em vermelho aparecem quando há requisito faltando ou o total de créditos passa do limite (padrão 26, o maior período da matriz; editável).

## Ideias para evoluir

- Seletor de curso/matriz (incluindo a matriz 2011) e contribuições via Pull Request.
- Cálculo de CR com notas.
- PWA (instalável no celular, funciona offline).
- Grafo de dependências com Mermaid ou vis-network.
