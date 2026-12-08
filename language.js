(() => {
  const languages = {
    en: "English",
    "zh-Hans": "简体中文",
    "zh-Hant": "繁體中文",
    de: "Deutsch",
    "es-ES": "Español (España)",
    "es-MX": "Español (México)",
    fr: "Français",
    id: "Bahasa Indonesia",
    it: "Italiano",
    ja: "日本語",
    ko: "한국어",
    "pt-BR": "Português (Brasil)",
    th: "ไทย",
    vi: "Tiếng Việt",
  };

  const url = new URL(window.location.href);
  const latinAmericanSpanishRegions = new Set([
    "419", "ar", "bo", "cl", "co", "cr", "cu", "do", "ec", "gt",
    "hn", "mx", "ni", "pa", "pe", "pr", "py", "sv", "us", "uy", "ve",
  ]);

  function supportedLanguage(tag) {
    if (!tag) return undefined;
    const normalized = tag.toLowerCase();
    const exact = Object.keys(languages).find(language => language.toLowerCase() === normalized);
    if (exact) return exact;
    if (/^zh-(hant|tw|hk|mo)(-|$)/.test(normalized)) return "zh-Hant";
    const [primary, ...subtags] = normalized.split("-");
    if (primary === "zh") return "zh-Hans";
    if (primary === "es") {
      const region = subtags.find(subtag => /^[a-z]{2}$|^\d{3}$/.test(subtag));
      return latinAmericanSpanishRegions.has(region) ? "es-MX" : "es-ES";
    }
    if (primary === "pt") return "pt-BR";
    return Object.hasOwn(languages, primary) ? primary : undefined;
  }

  const requested = url.searchParams.get("lang") ?? url.hash.slice(1);
  const language = supportedLanguage(requested)
    ?? navigator.languages.map(supportedLanguage).find(Boolean)
    ?? "en";
  const copy = siteTranslations[language];
  const email = "gbw196688@126.com";
  if (!copy) return;

  document.documentElement.lang = language;
  const privacyPage = Boolean(document.querySelector('[data-copy="privacy.data.title"]'));
  if (privacyPage) document.getElementById("en").lang = language;
  document.title = privacyPage ? `${copy["nav.privacy"]} · Palm Drums` : copy["support.title"];

  for (const element of document.querySelectorAll("[data-copy]")) {
    const text = copy[element.dataset.copy];
    if (element.dataset.copy === "privacy.contact.body") {
      const [before, after] = text.split(email);
      const link = document.createElement("a");
      link.href = `mailto:${email}`;
      link.textContent = email;
      element.replaceChildren(before, link, after);
    } else {
      element.textContent = text;
    }
  }
  for (const element of document.querySelectorAll("[data-language-fallback]")) {
    element.hidden = true;
  }
  for (const link of document.querySelectorAll("[data-language-link]")) {
    const destination = new URL(link.href);
    destination.searchParams.set("lang", language);
    link.href = destination.href;
  }

  const picker = document.getElementById("site-language");
  for (const [tag, name] of Object.entries(languages)) {
    const option = new Option(name, tag);
    option.lang = tag;
    picker.add(option);
  }
  picker.value = language;
  picker.addEventListener("change", () => {
    url.searchParams.set("lang", picker.value);
    url.hash = "";
    window.location.assign(url);
  });
  document.getElementById("language-picker").hidden = false;
})();
