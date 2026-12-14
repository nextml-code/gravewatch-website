// Points the download links at the newest release that carries the full game.
// Patch-only releases (just a patch-*.pck) are skipped, so the links never break.

const REPO = "nextml-code/gravewatch-releases";
const RELEASES_PAGE = `https://github.com/${REPO}/releases`;
const CACHE_KEY = "gravewatch-full-release";
const CACHE_MS = 10 * 60 * 1000;

const PLATFORMS = {
  mac: { asset: "Gravewatch-macOS.zip", label: "Download for Mac", install: "install-mac" },
  linux: { asset: "Gravewatch-linux.tar.gz", label: "Download for Linux", install: "install-linux" },
};

function detectPlatform() {
  const ua = navigator.userAgent;
  const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  if (/iPhone|iPad|iPod|Android/i.test(ua)) return "mobile";
  if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return "mac";
  if (/Win/i.test(platform) || /Windows/i.test(ua)) return "windows";
  if (/Linux|X11/i.test(platform) || /Linux|X11/i.test(ua)) return "linux";
  return "unknown";
}

async function fetchFullRelease() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.release;
  } catch (_) { /* ignore bad cache */ }

  const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const releases = await response.json();

  const wanted = Object.values(PLATFORMS).map((p) => p.asset);
  const full = releases.find((r) =>
    !r.draft && !r.prerelease && wanted.every((name) => r.assets.some((a) => a.name === name))
  );
  if (!full) throw new Error("no full release found");

  const release = {
    tag: full.tag_name,
    url: full.html_url,
    published: full.published_at,
    assets: Object.fromEntries(full.assets.map((a) => [a.name, { url: a.browser_download_url, size: a.size }])),
  };
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), release })); } catch (_) {}
  return release;
}

function formatSize(bytes) {
  return `${Math.round(bytes / 1e6)} MB`;
}

async function main() {
  const os = detectPlatform();
  const primary = document.getElementById("primary");
  const note = document.getElementById("primary-note");
  const version = document.getElementById("version");
  const chosen = PLATFORMS[os];

  if (chosen) {
    primary.textContent = chosen.label;
    document.getElementById(chosen.install).open = true;
  } else if (os === "windows") {
    primary.textContent = "See all downloads";
    note.textContent = "There is no Windows build yet. With Godot 4.6 installed, the game pack below runs on Windows too.";
    document.getElementById("install-pck").open = true;
  } else if (os === "mobile") {
    primary.textContent = "See all downloads";
    note.textContent = "Gravewatch runs on Mac and Linux computers.";
  } else {
    primary.textContent = "See all downloads";
  }

  let release;
  try {
    release = await fetchFullRelease();
  } catch (err) {
    console.warn("Could not look up the latest release:", err);
    return; // every link already points at the releases page
  }

  for (const link of document.querySelectorAll("[data-asset]")) {
    const asset = release.assets[link.dataset.asset];
    if (asset) {
      link.href = asset.url;
      link.title = `${link.dataset.asset}, ${formatSize(asset.size)}`;
    }
  }

  if (chosen && release.assets[chosen.asset]) {
    primary.href = release.assets[chosen.asset].url;
    note.textContent = `${chosen.asset} · ${formatSize(release.assets[chosen.asset].size)}`;
  } else {
    primary.href = "#all-downloads";
  }
  version.innerHTML = "";
  const tagLink = document.createElement("a");
  tagLink.href = release.url;
  tagLink.textContent = release.tag.replace(/^v/, "Version ");
  version.append(tagLink);
}

main();
