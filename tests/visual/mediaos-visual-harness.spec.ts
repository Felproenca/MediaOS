import { expect, test } from "@playwright/test";

test("contrato visual determinístico do MediaOS", async ({ page }) => {
  await page.setContent(`
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; }
          html, body { margin: 0; min-height: 100%; }
          body {
            display: grid;
            place-items: center;
            min-height: 720px;
            background: #11100e;
            color: #f3efe5;
            font-family: Arial, Helvetica, sans-serif;
          }
          main {
            width: 760px;
            padding: 48px;
            border: 1px solid #3b3831;
            border-radius: 20px;
            background: #1b1916;
          }
          .eyebrow {
            margin: 0 0 16px;
            color: #d8a84e;
            font-size: 13px;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
          }
          h1 {
            max-width: 620px;
            margin: 0;
            font-size: 54px;
            line-height: 1.02;
            letter-spacing: -0.04em;
          }
          .flow {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin-top: 36px;
          }
          .step {
            min-height: 92px;
            padding: 14px;
            border-radius: 12px;
            background: #26231e;
          }
          .step strong {
            display: block;
            margin-bottom: 8px;
            color: #d8a84e;
            font-size: 12px;
          }
          .step span {
            font-size: 15px;
            line-height: 1.35;
          }
        </style>
      </head>
      <body>
        <main>
          <p class="eyebrow">MediaOS · Visual Contract</p>
          <h1>Pesquisa vira padrão antes de virar conteúdo.</h1>
          <section class="flow" aria-label="Fluxo editorial">
            <div class="step"><strong>01</strong><span>Research</span></div>
            <div class="step"><strong>02</strong><span>Pattern intelligence</span></div>
            <div class="step"><strong>03</strong><span>Original concept</span></div>
            <div class="step"><strong>04</strong><span>Packaging approval</span></div>
          </section>
        </main>
      </body>
    </html>
  `);

  await expect(page).toHaveScreenshot("mediaos-visual-harness.png", {
    fullPage: true,
  });
});

