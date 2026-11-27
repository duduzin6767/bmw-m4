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

O configurador permite escolher a pintura, o acabamento das rodas e o revestimento dos bancos e das portas. A vista aproxima a roda ou mostra o interior pela abertura lateral quando o acabamento correspondente é selecionado. As preferências ficam gravadas neste navegador. A versão leve do modelo usa Canvas quando WebGL estiver indisponível.

O configurador usa um fundo cinza inspirado em pista. Na seção Modelagem 3D, o capô, as portas e o porta-malas abrem e se afastam. O motor, os componentes de transmissão, as rodas, os discos e pinças de freio, os bancos, os vidros, o painel, o teto, a lataria e as peças das extremidades se separam em etapas. Use a rolagem, o controle deslizante ou o botão Desmontar para percorrer a sequência.

A abertura, o exterior, o interior, o motor, a tecnologia e a galeria usam fotografias da BMW. Os carrosséis avançam a cada 2,75 segundos quando estão visíveis. Os indicadores permitem escolher uma foto, e as setas voltam ou avançam na galeria.

## Informações e créditos

- [Configuração BMW Brasil](https://configure.bmw.com.br/pt_BR/configid/e0cqjg7w) verificada em 27 de novembro de 2026. O preço apresentado é o preço público sugerido do configurador na data da consulta. A campanha de proposta, o WhatsApp e a busca por concessionárias são canais da BMW Brasil.
- Imagens fornecidas nas páginas do [BMW M4 Competition Coupé](https://www.bmw.com.br/pt/all-models/m-series/bmw-4-series-m-models/bmw-m4-coupe.html) e da [BMW Group PressClub](https://www.press.bmwgroup.com/brazil/article/detail/T0457854PT?language=pt).
- Fotografias do CSL na abertura e nas referências de interior e roda, com imagens disponibilizadas pelo [BMW Group PressClub](https://www.press.bmwgroup.com/usa/photo/compilation/T0392153EN_US/the-bmw-m4-csl).
- [BMW M4 CSL 2023](https://sketchfab.com/3d-models/bmw-m4-csl-2023-26d05968e63b4fc28205cbb9abb0ea41) por Black Snow, sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A fonte foi obtida na distribuição licenciada do [BMW M4 CSL Configurator](https://github.com/AshishB2000/bmw-m4-csl-configurator).
- [Studio Small 09](https://polyhaven.com/a/studio_small_09) por Poly Haven, ambiente HDRI sob CC0, usado para reflexos no modelo WebGL.
- [BMW Group PressClub](https://www.press.bmwgroup.com/global/article/detail/T0386533EN/the-all-new-bmw-m4-csl-the-re-edition-of-a-legend), referência das pinturas Frozen Brooklyn Grey, Alpine White e Sapphire Black. As cores na tela são representações digitais.
- [BMW M3 and M4: Engine Details](https://www.bmw-m.com/en/topics/magazine-article-pool/bmw-m3-m4-motordetails.html), referência técnica do motor.
- Barlow Condensed e Inter sob SIL Open Font License. Veja `public/fonts/`.
- [The Watch](https://thewatch.60fps.fr/) é a referência para a narrativa guiada por rolagem e a separação de componentes.
