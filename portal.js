const nestingRoots = new Set(["google-login.html","google-login","assets","examples","dxf-nesting","lazer-kesim-nesting","cnc-nesting","nesting-rehberi","bridge.html","serula-logo.svg","favicon.ico","deploy-version.txt"]);
import html from "./index.html";
const catalogPath = "/api/serula-projects";
let pending;

async function refreshCatalog() {
  const repos = [];
  const api = new URL("https://api.github.com/users/M93hasan/repos");
  api.search = "type=owner&sort=created&direction=desc&per_page=100";
  for (let page = 1; ; page++) {
    api.searchParams.set("page", page);
    const response = await fetch(api, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "All-Serula" },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("GitHub returned " + response.status);
    for (const { name, description, language, fork, archived, homepage, private: isPrivate } of await response.json()) {
      if (!isPrivate) repos.push({name, description, language, fork, archived, homepage});
    }
    if (!response.headers.get("Link")?.includes('rel="next"')) break;
  }
  return JSON.stringify({repos, updatedAt: new Date().toISOString()});
}

async function catalog(request, ctx) {
  if (request.method !== "GET") return new Response(null, {status:405, headers:{Allow:"GET"}});
  const key = new Request("https://all-serula.m93hasan.workers.dev" + catalogPath);
  const headers = {"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"};
  try {
    const cached = await caches.default.match(key);
    if (cached) return new Response(cached.body, {headers});
    pending ??= refreshCatalog().finally(() => {pending = undefined;});
    const body = await pending;
    ctx.waitUntil(caches.default.put(key, new Response(body, {headers:{"Cache-Control":"public, max-age=55"}})).catch(() => {}));
    return new Response(body, {headers});
  } catch {
    return Response.json({error:"GitHub kataloğu geçici olarak kullanılamıyor."}, {status:503, headers });
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (pathname === "/api/serula-browser-logo") return browserLogo(request);
    if (pathname === catalogPath) return catalog(request, ctx);
    if (pathname === "/seslen" || pathname.startsWith("/seslen/")) return serveSeslen(request, url, env.SESLEN);
    if (pathname === "/nesting" || (pathname === "/" && url.searchParams.get("google") === "ok")) {
      url.pathname = "/nesting/";
      return Response.redirect(url.href, 307);
    }
    if (pathname === "/google-login" || pathname === "/google-login.html") {
      const response = await env.NESTING.fetch(new Request(url, request));
      return new HTMLRewriter().on('a[href="/"]', { element(link) { link.setAttribute("href", "/nesting/"); } }).transform(response);
    }
    const root = pathname.split("/")[1];
    const isNestingAdmin = pathname === "/admin" || pathname === "/admin/";
    if (isNestingAdmin || pathname.startsWith("/nesting/") || pathname.startsWith("/api/") || nestingRoots.has(root)) {
      if (pathname.startsWith("/nesting/")) url.pathname = pathname.slice("/nesting".length);
      return env.NESTING.fetch(new Request(url, request));
    }
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if ((pathname !== "/" && !/^\/[a-z0-9._-]+\/?$/i.test(pathname)) ||
        ["api", "status", "admin", "login", "register", "account", "downloads"].includes(root.toLowerCase())) {
      return new Response("Bu sayfa henüz yayında değil.", { status: 404 });
    }
    return new Response(request.method === "HEAD" ? null : html.replace("__CATALOG_ENDPOINT__", catalogPath), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" }
    });
  }
};
async function serveSeslen(request, url, service) {
  const path = url.pathname.slice("/seslen".length) || "/";
  const target = new URL(url);
  target.pathname = path;
  const upstream = new Request(target, request);
  const cookies = (request.headers.get("Cookie") || "").split(";").map(value => value.trim()).filter(value => /^(oauth|session)=/.test(value));
  upstream.headers.delete("Cookie");
  if (cookies.length) upstream.headers.set("Cookie", cookies.join("; "));
  const response = await service.fetch(upstream, { redirect: "manual" });
  const location = response.headers.get("Location");
  const headers = new Headers(response.headers);
  if (location?.startsWith("/") && !location.startsWith("//")) headers.set("Location", "/seslen" + location);
  headers.delete("Set-Cookie");
  for (const cookie of response.headers.getSetCookie()) headers.append("Set-Cookie", cookie.replace(/; Path=\/(?:;|$)/i, "; Path=/seslen;"));
  const scopedResponse = new Response(response.body, { status: response.status, headers });
  const type = scopedResponse.headers.get("Content-Type") || "";
  if (type.includes("text/html")) {
    const rewriter = new HTMLRewriter();
    for (const attribute of ["href", "src"]) {
      rewriter.on("[" + attribute + "]", { element(element) {
        const value = element.getAttribute(attribute);
        if (value?.startsWith("/") && !value.startsWith("//")) element.setAttribute(attribute, "/seslen" + value);
      } });
    }
    return rewriter.transform(scopedResponse);
  }
  if (["/app.js", "/sw.js", "/manifest.webmanifest"].includes(path) && request.method === "GET" && scopedResponse.ok) {
    const body = (await scopedResponse.text()).replace(/(["'])(\/(?!\/)[^"'\n]*)\1/g, (_, quote, value) => quote + "/seslen" + value + quote);
    const headers = new Headers(scopedResponse.headers);
    for (const key of ["Content-Length", "Content-Encoding", "ETag"]) headers.delete(key);
    return new Response(body, { status: scopedResponse.status, headers });
  }
  return scopedResponse;
}
async function browserLogo(request) {
  if (!["GET", "HEAD"].includes(request.method)) return new Response(null, {status:405});
  try {
    const response = await fetch("https://raw.githubusercontent.com/M93hasan/serula-bowser/main/app/src/main/res/drawable/banner.xml", {
      cf: {cacheTtl:300, cacheEverything:true},
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) return new Response(null, {status:502});
    const xml = await response.text();
    const width = xml.match(/android:viewportWidth="([0-9.]+)"/)?.[1];
    const height = xml.match(/android:viewportHeight="([0-9.]+)"/)?.[1];
    const paths = [...xml.matchAll(/<path\b([^>]+)\/?\s*>/g)].map(match => {
      const fill = match[1].match(/android:fillColor="(#[a-fA-F0-9]{6})"/)?.[1];
      const data = match[1].match(/android:pathData="([a-zA-Z0-9., +\-]+)"/)?.[1];
      return fill && data ? '<path fill="' + fill + '" d="' + data + '"/>' : '';
    }).join('');
    if (!width || !height || !paths) return new Response(null, {status:502});
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + ' ' + height + '">' + paths + '</svg>';
    return new Response(request.method === "HEAD" ? null : svg, {
      headers: {"Content-Type":"image/svg+xml", "Cache-Control":"public, max-age=300","X-Content-Type-Options":"nosniff"}
    });
  } catch {
    return new Response(null, {status:502});
  }
}
