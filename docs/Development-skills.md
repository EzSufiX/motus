# Motus development skills

The repository pins the skill publishers as Git submodules. Codex discovers the project skills in `.agents/skills`. Claude Code and Cursor have project links to the same directory. Initialize the sources after cloning or switching to this branch.

```sh
git submodule update --init --depth 1 --jobs 4
```

Use a checkout with symbolic links enabled. On Windows, enable Developer Mode and clone with `git -c core.symlinks=true clone --recurse-submodules <repository-url>`. Reopen the project after initialization. The submodule commits in Git record the installed versions.

## Package notes

- Design includes Frontend Design, Taste, UI UX Pro Max, Impeccable, Unslop, Make Interfaces Feel Better and Transitions.dev.
- Engineering and testing include Superpowers, Expo Native UI, Callstack React Native Best Practices, Vercel Agent Skills (including Web Design Guidelines), Webapp Testing, Supabase, Postgres Best Practices and OpenAI Docs. The Next.js Best Practices package uses its last pre-removal revision. Check individual recommendations against the dashboards’ Next.js 14 and mobile app’s Expo SDK 51.
- Product and media include Product Requirement Craft, Build at Scale’s Nano Banana Generate, FFmpeg, Remotion and EL4CTEO’s Blender Skills. Nano Banana requires a developer-provided Gemini API key. Individual skills can have additional runtime requirements.
- gstack is pinned at `.agents/skills/gstack`. Its host setup needs Bun and writable per-user gstack state. From that directory, use `./setup --host codex --no-team` on a machine where those are available.

## Integrations

Codex reads the project MCP configuration after the user trusts the checkout. OpenAI Docs uses the public documentation endpoint. Playwright MCP uses a pinned npm release and an isolated headless browser. It requires Node 20+ and a compatible browser. The optional 21st.dev entry can be enabled after providing `TWENTY_FIRST_API_KEY` through the developer environment.

GitHub, Supabase, Figma and Canva access depends on each developer’s connected account. Pencil requires its local app or MCP executable. Higgsfield Editorial Motion Graphics runs through the authenticated Higgsfield service.
