// Reglas que antes vivían en nginx (docs/seo-nginx.md), todas con 301 como allá:
// - www.drmanuelespinoza.com -> https://drmanuelespinoza.com (misma ruta).
// - /index.html -> /, /ruta.html -> /ruta, /ruta/ -> /ruta.
// - /opengraph-image no tiene extensión: se sirve como image/png.
// Todo lo demás lo resuelven los archivos estáticos de out/.
const CANONICAL_HOST = "drmanuelespinoza.com";

function permanentRedirect(url, pathname) {
  const target = new URL(url);
  target.protocol = "https:";
  if (target.hostname === `www.${CANONICAL_HOST}`) target.hostname = CANONICAL_HOST;
  target.pathname = pathname;
  return Response.redirect(target.toString(), 301);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname === `www.${CANONICAL_HOST}`) {
      return permanentRedirect(url, path);
    }
    if (path === "/index.html") {
      return permanentRedirect(url, "/");
    }
    if (path.endsWith(".html")) {
      return permanentRedirect(url, path.slice(0, -".html".length));
    }
    if (path.length > 1 && path.endsWith("/")) {
      return permanentRedirect(url, path.replace(/\/+$/, "") || "/");
    }

    const res = await env.ASSETS.fetch(request);
    if (path === "/opengraph-image" && res.ok) {
      const png = new Response(res.body, res);
      png.headers.set("Content-Type", "image/png");
      return png;
    }
    return res;
  },
};
