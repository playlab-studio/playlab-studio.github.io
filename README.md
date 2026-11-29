# playlab-studio.github.io

Site da PlayLab Studio no GitHub Pages: uma página inicial com links para os jogos web da organização.

**O código dos jogos não fica aqui.** Este repositório guarda só a página inicial (`index.html`) e o workflow (`.github/workflows/pages.yml`). A cada execução, o workflow baixa os jogos dos repositórios deles, faz o build e publica tudo junto.

| Caminho | Repositório | Build |
|---|---|---|
| [`/`](https://playlab-studio.github.io/) | este | página inicial estática |
| [`/5dias/`](https://playlab-studio.github.io/5dias/) | [`5diasparasair-game-web`](https://github.com/playlab-studio/5diasparasair-game-web) | `npm run build` (Vite, já usa `base: './'`) |
| [`/caranguejada/`](https://playlab-studio.github.io/caranguejada/) | [`caranguejada-game-web`](https://github.com/playlab-studio/caranguejada-game-web) | `npm run build -w @caranguejada/client -- --base=./` |
| [`/corrida-maluca/`](https://playlab-studio.github.io/corrida-maluca/) | [`corridamaluca-game-web`](https://github.com/playlab-studio/corridamaluca-game-web) | sem build: copia os 7 arquivos do cliente |

No Pages não existe servidor (Node/WebSocket), então os três rodam em **modo solo**. Cada jogo tenta consultar a configuração do servidor (`/api/config` ou `/config.json`), recebe 404 e esconde o modo online sozinho. Esse 404 no console é esperado.

### Bloqueio de celular no 5 Dias para Sair

O 5 Dias precisa de teclado (barra de espaço, Esc) e não funciona em celular/tablet. Duas camadas, ambas só neste repositório:

- **Página inicial:** em aparelho de toque, o card ganha o selo "Só no computador" (`.so-pc` no `index.html`).
- **Página do jogo:** o workflow copia `injetar/so-computador.js` para `site/5dias/` e injeta a tag `<script>` antes do `</head>`. Em aparelho de toque (`(hover: none) and (pointer: coarse)`), o script esconde o canvas e mostra uma tela com "Copiar link", "Ver outros jogos" e uma saída discreta para quem tem teclado conectado (fica liberado na sessão). O passo falha se a injeção não acontecer.

Para aplicar em outro jogo, repita o `cp` + `sed` no `pages.yml` apontando para a pasta dele e coloque a classe `precisa-teclado` e o selo no card.

## Configuração (uma vez)

1. Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.
2. Faça push deste repositório na `main`. O workflow roda e publica.

## Quando o site é atualizado

- Push na `main` deste repositório.
- Manualmente: aba **Actions → Publica os jogos no GitHub Pages → Run workflow**.
- Automaticamente, a cada push num jogo, se o repositório dele tiver o gatilho abaixo.

### Gatilho nos repositórios dos jogos (opcional)

Para o site ser reconstruído quando um jogo recebe push, adicione em cada repositório de jogo um `.github/workflows/atualiza-site.yml`:

```yaml
name: Atualiza o site da organização
on:
  push:
    branches: [main]
permissions: {}
jobs:
  dispara:
    runs-on: ubuntu-latest
    steps:
      - run: gh api repos/playlab-studio/playlab-studio.github.io/dispatches -f event_type=jogo-atualizado
        env:
          GH_TOKEN: ${{ secrets.PAGES_DISPATCH_TOKEN }}
```

O `GITHUB_TOKEN` padrão não consegue disparar workflow em outro repositório. O `PAGES_DISPATCH_TOKEN` precisa ser um *fine-grained PAT* (ou um GitHub App) com acesso **só** ao `playlab-studio.github.io` e a permissão **Contents: Read and write**. Cadastre-o como secret da organização, liberado apenas para os 3 repositórios de jogo.

## Adicionar um jogo novo

1. O jogo precisa rodar só com arquivos estáticos e usar **caminhos relativos**: no Vite, `base: './'` ou `--base=./` no build. Sem isso ele abre em branco dentro da subpasta. O workflow tem uma trava que falha se achar `src="/..."` ou `href="/..."` num `index.html`.
2. No `pages.yml`: um `actions/checkout` novo (com `path: _src/<nome>`), o passo de build e o `cp` para `site/<nome>/`.
3. No `index.html`: um card novo.

> Não use como subpasta o nome de um repositório da org que tenha Pages próprio ligado: o endereço `playlab-studio.github.io/<repo>/` passa a servir esse repositório.

## Testar localmente

```bash
# depois de montar a pasta site/ como no workflow:
python3 -m http.server 8000 -d site
# abra http://localhost:8000/
```
