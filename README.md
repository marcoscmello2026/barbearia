# Norte Barbearia — landing page

Landing page fictícia para uma barbearia contemporânea, construída em **HTML, CSS e JavaScript puros**, sem frameworks, sem build e sem dependências externas em tempo de execução.

A marca **Norte Barbearia** é genérica e foi criada apenas para este projeto. Nomes, preços, endereço, avaliações, telefone e redes sociais são ilustrativos.

![Prévia da versão desktop](preview/desktop-hero.jpg)

## Como abrir

- **Mais simples:** dê dois cliques em `index.html`. Fontes e imagens são locais, então a página funciona direto do disco (`file://`).
- **Com servidor local:** na pasta do projeto, execute `python -m http.server 8080` e acesse `http://localhost:8080/`.

## O que a página tem

- Identidade visual própria: marca, paleta, tipografia, texturas e ilustrações em SVG.
- Layout responsivo para celular, tablet, notebook e telas grandes.
- Cabeçalho fixo com navegação, scroll spy e menu lateral em telas menores.
- Hero com chamada principal, prova social, selos e imagem em destaque.
- Faixa animada com os principais serviços (pausa no hover e é desativada com `prefers-reduced-motion`).
- Seção de serviços com seis opções, duração, preço e atalhos que já pré-selecionam o serviço no formulário.
- Seção “A experiência Norte” com colagem de fotos, diferenciais e números da marca.
- Galeria com mosaico responsivo e lightbox acessível: teclado, setas, ESC, contador e retorno de foco.
- Time com três perfis e atalhos que pré-selecionam o profissional.
- Carrossel de depoimentos controlado por botões e indicadores.
- Agendamento funcional no front-end:
  - validação de nome, WhatsApp, serviço, data e horário;
  - máscara de telefone;
  - agenda aberta de terça a sábado, com bloqueio de domingo/segunda e de datas passadas;
  - horários gerados conforme o dia (terça a sexta até 19h30; sábado até 17h30);
  - resumo do pedido e link do WhatsApp com mensagem pronta;
  - estado de confirmação e opção de recomeçar.
- FAQ em `<details>` nativo, com apenas uma resposta aberta por vez.
- Rodapé com contato, endereço, horários, links e chamada para agendamento.
- Metadados de SEO, Open Graph, JSON-LD (`BarberShop`), favicon e ícones.
- Versão sem JavaScript: conteúdo e depoimentos continuam legíveis; o formulário exibe um fallback com link para o WhatsApp.

## Acessibilidade

- Estrutura semântica com um único `h1`, seções nomeadas, `main`, navegação e rodapé.
- Link “Pular para o conteúdo”.
- Foco visível em todos os controles; menus e lightbox usam `<dialog>` nativo com armadilha de foco, ESC e retorno de foco.
- Menu móvel com `aria-expanded`, bloqueio de rolagem e fechamento ao escolher um destino.
- Formulário com `label` associado, mensagens de erro com `role="alert"`, `aria-invalid`, foco no primeiro campo inválido e confirmação com foco gerenciado.
- Imagens com texto alternativo; ícones decorativos com `aria-hidden`.
- Alvos de toque confortáveis: botões e ícones entre 44 e 58px, links de rodapé com 40px e contatos com 32–36px.
- Contraste verificado para as combinações de cor da paleta.
- Suporte a `prefers-reduced-motion`: animações, marquee e revelação por scroll são desligadas.
- Testado com o axe-core (violações zero nas varreduras desktop e mobile usadas no desenvolvimento) e em larguras de 320px a 1920px sem rolagem horizontal.

## Estrutura

```text
barbearia-norte/
├─ index.html
├─ styles.css
├─ fonts.css                 # fontes woff2 embutidas como data URI
├─ script.js
├─ site.webmanifest
├─ favicon.svg
├─ README.md
├─ assets/
│  ├─ fonts/                 # arquivos woff2 originais
│  ├─ images/                # imagens otimizadas em JPEG
│  ├─ apple-touch-icon.png
│  ├─ icon-192.png
│  ├─ icon-512.png
│  └─ og-image.jpg
└─ preview/                  # capturas de referência
```

## Personalização rápida

### Marca, cores e textos

- As variáveis de cor, fontes, largura e espaçamentos estão no início de `styles.css`, em `:root`.
- Os textos de seções, serviços, time, depoimentos e FAQ estão em `index.html`.
- O nome exibido no cabeçalho, menu, rodapé, título da aba e JSON-LD deve ser trocado em todos esses pontos.
- Link do Instagram no rodapé: atualmente aponta para a home do Instagram como placeholder.

### WhatsApp e contato

- O número de teste é **`(11) 99999-0000`** / `5511999990000`.
- Ele aparece nos links `wa.me` do HTML e na constante `WHATSAPP_NUMBER`, em `script.js`.
- Telefone fixo, e-mail, endereço, mapa e horários também estão no HTML (bloco de agendamento e rodapé) e no JSON-LD.

### Serviços, preços e duração

Cada serviço aparece em três lugares que precisam ficar alinhados:

1. na lista `service-list`, com preço e duração visíveis;
2. no `<select id="service">`, com o mesmo `value`;
3. no objeto `SERVICE_DURATIONS`, em `script.js`, usado no resumo do agendamento.

### Agenda

- Dias e faixas de horário ficam em `schedules`, dentro de `initBooking`, em `script.js`.
- A data mínima é hoje e a máxima é hoje + 90 dias.
- Horários de hoje são filtrados para exigir pelo menos 30 minutos de antecedência.
- O formulário não envia nem armazena dados: ele monta a mensagem e abre o WhatsApp. Para receber agendamentos em um painel, é necessário integrar um backend, planilha ou API de agendamento.

### Open Graph

- A imagem `assets/og-image.jpg` tem 1200 × 630 px.
- Antes de publicar, troque as URLs relativas de `og:image` e `twitter:image` por URLs absolutas do domínio final.

### Fontes

- **Bricolage Grotesque**, **Instrument Serif** e **Manrope**, todas sob SIL Open Font License 1.1.
- Os arquivos estão em `assets/fonts/` e também embutidos em `fonts.css` para que a página funcione por `file://`.
- Se trocar as fontes, gere novamente `fonts.css` ou remova as regras `@font-face` e aponte para os novos arquivos.

## Imagens e créditos

- Fotografias ilustrativas obtidas no **Unsplash** (Unsplash License). Foram recortadas e otimizadas para o layout.
- As pessoas nas fotos são modelos de banco de imagens e não representam os profissionais fictícios da marca. Para publicar de verdade, substitua pelas fotos reais da equipe e do espaço.
- As fontes são distribuídas sob SIL Open Font License 1.1; os textos de licença estão em `assets/fonts/`.

## Próximos passos sugeridos

1. Trocar dados fictícios, fotos e depoimentos por conteúdo real.
2. Definir o domínio e atualizar URLs absolutas de Open Graph e canônicas.
3. Integrar o formulário a um backend ou a uma API de agenda, se necessário.
4. Publicar em Netlify, Vercel, GitHub Pages ou hospedagem estática equivalente.
5. Adicionar política de privacidade e aviso de cookies apenas se forem usados rastreadores.
