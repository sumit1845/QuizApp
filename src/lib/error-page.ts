export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>QuizMaster - Server Error</title>
    <style>
      body {
        margin: 0;
        font-family: system-ui, -apple-system, sans-serif;
        background: #f8f7fc;
        color: #1f1b38;
        display: grid;
        place-items: center;
        min-height: 100vh;
        padding: 24px;
      }
      .card {
        max-width: 460px;
        background: #ffffff;
        border: 1px solid #e5e1f5;
        border-radius: 16px;
        padding: 28px;
        box-shadow: 0 10px 30px rgba(31, 27, 56, 0.08);
      }
      h1 { margin: 0 0 8px; font-size: 20px; }
      p { margin: 0 0 18px; color: #5b5575; line-height: 1.5; }
      a {
        display: inline-block;
        background: #6d28d9;
        color: #fff;
        text-decoration: none;
        padding: 10px 16px;
        border-radius: 10px;
        font-weight: 600;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Something went wrong</h1>
      <p>An unexpected error occurred while rendering this page. Please return home and try again.</p>
      <a href="/">Back to QuizMaster</a>
    </div>
  </body>
</html>`;
}
