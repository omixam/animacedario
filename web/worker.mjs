export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const original = url.href;
    if (url.hostname === 'www.animacedario.com') url.hostname = 'animacedario.com';
    if (url.hostname === 'animacedario.com') url.protocol = 'https:';
    if (url.pathname === '/skill') url.pathname = '/skill/';
    if (url.href !== original) return Response.redirect(url.href, 308);

    // Conserva la extensión de la descarga sin conexión.
    if (url.pathname === '/' || url.pathname === '/skill/') url.pathname += 'index.html';
    const response = await env.ASSETS.fetch(new Request(url, request));
    if (url.pathname !== '/diccionario.html' || !response.ok) return response;
    const download = new Response(response.body, response);
    download.headers.set('Content-Disposition', 'attachment; filename="diccionario.html"');
    return download;
  }
};
