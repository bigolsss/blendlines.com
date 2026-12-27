export function GET() {
  const body = `# Search engines and AI crawlers are welcome.
# Agent index: https://blendlines.com/llms.txt
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /api/
Disallow: /auth/callback
Disallow: /client/
Disallow: /c/

User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: PerplexityBot
User-agent: ClaudeBot
User-agent: Google-Extended
Allow: /
Disallow: /api/
Disallow: /auth/callback
Disallow: /client/
Disallow: /c/

Sitemap: https://blendlines.com/sitemap.xml
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
