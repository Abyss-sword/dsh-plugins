# Abyss-sword DSH plugins — market index

The account-level [DSH plugin-market](https://github.com/Abyss-sword/dsh-poweroff-when-idle)
index for every plugin maintained by **Abyss-sword**. One format-1 index file, icons
embedded as data URLs, nothing else to host.

```text
https://cdn.jsdelivr.net/gh/Abyss-sword/dsh-plugins@main/index.json
```

`raw.githubusercontent.com` works too; jsDelivr is the mirror.

## Add it to DSH

Add the URL to the plugin market's index list in the profile patch
(`~/.dsh/profiles/<profile>/cordis.patch.yml`):

```yaml
- id: plugin-market
  name: "@deepseek-ai/dsh-plugin-market"
  config:
    indexes:
      - https://cdn.jsdelivr.net/gh/Abyss-sword/dsh-plugins@main/index.json
```

Then open the plugin market's Discover page.

## Plugins

| Plugin | What it does |
| --- | --- |
| [`dsh-cookie-autoclean`](https://github.com/Abyss-sword/dsh-cookie-autoclean) | Purges stale `dsh-auth-*` loopback cookies after every session (no-op safety net on DSH 0.2.2-rc.3+). |
| [`dsh-poweroff-when-idle`](https://github.com/Abyss-sword/dsh-poweroff-when-idle) | Arms a Windows shutdown for the moment every DSH session goes idle. |

The table is a convenience; [`index.json`](index.json) is the source of truth.

## Adding a plugin

Publish the plugin repository with its own `market/index.json` first — each plugin repo
already carries a self-contained entry. Then merge that entry into this index:

```powershell
git clone https://github.com/Abyss-sword/dsh-plugins.git
cd dsh-plugins
node scripts/add-plugin.mjs ../dsh-your-plugin
node scripts/validate-index.mjs
git add index.json
git commit -m "add dsh-your-plugin"
git push
```

`add-plugin.mjs` reads `<plugin>/market/index.json`, takes its entry (or every entry the
file lists), replaces any entry with the same name, and rewrites `index.json` with stable
formatting. Entries are content: the icon data URL, the version, and the pinned commit all
come from the plugin repository, so a release only needs its own index regenerated.

Removing a plugin is the same edit with the entry deleted; keep the file sorted by name.

## Why a separate repository

The index used to live inside `dsh-cookie-autoclean/market/index.json`, which meant adding
a second plugin touched an unrelated plugin's release flow. This repository is the
canonical index now; the copy in that repository is a legacy mirror kept for anyone who
already configured its URL.

## Validation

`scripts/validate-index.mjs` mirrors the format-1 rules the Host applies when it parses an
index:

- `format` is `1`, `title` has an `en` entry, every localized value is a non-empty string.
- Every plugin has a unique npm-style name, an `author`, an absolute `homepage` and
  `repository.url`, and at least one version.
- Every version carries an exact semver, an integer `publishTimestamp`, a `git` or `npm`
  source, and a 40-hex commit for git.
- A declared `metadata.category` exists in `metadata.categories`.
- An embedded icon is a valid base64 `data:` URL of at most 32 KiB.

## License

[MIT](LICENSE) © 2026 Abyss-sword
