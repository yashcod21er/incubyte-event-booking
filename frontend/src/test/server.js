import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

export const server = setupServer();

const toUrl = (path) => `http://localhost:5000/api${path}`;

/**
 * Answers one API route with the backend's response envelope and records each
 * request, so tests can check what the app sent.
 */
const reply = (method, path, status, toBody) => {
  const requests = [];

  server.use(
    http[method](toUrl(path), async ({ request }) => {
      const text = await request.text();
      requests.push({
        url: new URL(request.url),
        token: request.headers.get("Authorization"),
        body: text ? JSON.parse(text) : undefined,
      });
      return HttpResponse.json(toBody(), { status });
    })
  );

  return requests;
};

export const replyWith = (method, path, data, status = 200) =>
  reply(method, path, status, () => ({
    success: true,
    data: typeof data === "function" ? data() : data,
  }));

export const failWith = (method, path, status, message) =>
  reply(method, path, status, () => ({ success: false, message }));

export const dropConnection = (method, path) =>
  server.use(http[method](toUrl(path), () => HttpResponse.error()));
