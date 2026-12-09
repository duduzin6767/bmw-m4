# BMW M4 — Beyond Performance

Experiência editorial independente sobre o BMW M4 Competition Coupé G82 (21HK), em português do Brasil.

## Executar o projeto

Use Node.js 20.19+ ou 22.12+.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

O Vite gera o site estático em `dist/`. `npm run check` executa a verificação TypeScript. Nenhuma chave de API é exigida.

## Estrutura

- `src/sections` e `src/components` contêm as seções, a navegação, as perspectivas externas e internas e a galeria.
- `src/data/vehicle.ts` reúne especificações, configuração e links comerciais oficiais.
- `src/animations/scroll.ts` coordena as transições com GSAP e ScrollTrigger.
- `src/models` contém a câmera, a iluminação e a renderização do configurador.
- `src/hooks` controla a reprodução das galerias.
- `public/images` e `public/fonts` armazenam os recursos da experiência.

## Configurador 3D e fotografias

O configurador do BMW M4 Competition permite escolher a pintura, o acabamento das rodas e o revestimento dos bancos e das portas. A vista aproxima a roda ou mostra o interior pela abertura lateral quando o acabamento correspondente é selecionado. Confira as três escolhas em Sua configuração ou use Restaurar padrão. As preferências ficam gravadas neste navegador. A versão leve do modelo usa Canvas quando WebGL estiver indisponível.

O configurador usa um fundo cinza inspirado em pista. Na seção Desmontagem 3D, o capô, as portas e o porta-malas abrem e se afastam. O motor, as rodas, os discos e pinças de freio, os bancos, os vidros, o painel, o teto, a lataria e as peças das extremidades se separam em etapas. A desmontagem acompanha a rolagem da página. Os botões e o controle deslizante levam à etapa escolhida. Use Seguir a rolagem para pausar ou retomar o acompanhamento. O acompanhamento começa ligado. Com movimento reduzido, a posição das peças segue a rolagem diretamente.

A abertura, o exterior, o interior, o motor, a tecnologia e a galeria usam fotografias da BMW. Os carrosséis avançam automaticamente enquanto estão visíveis e pausam durante a interação com os controles ou quando o navegador prefere movimento reduzido. Use os indicadores, os botões ou as setas do teclado para navegar.

## Informações e créditos

- [Configuração BMW Brasil](https://configure.bmw.com.br/pt_BR/configid/e0cqjg7w) verificada em 27 de novembro de 2026. O preço apresentado é o preço público sugerido do configurador na data da consulta. A campanha de proposta, o WhatsApp e a busca por concessionárias são canais da BMW Brasil.
- Imagens fornecidas nas páginas do [BMW M4 Competition Coupé](https://www.bmw.com.br/pt/all-models/m-series/bmw-4-series-m-models/bmw-m4-coupe.html) e da [BMW Group PressClub](https://www.press.bmwgroup.com/brazil/article/detail/T0457854PT?language=pt).
- Fotografias do CSL na abertura e nas referências de interior e roda, com imagens disponibilizadas pelo [BMW Group PressClub](https://www.press.bmwgroup.com/usa/photo/compilation/T0392153EN_US/the-bmw-m4-csl).
- [BMW M4 Competition M Package](https://sketchfab.com/3d-models/bmw-m4-competition-m-package-5c0a2dafb1ad408d9fc9eeef9aee531b) por SRT Performance, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A versão interativa adapta os materiais e separa as malhas para a animação.
- [Studio Small 09](https://polyhaven.com/a/studio_small_09) por Poly Haven, ambiente HDRI sob CC0, usado para reflexos no modelo WebGL.
- [BMW Brasil](https://www.bmw.com.br/pt/all-models/m-series/bmw-4-series-m-models/bmw-m4-coupe.html), referência para as pinturas de fábrica. As cores na tela são representações digitais.
- [BMW M3 and M4: Engine Details](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-m4-motordetails.html), referência técnica do motor.
- Barlow Condensed e Inter sob SIL Open Font License. Veja `public/fonts/`.
- [The Watch](https://thewatch.60fps.fr/) é a referência para a narrativa guiada por rolagem e a separação de componentes.
