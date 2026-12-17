const introCurtain = document.querySelector("#intro-curtain");
const introSkip = document.querySelector("#intro-skip");
if (introCurtain) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let curtainTimer = 0;
  const dismissCurtain = () => {
    window.clearTimeout(curtainTimer);
    introCurtain.classList.add("is-done");
    window.setTimeout(() => {
      introCurtain.hidden = true;
    }, 580);
  };
  if (reduceMotion) {
    introCurtain.classList.add("is-done");
    introCurtain.hidden = true;
  } else {
    curtainTimer = window.setTimeout(dismissCurtain, 2500);
    introSkip?.addEventListener("click", dismissCurtain);
  }
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

function closeNavigation({ restoreFocus = false } = {}) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  navigation.classList.remove("is-open");
  if (restoreFocus) menuButton.focus();
}

menuButton?.addEventListener("click", () => {
  const opening = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(opening));
  menuButton.setAttribute("aria-label", opening ? "Close navigation" : "Open navigation");
  navigation?.classList.toggle("is-open", opening);
  if (opening) navigation?.querySelector("a")?.focus();
});

navigation?.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("a")) closeNavigation();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    closeNavigation({ restoreFocus: true });
  }
});

document.addEventListener("click", (event) => {
  if (
    menuButton?.getAttribute("aria-expanded") === "true" &&
    event.target instanceof Node &&
    !navigation?.contains(event.target) &&
    !menuButton.contains(event.target)
  ) closeNavigation();
});

const rewrites = {
  professional: {
    label: "Professional tone",
    text: "Unfortunately, I won’t be able to attend today due to an unexpected commitment.",
  },
  friendly: {
    label: "Friendly tone",
    text: "Hey! I won’t be able to make it today. Something came up — hope you understand!",
  },
  casual: {
    label: "Casual tone",
    text: "Hey, can’t make it today. Something came up!",
  },
  polite: {
    label: "Polite tone",
    text: "I’m sorry, but I won’t be able to make it today. I hope you understand.",
  },
};

const toneButtons = [...document.querySelectorAll(".tone-button")];
const rewrittenText = document.querySelector("#rewritten-text");
const selectedTone = document.querySelector("#selected-tone");
const toneMascot = document.querySelector("#demo-owl");
const toneMascots = {
  professional: "/assets/sheet-owl-calm.png",
  friendly: "/assets/sheet-owl-wink.png",
  casual: "/assets/sheet-owl-mug.png",
  polite: "/assets/sheet-owl-greeting.png",
};
const toneOutput = rewrittenText?.closest(".demo-output");
const toneMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const toneOrder = ["professional", "friendly", "casual", "polite"];
let activeTone = toneButtons.find((button) => button.getAttribute("aria-pressed") === "true")?.dataset.tone || "professional";
let toneIsVisible = false;
let toneCycleTimer = 0;

function pauseToneCycle() {
  window.clearTimeout(toneCycleTimer);
  toneCycleTimer = 0;
}

function scheduleToneCycle() {
  pauseToneCycle();
  if (toneMotionPreference.matches || !toneIsVisible || document.visibilityState !== "visible") return;
  toneCycleTimer = window.setTimeout(() => {
    const currentIndex = toneOrder.indexOf(activeTone);
    const nextTone = toneOrder[(currentIndex + 1) % toneOrder.length];
    setTone(nextTone);
  }, 4400);
}

function setTone(tone) {
  const next = rewrites[tone];
  if (!next || !rewrittenText || !selectedTone) return;
  activeTone = tone;
  toneButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.tone === tone));
  });

  rewrittenText.classList.remove("is-changing");
  toneOutput?.classList.remove("is-magic");
  void rewrittenText.offsetWidth;
  rewrittenText.textContent = next.text;
  if (!toneMotionPreference.matches) {
    rewrittenText.classList.add("is-changing");
    toneOutput?.classList.add("is-magic");
    window.setTimeout(() => toneOutput?.classList.remove("is-magic"), 850);
  }
  selectedTone.textContent = next.label;

  if (toneMascot && toneMascots[tone]) {
    toneMascot.src = toneMascots[tone];
    toneMascot.classList.remove("is-changing");
    void toneMascot.offsetWidth;
    if (!toneMotionPreference.matches) toneMascot.classList.add("is-changing");
  }
  scheduleToneCycle();
}

toneButtons.forEach((button) => {
  button.addEventListener("click", () => setTone(button.dataset.tone));
  button.addEventListener("focus", pauseToneCycle);
  button.addEventListener("blur", scheduleToneCycle);
});

const demoSection = document.querySelector("#demo");
if (demoSection && "IntersectionObserver" in window) {
  const toneObserver = new IntersectionObserver(([entry]) => {
    toneIsVisible = entry.isIntersecting;
    if (toneIsVisible) scheduleToneCycle();
    else pauseToneCycle();
  }, { threshold: 0.12 });
  toneObserver.observe(demoSection);
}
document.addEventListener("visibilitychange", scheduleToneCycle);
toneMotionPreference.addEventListener("change", scheduleToneCycle);

const appScenes = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    tagline: "Chat. Share. Connect.",
    iconSvg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.54 15.2L2 22l4.94-1.38A10 10 0 1 0 12 2Zm5.23 14.12c-.22.62-1.27 1.18-1.76 1.25-.45.07-1.02.1-1.65-.1-.38-.12-.87-.28-1.5-.55-2.64-1.14-4.36-3.8-4.49-3.98-.13-.18-1.07-1.43-1.07-2.72 0-1.3.68-1.94.92-2.2.24-.27.53-.33.7-.33h.5c.16 0 .38-.06.6.46.22.53.75 1.83.82 1.96.07.14.11.3.02.48-.09.18-.13.29-.26.45-.13.15-.28.34-.4.46-.13.13-.27.27-.11.53.15.27.68 1.12 1.46 1.82 1 .9 1.85 1.18 2.12 1.31.26.13.42.11.57-.07.16-.18.66-.77.84-1.03.17-.26.35-.22.59-.13.24.09 1.53.72 1.79.85.27.13.44.2.5.31.07.11.07.64-.15 1.26Z"/></svg>',
    interfaceLabel: "WhatsApp chat preview",
    owl: "/assets/owl-whatsapp.png?v=original",
    owlAlt: "Intelly’s WhatsApp-green owl holding a WhatsApp phone",
    tabBg: "#ddf4e8",
    draftSelector: ".whatsapp-compose .compose-draft",
    roughDraft: "hey, i cant come today, something came up",
    polishedDraft: "Hey! I won’t be able to make it today — something unexpected came up.",
  },
  {
    id: "gmail",
    label: "Gmail",
    tagline: "More than mail.",
    iconSvg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4.2-8 5.2-8-5.2V6l8 5.2L20 6v2.2Z"/></svg>',
    interfaceLabel: "Gmail email composer preview",
    owl: "/assets/owl-gmail.png",
    owlAlt: "Intelly’s Gmail-red owl celebrating with hearts",
    tabBg: "#fce8e6",
    draftSelector: ".gmail-draft",
    roughDraft: "hey, ill send them over after lunch",
    polishedDraft: "I’ll send the project notes over right after lunch today.",
  },
  {
    id: "instagram",
    label: "Instagram",
    tagline: "DMs & captions, effortlessly.",
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    interfaceLabel: "Instagram direct message preview",
    owl: "/assets/owl-love.png",
    owlAlt: "Intelly’s smiling owl for the Instagram conversation",
    tabBg: "#f5e7f3",
    draftSelector: ".instagram-compose > span:nth-child(2)",
    roughDraft: "thanks! id love to, lets talk soon",
    polishedDraft: "Thank you so much! I’d love to collaborate — let’s chat soon.",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    tagline: "Connect. Grow.",
    iconSvg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14ZM8.34 10.17H5.67V18h2.67v-7.83ZM7 5.89a1.55 1.55 0 1 0 0 3.1 1.55 1.55 0 0 0 0-3.1Zm11.33 8.18c0-2.66-1.42-4.1-3.32-4.1-1.53 0-2.22.84-2.6 1.43v-1.23H9.75c.03.8 0 7.83 0 7.83h2.66v-4.37c0-.23.02-.47.09-.64.19-.47.62-.95 1.34-.95.95 0 1.33.72 1.33 1.78V18h2.67v-3.93Z"/></svg>',
    interfaceLabel: "LinkedIn messaging preview",
    owl: "/assets/owl-linkedin.png",
    owlAlt: "Intelly’s blue-scarf owl wearing a professional tie",
    tabBg: "#e2f0fa",
    draftSelector: ".linkedin-compose > span",
    roughDraft: "hi, thanks for reaching out. id love to learn more",
    polishedDraft: "Hi Alex, thank you for reaching out — I’d be glad to learn more about the role.",
  },
];

const heroSection = document.querySelector("#hero");
const heroPhone = document.querySelector("#hero-phone");
const appConversation = document.querySelector("#app-conversation");
const platformScreens = [...document.querySelectorAll(".platform-screen")];
const heroOwl = document.querySelector("#hero-owl");
const heroMascot = document.querySelector(".hero-mascot");
const stageNote = document.querySelector("#stage-note");
const stageNoteIcon = document.querySelector("#stage-note-icon");
const stageNoteApp = document.querySelector("#stage-note-app");
const stageNoteDesc = document.querySelector("#stage-note-desc");
const sceneButtons = [...document.querySelectorAll(".scene-tab")];
const sceneTabIndicator = document.querySelector(".scene-tab-indicator");
const heroRewriteBtn = document.querySelector("#hero-rewrite-btn");
const heroKeys = [...document.querySelectorAll(".phone-hero .keyboard .key-row span")];
const sceneToggle = document.querySelector("#scene-toggle");
const sceneToggleLabel = sceneToggle?.querySelector(".scene-toggle-label");
const sceneMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
if (sceneToggle) sceneToggle.hidden = sceneMotionPreference.matches;
let activeSceneIndex = 0;
let sceneTimer = 0;
let scenePaused = false;
let sceneTransitionTimer = 0;
const sceneRewrittenState = new Map();

function updateTabIndicator(scene) {
  if (!sceneTabIndicator) return;
  const activeBtn = sceneButtons.find((btn) => btn.dataset.scene === scene.id);
  if (!activeBtn) return;
  sceneTabIndicator.style.width = `${activeBtn.offsetWidth}px`;
  sceneTabIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
  sceneTabIndicator.style.backgroundColor = scene.tabBg;
}

function syncHeroDraft(scene) {
  const target = document.querySelector(scene.draftSelector);
  const isRewritten = Boolean(sceneRewrittenState.get(scene.id));
  if (target) {
    const text = isRewritten ? scene.polishedDraft : scene.roughDraft;
    target.innerHTML = `${text}<span class="compose-cursor"></span>`;
  }
  if (heroRewriteBtn) {
    heroRewriteBtn.classList.toggle("is-rewritten", isRewritten);
    heroRewriteBtn.innerHTML = isRewritten ? "↺ &nbsp;Original" : "✦ &nbsp;Rewrite";
  }
}

function selectAppScene(sceneId) {
  const nextIndex = appScenes.findIndex((scene) => scene.id === sceneId);
  if (nextIndex < 0 || nextIndex === activeSceneIndex) return;
  const scene = appScenes[nextIndex];
  activeSceneIndex = nextIndex;

  if (heroSection) heroSection.dataset.scene = scene.id;
  updateTabIndicator(scene);

  sceneButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.scene === scene.id));
  });

  const updateScene = () => {
    if (heroPhone) heroPhone.dataset.scene = scene.id;
    if (appConversation) appConversation.setAttribute("aria-label", scene.interfaceLabel);
    platformScreens.forEach((screen) => {
      screen.hidden = screen.dataset.app !== scene.id;
    });
    syncHeroDraft(scene);
    if (stageNoteIcon) stageNoteIcon.innerHTML = scene.iconSvg;
    if (stageNoteApp) stageNoteApp.textContent = scene.label;
    if (stageNoteDesc) stageNoteDesc.textContent = scene.tagline;
    if (heroOwl) {
      heroOwl.src = scene.owl;
      heroOwl.alt = scene.owlAlt;
    }
    if (appConversation) appConversation.classList.remove("is-changing");
    if (heroMascot) heroMascot.classList.remove("is-changing");
    if (stageNote) stageNote.classList.remove("is-changing");
  };

  window.clearTimeout(sceneTransitionTimer);
  if (sceneMotionPreference.matches) {
    updateScene();
    return;
  }
  appConversation?.classList.add("is-changing");
  heroMascot?.classList.add("is-changing");
  stageNote?.classList.add("is-changing");
  sceneTransitionTimer = window.setTimeout(updateScene, 170);
}

heroRewriteBtn?.addEventListener("click", () => {
  const scene = appScenes[activeSceneIndex];
  if (!scene) return;
  sceneRewrittenState.set(scene.id, !sceneRewrittenState.get(scene.id));
  syncHeroDraft(scene);
  startSceneCycle();
});

heroKeys.forEach((key) => {
  key.addEventListener("click", () => {
    key.classList.remove("is-pressed");
    void key.offsetWidth;
    key.classList.add("is-pressed");
    window.setTimeout(() => key.classList.remove("is-pressed"), 140);
  });
});

updateTabIndicator(appScenes[0]);
window.addEventListener("resize", () => updateTabIndicator(appScenes[activeSceneIndex]), { passive: true });

function stopSceneCycle() {
  window.clearInterval(sceneTimer);
  sceneTimer = 0;
}

let warmedSceneOwl = "";
function warmNextSceneOwl() {
  const nextScene = appScenes[(activeSceneIndex + 1) % appScenes.length];
  if (!nextScene || warmedSceneOwl === nextScene.id) return;
  warmedSceneOwl = nextScene.id;
  const image = new Image();
  image.decoding = "async";
  image.src = nextScene.owl;
}

function startSceneCycle() {
  stopSceneCycle();
  if (scenePaused || sceneMotionPreference.matches || document.visibilityState !== "visible" || sceneControls?.contains(document.activeElement)) return;
  warmNextSceneOwl();
  sceneTimer = window.setInterval(() => {
    const next = appScenes[(activeSceneIndex + 1) % appScenes.length];
    selectAppScene(next.id);
    warmedSceneOwl = "";
    warmNextSceneOwl();
  }, 4000);
}

sceneButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectAppScene(button.dataset.scene);
    startSceneCycle();
  });
});

sceneToggle?.addEventListener("click", () => {
  scenePaused = !scenePaused;
  sceneToggle.setAttribute("aria-pressed", String(scenePaused));
  sceneToggle.setAttribute("aria-label", scenePaused ? "Play app preview" : "Pause app preview");
  if (sceneToggleLabel) sceneToggleLabel.textContent = scenePaused ? "Play" : "Pause";
  const icon = sceneToggle.querySelector("[aria-hidden='true']");
  if (icon) icon.textContent = scenePaused ? "▶" : "Ⅱ";
  startSceneCycle();
});

const sceneControls = document.querySelector(".scene-controls");
sceneControls?.addEventListener("focusin", stopSceneCycle);
sceneControls?.addEventListener("focusout", (event) => {
  if (event.relatedTarget instanceof Node && sceneControls.contains(event.relatedTarget)) return;
  startSceneCycle();
});
document.addEventListener("visibilitychange", startSceneCycle);
sceneMotionPreference.addEventListener("change", () => {
  if (sceneToggle) sceneToggle.hidden = sceneMotionPreference.matches;
  startSceneCycle();
});
startSceneCycle();

const form = document.querySelector("#waitlist-form");
const emailInput = document.querySelector("#email");
const emailError = document.querySelector("#email-error");
const formStatus = document.querySelector("#form-status");
const submitButton = document.querySelector("#submit-button");
const successPanel = document.querySelector("#success-panel");

function setEmailError(message) {
  if (!emailInput || !emailError) return;
  emailError.textContent = message;
  emailInput.setAttribute("aria-invalid", message ? "true" : "false");
}

emailInput?.addEventListener("input", () => {
  if (emailInput.getAttribute("aria-invalid") === "true") setEmailError("");
  if (formStatus) formStatus.textContent = "";
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!(form instanceof HTMLFormElement) || !(emailInput instanceof HTMLInputElement)) return;
  if (submitButton?.disabled) return;

  const email = emailInput.value.trim();
  const basicEmailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u;
  if (!email) {
    setEmailError("Enter your email address to join the waitlist.");
    emailInput.focus();
    return;
  }
  if (email.length > 254 || !basicEmailPattern.test(email)) {
    setEmailError("Enter a valid email address, like you@example.com.");
    emailInput.focus();
    return;
  }

  setEmailError("");
  if (formStatus) formStatus.textContent = "Adding you to the list…";
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.setAttribute("aria-busy", "true");
    submitButton.querySelector(".button-label").textContent = "Joining…";
  }

  const data = new FormData(form);
  try {
    const response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: String(data.get("name") || "").trim(),
        email,
      }),
    });
    const result = await response.json().catch(() => ({}));

    if (response.ok && result.stored === true) {
      form.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.setAttribute("tabindex", "-1");
        successPanel.focus();
      }
      return;
    }

    if (response.status === 409) {
      if (formStatus) formStatus.textContent = "This email is already on the waitlist.";
    } else if (response.status === 503) {
      if (formStatus) formStatus.textContent = "The waitlist is not ready to accept sign-ups yet. Please try again later.";
    } else if (response.status === 400 && result.field === "email") {
      setEmailError(result.message || "Enter a valid email address.");
      emailInput.focus();
    } else {
      if (formStatus) formStatus.textContent = "We couldn’t add you right now. Please try again in a moment.";
    }
  } catch {
    if (formStatus) formStatus.textContent = "You appear to be offline. Check your connection and try again.";
  } finally {
    if (submitButton && !form?.hidden) {
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.removeAttribute("aria-busy");
      submitButton.querySelector(".button-label").textContent = "Join the waitlist";
    }
  }
});

document.querySelectorAll(".faq-item").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    document.querySelectorAll(".faq-item[open]").forEach((otherItem) => {
      if (otherItem !== item) otherItem.open = false;
    });
  });
});

document.documentElement.classList.add("has-js");
const siteHeader = document.querySelector(".site-header");
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const staggerContainers = [...document.querySelectorAll("[data-reveal-stagger]")];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(pointer: fine)");
const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
const keyboardStory = document.querySelector("[data-keyboard-story]");
const keyboardPlayground = keyboardStory?.querySelector(".keyboard-playground");
const keyboardStoryWrap = keyboardPlayground?.querySelector(".live-keyboard-wrap");
const keyboardThemeButtons = keyboardPlayground ? [...keyboardPlayground.querySelectorAll("[data-kb-theme]")] : [];
const keyboardStoryThemes = [
  { name: "lavender", label: "Lavender" },
  { name: "ocean", label: "Ocean" },
  { name: "mint", label: "Mint" },
  { name: "midnight", label: "Midnight" },
  { name: "classic", label: "Classic" },
];
let keyboardManualUntilScroll = false;

function updateKeyboardCaption(text) {
  const caption = keyboardPlayground?.querySelector(".live-keyboard-caption");
  const captionText = caption?.querySelector(".live-keyboard-caption-text");
  if (!caption || !captionText || captionText.textContent === text) return;
  caption.classList.remove("is-changing");
  captionText.textContent = text;
  void caption.offsetWidth;
  caption.classList.add("is-changing");
}

function setKeyboardStoryTheme(theme, progress) {
  if (!keyboardPlayground) return;
  if (keyboardPlayground.dataset.keyboardTheme !== theme.name) {
    keyboardPlayground.dataset.keyboardTheme = theme.name;
    keyboardPlayground.querySelector(".live-keyboard")?.setAttribute("aria-label", `Preview of the Intelly keyboard in the ${theme.label.toLowerCase()} colour`);
    const themeStatus = keyboardPlayground.querySelector(".keyboard-theme-status");
    if (themeStatus) themeStatus.textContent = `${theme.label} finish`;
    keyboardThemeButtons.forEach((button) => {
      const selected = button.dataset.kbTheme === theme.name;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }
  updateKeyboardCaption(progress > 0.12 ? `${theme.label} finish` : "A familiar layout, styled your way.");
  keyboardPlayground.style.setProperty("--keyboard-story-progress", String(progress));
}

function clearKeyboardStoryStyles() {
  if (!keyboardPlayground) return;
  keyboardPlayground.removeAttribute("data-scroll-active");
  ["--kb-card-alpha", "--keyboard-story-x", "--keyboard-story-y", "--keyboard-story-tilt", "--keyboard-story-scale", "--keyboard-story-depth", "--keyboard-copy-opacity", "--keyboard-copy-x", "--keyboard-copy-events", "--keyboard-mascot-opacity", "--keyboard-mascot-y", "--keyboard-mascot-scale"].forEach((property) => keyboardPlayground.style.removeProperty(property));
  const caption = keyboardPlayground.querySelector(".live-keyboard-caption");
  if (caption) {
    caption.classList.remove("is-changing");
    const captionText = caption.querySelector(".live-keyboard-caption-text");
    if (captionText) captionText.textContent = "A familiar layout, styled your way.";
  }
}

function updateKeyboardThemeStory() {
  if (!keyboardStory || !keyboardPlayground || !keyboardStoryWrap) return;
  const onMobile = window.matchMedia("(max-width: 760px)").matches;
  if (onMobile || motionPreference.matches || window.innerHeight <= 560) {
    clearKeyboardStoryStyles();
    return;
  }

  const trackRect = keyboardStory.getBoundingClientRect();
  if (trackRect.bottom <= 0 || trackRect.top >= window.innerHeight) {
    clearKeyboardStoryStyles();
    if (!keyboardManualUntilScroll && trackRect.top >= window.innerHeight) {
      keyboardPlayground.dataset.keyboardTheme = "lavender";
      keyboardThemeButtons.forEach((button) => {
        const selected = button.dataset.kbTheme === "lavender";
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
    }
    return;
  }
  if (keyboardManualUntilScroll) return;

  const stickyTop = Number.parseFloat(getComputedStyle(keyboardPlayground).top) || 0;
  const travel = Math.max(1, keyboardStory.offsetHeight - keyboardPlayground.offsetHeight);
  const progress = Math.max(0, Math.min(1, (stickyTop - trackRect.top) / travel));

  // Phase 1 (0 -> 0.25): fade out left copy and center + enlarge the keyboard
  const rawApproach = Math.max(0, Math.min(1, progress / 0.25));
  const approach = 1 - Math.pow(1 - rawApproach, 3);

  // Phase 2 (0.22 -> 1.00): step cleanly through all 5 exact keyboard finishes (no muddy in-between blends)
  const colorProgress = Math.max(0, Math.min(1, (progress - 0.22) / 0.78));
  const themeIndex = Math.min(keyboardStoryThemes.length - 1, Math.floor(colorProgress * keyboardStoryThemes.length));
  setKeyboardStoryTheme(keyboardStoryThemes[themeIndex], progress);

  const keyboardCenter = keyboardStoryWrap.offsetLeft + keyboardStoryWrap.offsetWidth / 2;
  const centerDistance = keyboardPlayground.clientWidth / 2 - keyboardCenter;
  const maxScale = Math.min(1.72, Math.max(1.25, (keyboardPlayground.clientWidth * 0.92) / Math.max(1, keyboardStoryWrap.offsetWidth)));
  const currentScale = 0.95 + approach * (maxScale - 0.95);
  keyboardPlayground.style.setProperty("--kb-card-alpha", Math.max(0, 1 - approach * 1.25).toFixed(3));
  keyboardPlayground.style.setProperty("--keyboard-story-x", `${(centerDistance * approach).toFixed(2)}px`);
  keyboardPlayground.style.setProperty("--keyboard-story-y", `${(28 * approach).toFixed(2)}px`);
  keyboardPlayground.style.setProperty("--keyboard-story-tilt", `${(4 * (1 - approach)).toFixed(2)}deg`);
  keyboardPlayground.style.setProperty("--keyboard-story-scale", currentScale.toFixed(4));
  keyboardPlayground.style.setProperty("--keyboard-story-depth", approach.toFixed(3));

  const copyOpacity = Math.max(0, 1 - approach * 1.18);
  keyboardPlayground.style.setProperty("--keyboard-copy-opacity", copyOpacity.toFixed(3));
  keyboardPlayground.style.setProperty("--keyboard-copy-x", `${(-28 * approach).toFixed(2)}px`);
  keyboardPlayground.style.setProperty("--keyboard-copy-events", copyOpacity < 0.08 ? "none" : "auto");

  const mascotIn = Math.max(0, Math.min(1, (approach - 0.35) / 0.65));
  keyboardPlayground.style.setProperty("--keyboard-mascot-opacity", mascotIn.toFixed(3));
  keyboardPlayground.style.setProperty("--keyboard-mascot-y", `${(16 * (1 - mascotIn)).toFixed(2)}px`);
  keyboardPlayground.style.setProperty("--keyboard-mascot-scale", (0.85 + mascotIn * 0.15).toFixed(3));
  keyboardPlayground.setAttribute("data-scroll-active", "true");
}

staggerContainers.forEach((container) => {
  [...container.children].forEach((child, index) => {
    child.setAttribute("data-reveal", "");
    child.style.setProperty("--reveal-delay", `${Math.min(index, 7) * 75}ms`);
    revealItems.push(child);
  });
});

const parallaxState = new Map(parallaxItems.map((item) => [item, { current: 0, target: 0 }]));
let scrollProgressCurrent = 0;
let scrollProgressTarget = 0;
let parallaxFrame = 0;

function computeParallaxTargets() {
  const viewportHeight = Math.max(window.innerHeight, 1);
  const maxScroll = Math.max(document.documentElement.scrollHeight - viewportHeight, 1);
  scrollProgressTarget = Math.max(0, Math.min(1, window.scrollY / maxScroll));
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 18);
  updateKeyboardThemeStory();

  parallaxItems.forEach((item) => {
    const state = parallaxState.get(item);
    if (!state) return;
    if (motionPreference.matches) {
      state.target = 0;
      return;
    }
    const rect = item.getBoundingClientRect();
    const progress = (rect.top + rect.height / 2 - viewportHeight / 2) / (viewportHeight / 2);
    const distance = Number(item.dataset.parallax) || 18;
    state.target = Math.max(-1, Math.min(1, progress)) * distance;
  });
}

function tickScrollMotion() {
  parallaxFrame = 0;
  computeParallaxTargets();

  let needsMoreFrames = false;
  const ease = motionPreference.matches ? 1 : 0.14;

  scrollProgressCurrent += (scrollProgressTarget - scrollProgressCurrent) * ease;
  if (Math.abs(scrollProgressTarget - scrollProgressCurrent) > 0.0005) {
    needsMoreFrames = true;
  } else {
    scrollProgressCurrent = scrollProgressTarget;
  }
  document.documentElement.style.setProperty("--scroll-progress", scrollProgressCurrent.toFixed(4));

  parallaxState.forEach((state, item) => {
    state.current += (state.target - state.current) * ease;
    if (Math.abs(state.target - state.current) > 0.08) {
      needsMoreFrames = true;
    } else {
      state.current = state.target;
    }
    item.style.setProperty("--parallax-y", `${state.current.toFixed(2)}px`);
  });

  if (needsMoreFrames && !motionPreference.matches) {
    parallaxFrame = window.requestAnimationFrame(tickScrollMotion);
  }
}

function scheduleScrollMotion() {
  if (parallaxFrame) return;
  parallaxFrame = window.requestAnimationFrame(tickScrollMotion);
}

window.addEventListener("scroll", () => {
  keyboardManualUntilScroll = false;
  updateKeyboardThemeStory();
  scheduleScrollMotion();
}, { passive: true });
window.addEventListener("resize", () => {
  updateKeyboardThemeStory();
  scheduleScrollMotion();
}, { passive: true });
motionPreference.addEventListener("change", scheduleScrollMotion);
scheduleScrollMotion();

function bindPointerDepth(stage) {
  if (!stage || !finePointer.matches) return;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  const animate = () => {
    frame = 0;
    if (motionPreference.matches) {
      stage.style.setProperty("--pointer-x", "0");
      stage.style.setProperty("--pointer-y", "0");
      return;
    }
    currentX += (targetX - currentX) * 0.1;
    currentY += (targetY - currentY) * 0.1;
    stage.style.setProperty("--pointer-x", currentX.toFixed(3));
    stage.style.setProperty("--pointer-y", currentY.toFixed(3));
    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      frame = window.requestAnimationFrame(animate);
    }
  };

  stage.addEventListener("pointermove", (event) => {
    if (motionPreference.matches || event.pointerType !== "mouse") return;
    const rect = stage.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    if (!frame) frame = window.requestAnimationFrame(animate);
  }, { passive: true });

  stage.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
    if (!frame) frame = window.requestAnimationFrame(animate);
  });
}

bindPointerDepth(document.querySelector(".hero-stage"));
bindPointerDepth(document.querySelector(".how-visual"));

if (finePointer.matches) {
  document.querySelectorAll(".feature").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (motionPreference.matches || event.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    }, { passive: true });
  });

  document.querySelectorAll(".hero-actions .button, .form-submit").forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      if (motionPreference.matches || event.pointerType !== "mouse") return;
      const rect = btn.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) * 0.14;
      const dy = (event.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }, { passive: true });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

const sdRoot = document.querySelector("#second-draft");
const sdOutput = document.querySelector("#sd-output");
const sdDraftEl = document.querySelector("#sd-draft");
const sdReplay = document.querySelector("#sd-replay");

if (sdRoot && sdOutput && sdDraftEl && sdReplay) {
  const lead = "Write messages that feel";
  const first = "fast";
  const second = "calm";
  const last = "yours";
  let runToken = { off: false };

  const sdWait = (ms, sig) => new Promise((resolve, reject) => {
    const id = window.setTimeout(() => (sig.off ? reject(new Error("off")) : resolve()), ms);
    if (sig.off) {
      window.clearTimeout(id);
      reject(new Error("off"));
    }
  });

  const sdPace = (ch, prev) => {
    let ms = 55 + Math.random() * 55;
    if (prev === " ") ms += 40 + Math.random() * 60;
    if (/[,.—]/.test(prev)) ms += 220;
    if (ch === " ") ms *= 0.7;
    return ms;
  };

  const escapeHtml = (str) => str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const renderDraft = (segs, selected, typing, flourish, done) => {
    let html = "";
    segs.forEach((seg, index) => {
      const isLast = index === segs.length - 1;
      const sel = isLast ? Math.min(selected, seg.text.length) : 0;
      const head = escapeHtml(seg.text.slice(0, seg.text.length - sel));
      const tail = escapeHtml(seg.text.slice(seg.text.length - sel));

      if (seg.kind === "struck") {
        html += `<span class="sd__struck">${escapeHtml(seg.text)}<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 13 C 22 10, 40 12, 60 9 S 88 8, 98 6" /></svg></span>`;
      } else if (seg.kind === "final") {
        const flourishSvg = flourish
          ? '<svg viewBox="0 0 120 24" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9 C 30 15, 70 15, 104 8 C 112 6, 117 5, 116 10 C 114 16, 96 18, 84 15" /></svg>'
          : "";
        html += `<span class="sd__final">${escapeHtml(seg.text)}${flourishSvg}</span>`;
      } else {
        html += `<span>${head}${tail ? `<span class="sd__sel">${tail}</span>` : ""}</span>`;
      }
    });
    const caretAttrs = `${typing ? ' data-typing="true"' : ""}${done ? ' data-done="true"' : ""}`;
    sdOutput.innerHTML = `${html}<span class="sd__caret"${caretAttrs}></span>`;
  };

  const runSecondDraft = async () => {
    runToken.off = true;
    const sig = { off: false };
    runToken = sig;

    if (motionPreference.matches) {
      sdDraftEl.textContent = "Draft 3 of 3";
      sdReplay.disabled = false;
      renderDraft([
        { text: `${lead} `, kind: "plain" },
        { text: second, kind: "struck" },
        { text: " ", kind: "plain" },
        { text: last, kind: "final" },
        { text: ".", kind: "plain" },
      ], 0, false, true, true);
      return;
    }

    const doc = [];
    let selected = 0;
    let typing = false;
    let flourish = false;
    let done = false;
    sdDraftEl.textContent = "Draft 1 of 3";
    sdReplay.disabled = true;
    renderDraft(doc, selected, typing, flourish, done);

    const typeText = async (text, kind = "plain", slow = 1) => {
      typing = true;
      if (!doc.length || doc[doc.length - 1].kind !== kind) doc.push({ text: "", kind });
      const seg = doc[doc.length - 1];
      for (let i = 0; i < text.length; i++) {
        await sdWait(sdPace(text[i], i ? text[i - 1] : seg.text.slice(-1) || " ") * slow, sig);
        seg.text += text[i];
        renderDraft(doc, selected, typing, flourish, done);
      }
      typing = false;
      renderDraft(doc, selected, typing, flourish, done);
    };

    try {
      await sdWait(450, sig);
      await typeText(`${lead} `);
      await typeText(first);
      await sdWait(850, sig);

      for (let k = 1; k <= first.length; k++) {
        await sdWait(70, sig);
        selected = k;
        renderDraft(doc, selected, typing, flourish, done);
      }
      await sdWait(360, sig);

      doc[doc.length - 1].text = doc[doc.length - 1].text.slice(0, -first.length);
      selected = 0;
      sdDraftEl.textContent = "Draft 2 of 3";
      renderDraft(doc, selected, typing, flourish, done);
      await sdWait(600, sig);

      doc.push({ text: "", kind: "plain" });
      await typeText(second, "plain");
      await sdWait(950, sig);

      doc[doc.length - 1].kind = "struck";
      sdDraftEl.textContent = "Draft 3 of 3";
      renderDraft(doc, selected, typing, flourish, done);
      await sdWait(650, sig);

      await typeText(" ");
      await typeText(last, "final", 1.7);
      await typeText(".");
      await sdWait(240, sig);

      flourish = true;
      done = true;
      sdReplay.disabled = false;
      renderDraft(doc, selected, typing, flourish, done);
    } catch {
      /* cancelled */
    }
  };

  let sdStarted = false;
  if (!("IntersectionObserver" in window) || motionPreference.matches) {
    sdStarted = true;
    runSecondDraft();
  } else {
    const sdObserver = new IntersectionObserver((entries, observer) => {
      if (!entries[0]?.isIntersecting || sdStarted) return;
      sdStarted = true;
      observer.disconnect();
      runSecondDraft();
    }, { threshold: 0.4 });
    sdObserver.observe(sdRoot);
  }

  sdReplay.addEventListener("click", () => {
    runSecondDraft();
  });
}

const envStage = document.querySelector("#env-stage");
const envRibbon = document.querySelector("#env-ribbon");
const envBow = envRibbon?.querySelector(".env-bow");
const envFlapLayer = document.querySelector(".env-flap-layer");
const envFlap = document.querySelector("#env-flap");
const envCardSlot = document.querySelector("#env-card-slot");
const envBack = document.querySelector(".env-back");
const envFront = document.querySelector(".env-front");
const envShadow = document.querySelector(".env-shadow");
const envCue = document.querySelector("#env-cue");
const envSkip = document.querySelector("#env-skip");
const envReplay = document.querySelector("#env-replay");

if (envStage && envFlap && envCardSlot) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (a, b, v) => {
    const t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  let envFrame = 0;

  const renderEnvelope = () => {
    envFrame = 0;
    const rect = envStage.getBoundingClientRect();
    const travel = Math.max(1, envStage.offsetHeight - window.innerHeight);
    const raw = clamp01(-rect.top / travel);
    const p = motionPreference.matches ? 1 : raw;

    const ribbonOut = smoothstep(0.04, 0.32, p);
    const flapOpen = smoothstep(0.24, 0.56, p);
    const extract = smoothstep(0.48, 0.88, p);
    const envFade = 1 - smoothstep(0.54, 0.86, p);

    if (envRibbon) {
      envRibbon.style.transform = `translate3d(${(-130 * ribbonOut).toFixed(1)}%, ${(32 * ribbonOut).toFixed(1)}px, 0) rotate(${(-10 * ribbonOut).toFixed(1)}deg)`;
      envRibbon.style.opacity = String(1 - smoothstep(0.18, 0.34, p));
    }
    if (envBow) {
      envBow.style.transform = `translate(-50%, -50%) scale(${(1 + 0.14 * Math.sin(ribbonOut * Math.PI)).toFixed(3)}) rotate(${(-24 * ribbonOut).toFixed(1)}deg)`;
    }

    envFlap.style.transform = `rotateX(${(-178 * flapOpen).toFixed(1)}deg)`;
    if (envFlapLayer) {
      envFlapLayer.style.zIndex = flapOpen < 0.5 ? "6" : "1";
      envFlapLayer.style.transform = `translate3d(0, ${(130 * extract).toFixed(1)}px, 0)`;
      envFlapLayer.style.opacity = String(envFade);
    }

    const cardY = 44 * (1 - extract) - 24 * Math.sin(extract * Math.PI);
    const cardScale = 0.88 + 0.12 * extract;
    envCardSlot.style.transform = `translate3d(0, ${cardY.toFixed(1)}px, 0) scale(${cardScale.toFixed(3)})`;
    envCardSlot.style.zIndex = extract > 0.42 ? "8" : "2";

    const envDrop = `translate3d(0, ${(130 * extract).toFixed(1)}px, 0)`;
    if (envBack) {
      envBack.style.transform = envDrop;
      envBack.style.opacity = String(envFade);
    }
    if (envFront) {
      envFront.style.transform = envDrop;
      envFront.style.opacity = String(envFade);
    }
    if (envShadow) {
      envShadow.style.transform = `translate3d(0, ${(140 * extract).toFixed(1)}px, 0) scale(${(1 - 0.15 * extract).toFixed(3)})`;
      envShadow.style.opacity = String(envFade);
    }

    const isComplete = p >= 0.9;
    envStage.dataset.open = String(isComplete);
    if (envCue) envCue.style.opacity = String(1 - smoothstep(0.05, 0.3, p));
    if (envSkip) envSkip.hidden = isComplete;
    if (envReplay) envReplay.hidden = !isComplete;
  };

  const scheduleEnvelope = () => {
    if (!envFrame) envFrame = window.requestAnimationFrame(renderEnvelope);
  };

  const scrollToEnvelope = (targetProgress) => {
    const stageTop = envStage.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(1, envStage.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: stageTop + travel * targetProgress,
      behavior: motionPreference.matches ? "instant" : "smooth",
    });
  };

  envSkip?.addEventListener("click", () => scrollToEnvelope(0.95));
  envReplay?.addEventListener("click", () => scrollToEnvelope(0));
  document.querySelectorAll('a[href="#waitlist"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      scrollToEnvelope(0.95);
    });
  });

  window.addEventListener("scroll", scheduleEnvelope, { passive: true });
  window.addEventListener("resize", scheduleEnvelope, { passive: true });
  motionPreference.addEventListener("change", scheduleEnvelope);
  renderEnvelope();
}

const fgfRoot = document.querySelector("#site-footer");
const fgfArt = document.querySelector("#fgf-art");
const fgfImg = document.querySelector("#fgf-img");
const fgfLogo = document.querySelector("#fgf-logo");
const fgfWord = document.querySelector("#fgf-word");
const fgfFilter = document.querySelector("#fgf-mist");

if (fgfRoot && fgfArt && fgfImg) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pupils = [...fgfArt.querySelectorAll(".fgf-pupil")];
  const clamp = (value) => Math.max(-1, Math.min(1, value));
  const lookAt = (clientX, clientY) => {
    if (reduceMotion.matches) return;
    pupils.forEach((pupil) => {
      const eye = pupil.closest(".fgf-eye")?.getBoundingClientRect();
      if (!eye) return;
      const x = clamp((clientX - (eye.left + eye.width / 2)) / (eye.width * 1.6));
      const y = clamp((clientY - (eye.top + eye.height / 2)) / (eye.height * 1.6));
      pupil.style.setProperty("--gaze-x", `${(x * 18).toFixed(1)}%`);
      pupil.style.setProperty("--gaze-y", `${(y * 18).toFixed(1)}%`);
    });
  };
  const resetGaze = () => {
    pupils.forEach((pupil) => {
      pupil.style.setProperty("--gaze-x", "0%");
      pupil.style.setProperty("--gaze-y", "0%");
    });
  };
  const moveOwl = (event) => {
    if (reduceMotion.matches || !["mouse", "touch", "pen"].includes(event.pointerType)) return;
    const rect = fgfRoot.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    lookAt(event.clientX, event.clientY);
  };
  const moveTouchOwl = (event) => {
    if (reduceMotion.matches) return;
    const rect = fgfRoot.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const touch = event.touches?.[0];
    if (touch) lookAt(touch.clientX, touch.clientY);
  };
  let reactionTimer = 0;
  const react = () => {
    window.clearTimeout(reactionTimer);
    fgfArt.dataset.reacting = "true";
    reactionTimer = window.setTimeout(() => delete fgfArt.dataset.reacting, 760);
  };
  fgfRoot.addEventListener("pointermove", moveOwl, { passive: true });
  fgfRoot.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") resetGaze();
  }, { passive: true });
  fgfRoot.addEventListener("touchstart", moveTouchOwl, { passive: true });
  fgfRoot.addEventListener("touchmove", moveTouchOwl, { passive: true });
  fgfArt.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse") lookAt(event.clientX, event.clientY);
  }, { passive: true });
  fgfArt.addEventListener("click", react);
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) resetGaze();
  });
}
if (fgfLogo && fgfWord && fgfFilter) {
  const push = fgfFilter.querySelector("feDisplacementMap");
  const blur = fgfFilter.querySelector("feGaussianBlur");
  const mix = fgfFilter.querySelector("feComposite");
  let amount = 0;
  let goal = 0;
  let holdUntil = 0;
  let mistFrame = 0;
  let lastMist = 0;

  const paintMist = () => {
    if (amount <= 0.001) {
      fgfWord.style.filter = "";
      fgfWord.style.opacity = "";
      return;
    }
    const a = amount * amount * (3 - 2 * amount);
    const fontSize = parseFloat(getComputedStyle(fgfWord).fontSize) || 64;
    const unit = fontSize / 76;
    push?.setAttribute("scale", (24 * a * unit).toFixed(2));
    blur?.setAttribute("stdDeviation", (4.4 * a * unit).toFixed(2));
    mix?.setAttribute("k1", (1.6 * a).toFixed(3));
    mix?.setAttribute("k2", (1 - 0.96 * a).toFixed(3));
    fgfWord.style.filter = "url(#fgf-mist)";
    fgfWord.style.opacity = (1 - 0.5 * a).toFixed(3);
  };

  const stepMist = (now) => {
    const dt = Math.min(50, now - lastMist);
    lastMist = now;
    if (goal === 1 && amount >= 1 && now >= holdUntil) goal = 0;
    amount = goal === 1 ? Math.min(1, amount + dt / 500) : Math.max(0, amount - dt / 600);
    paintMist();
    mistFrame = amount > 0 || goal === 1 ? window.requestAnimationFrame(stepMist) : 0;
  };

  const triggerMist = () => {
    if (motionPreference.matches) return;
    goal = 1;
    holdUntil = performance.now() + 1300;
    if (!mistFrame) {
      lastMist = performance.now();
      mistFrame = window.requestAnimationFrame(stepMist);
    }
  };

  fgfLogo.addEventListener("pointerenter", triggerMist);
  fgfLogo.addEventListener("focus", triggerMist);
}

const themeCord = document.querySelector("#theme-cord");
const cordHint = themeCord?.querySelector(".cord-hint");
const THEME_KEY = "intelly-theme";

function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (themeCord) {
    themeCord.setAttribute("aria-pressed", String(dark));
    themeCord.setAttribute("aria-label", dark ? "Pull cord to switch to light mode" : "Pull cord to switch to dark mode");
  }
  if (cordHint) cordHint.textContent = dark ? "Light" : "Dark";
}

try {
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === "dark") applyTheme(true);
  else applyTheme(false);
} catch {
  applyTheme(false);
}

function toggleTheme() {
  const nextDark = document.documentElement.dataset.theme !== "dark";
  applyTheme(nextDark);
  try {
    window.localStorage.setItem(THEME_KEY, nextDark ? "dark" : "light");
  } catch {
    /* ignore storage errors */
  }
}

if (themeCord) {
  let startY = 0;
  let dragging = false;
  let pullDistance = 0;
  let snappedDuringDrag = false;

  const releaseCord = () => {
    if (!dragging) return;
    dragging = false;
    themeCord.classList.remove("is-dragging");
    themeCord.classList.add("is-bouncing");
    themeCord.style.setProperty("--pull-y", "0px");
    if (!snappedDuringDrag && pullDistance >= 24) toggleTheme();
    window.setTimeout(() => themeCord.classList.remove("is-bouncing"), 420);
  };

  themeCord.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    startY = event.clientY;
    pullDistance = 0;
    dragging = true;
    snappedDuringDrag = false;
    themeCord.classList.add("is-dragging");
    themeCord.setPointerCapture?.(event.pointerId);
  });

  themeCord.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const dy = Math.max(0, event.clientY - startY);
    pullDistance = Math.min(72, dy * 0.72);
    themeCord.style.setProperty("--pull-y", `${pullDistance.toFixed(1)}px`);
    if (!snappedDuringDrag && pullDistance >= 44) {
      snappedDuringDrag = true;
      toggleTheme();
    }
  });

  themeCord.addEventListener("pointerup", releaseCord);
  themeCord.addEventListener("pointercancel", releaseCord);

  themeCord.addEventListener("click", () => {
    if (pullDistance >= 6) return;
    themeCord.style.setProperty("--pull-y", "32px");
    toggleTheme();
    window.setTimeout(() => {
      themeCord.style.setProperty("--pull-y", "0px");
    }, 150);
  });
}

const dealSection = document.querySelector("#features");
const dealSticky = document.querySelector("#deal-sticky");
const dealLight = document.querySelector("#deal-light");
const dealCards = [...document.querySelectorAll("[data-deal-card]")];

if (dealSection && dealSticky && dealCards.length) {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const n = dealCards.length;
  let raf = 0;
  let then = performance.now();
  let P = -1;
  let W = 0;
  let H = 0;
  let size = { w: 0, h: 0 };
  let grid = [];
  let overflow = 0;
  let side = [];
  let box = { x: 0, y: 0, w: 0, h: 0 };
  const glow = { x: 0, y: 0, tx: 0, ty: 0 };
  let running = false;
  let visible = true;

  const layoutDeal = () => {
    W = dealSticky.clientWidth;
    H = dealSticky.clientHeight;
    const phone = W < 640;
    if (phone) {
      overflow = 0;
      size = { w: 0, h: 0 };
      dealSection.style.height = "auto";
      dealSticky.style.perspective = "none";
      dealCards.forEach((el) => {
        el.style.removeProperty("width");
        el.style.removeProperty("height");
        el.style.removeProperty("margin");
        el.style.removeProperty("transform");
        el.style.removeProperty("visibility");
        el.style.removeProperty("--fill");
      });
      return;
    }
    const cols = phone ? 1 : W < 1024 ? 2 : 4;
    const rows = Math.ceil(n / cols);
    const aspect = phone ? 0.68 : cols === 2 ? 0.72 : 1.02;
    const gap = phone ? 14 : Math.min(20, Math.max(12, W * 0.014));
    const headroom = phone ? 0.06 : 0.08;
    const footroom = phone ? 0.06 : 0.08;
    const availW = Math.min(W * 0.92, 1180);
    const availH = H * (1 - headroom - footroom);
    const w = phone
      ? Math.min(availW, 420)
      : cols === 2
        ? Math.min((availW - gap) / 2, 380)
        : Math.min((availW - gap * 3) / 4, 285);
    const cardH = Math.max(phone ? 235 : cols === 2 ? 230 : 255, Math.min(w * aspect, phone ? 280 : 340));
    size = { w, h: cardH };
    const totalW = cols * w + (cols - 1) * gap;
    const totalH = rows * size.h + (rows - 1) * gap;
    overflow = Math.max(0, totalH - availH);
    const top = H * headroom + Math.max(0, (availH - totalH) / 2) - H / 2;

    side = dealCards.map((_, i) => (cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1));
    grid = dealCards.map((_, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      return {
        x: -totalW / 2 + c * (w + gap) + w / 2,
        y: top + r * (size.h + gap) + size.h / 2,
      };
    });
    box = { x: -totalW / 2, y: top, w: totalW, h: totalH };

    dealCards.forEach((el) => {
      el.style.width = `${w}px`;
      el.style.height = `${size.h}px`;
      el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
    });
    dealSticky.style.perspective = `${Math.max(900, W * 1.1)}px`;
    dealSection.style.height = `calc(3.1 * 100svh + ${Math.round(overflow * 1.5)}px)`;
  };

  const frameDeal = (now) => {
    if (W < 640) {
      running = false;
      return;
    }
    const dt = Math.min(0.05, (now - then) / 1000);
    then = now;
    const reduced = motionPreference.matches;
    const rect = dealSection.getBoundingClientRect();
    const target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
    P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
    dealSticky.style.setProperty("--p", P.toFixed(4));

    const START = 0.04;
    const FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.28) : 0.76;
    const STEP = FLIGHT * 0.28;
    const pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
    const pan = overflow * smooth(pt);
    dealSticky.style.setProperty("--pan", pan.toFixed(1));

    let landed = 0;
    dealCards.forEach((el, i) => {
      const g = { x: grid[i].x, y: grid[i].y - pan };
      const s = side[i];
      const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
      const t = clamp(run);
      const e = 1 - (1 - t) ** 1.45;
      const u = 1 - e;
      const from = { x: g.x + s * W * 0.2, y: H / 2 + size.h * 0.75 + H * 0.08 };
      const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
      const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
      const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
      const z = Math.sin(Math.PI * t) * 140;
      const v = (1 - t) ** 1.5;
      const rx = 28 * v;
      const ry = -s * 62 * v ** 1.3;
      const rz = -s * 58 * v ** 1.2;

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
      el.style.visibility = t <= 0 ? "hidden" : "visible";
      const fill = reduced ? 0 : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)));
      el.style.setProperty("--fill", fill.toFixed(3));
      landed += smooth(clamp((t - 0.6) / 0.4)) / n;
    });
    dealSticky.style.setProperty("--form", landed.toFixed(3));

    const k = 1 - Math.exp(-dt * 6);
    glow.x += (glow.tx - glow.x) * k;
    glow.y += (glow.ty - glow.y) * k;
    if (dealLight) {
      dealLight.style.setProperty("--gx", `${(W / 2 + glow.x).toFixed(1)}px`);
      dealLight.style.setProperty("--gy", `${(H / 2 + glow.y).toFixed(1)}px`);
    }

    const moving = Math.abs(target - P) > 1e-4 || Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
    if (visible && moving) raf = window.requestAnimationFrame(frameDeal);
    else running = false;
  };

  const wakeDeal = () => {
    if (running || !visible) return;
    running = true;
    then = performance.now();
    raf = window.requestAnimationFrame(frameDeal);
  };

  if ("IntersectionObserver" in window) {
    const dealObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      wakeDeal();
    }, { rootMargin: "120px" });
    dealObserver.observe(dealSection);
    const mobileCardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-mobile-visible");
          mobileCardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    dealCards.forEach((card) => mobileCardObserver.observe(card));
  } else {
    dealCards.forEach((card) => card.classList.add("is-mobile-visible"));
  }

  window.addEventListener("scroll", wakeDeal, { passive: true });
  layoutDeal();
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => {
      layoutDeal();
      wakeDeal();
    });
    ro.observe(dealSticky);
  } else {
    window.addEventListener("resize", () => {
      layoutDeal();
      wakeDeal();
    }, { passive: true });
  }

  dealSticky.addEventListener("pointermove", (event) => {
    const b = dealSticky.getBoundingClientRect();
    glow.tx = event.clientX - b.left - b.width / 2;
    glow.ty = event.clientY - b.top - b.height / 2;
    wakeDeal();
  }, { passive: true });

  dealSticky.addEventListener("pointerleave", () => {
    glow.tx = 0;
    glow.ty = box.y + box.h / 2;
    wakeDeal();
  });

  wakeDeal();
}

const voiceStory = document.querySelector("#voice-story");
const voiceStoryStatus = document.querySelector("#voice-story-status");
const voiceStorySource = document.querySelector("#voice-story-source");
const voiceStoryResult = document.querySelector("#voice-story-result");
const voiceStoryTimer = document.querySelector("#voice-note-time");
const voiceStoryReplay = document.querySelector("#voice-story-replay");

if (voiceStory && voiceStoryStatus && voiceStorySource && voiceStoryResult) {
  const sourceLine = "“Hey, I’m running late. I’ll be there in a few minutes.”";
  const resultLine = "Hi Maya, I’m running a little late, but I’ll be there soon. Thanks for waiting!";
  const timers = [];
  let hasAutoPlayed = false;
  const voiceEndAt = 2800;
  const rewriteReadyAt = voiceEndAt + 750;

  const clearVoiceTimers = () => timers.splice(0).forEach((timer) => window.clearTimeout(timer));
  const scheduleVoiceStep = (callback, delay) => timers.push(window.setTimeout(callback, delay * (motionPreference.matches ? .14 : 1)));

  const finishVoiceStory = () => {
    voiceStory.classList.remove("is-polishing");
    voiceStory.classList.add("is-complete");
    voiceStoryStatus.textContent = "Ready to send";
    voiceStoryResult.textContent = resultLine;
  };

  const playVoiceStory = () => {
    clearVoiceTimers();
    voiceStory.classList.remove("has-started", "is-transcribed", "is-polishing", "is-complete");
    voiceStory.classList.add("has-started", "is-listening");
    voiceStoryStatus.textContent = "Listening to a quick voice note…";
    voiceStorySource.textContent = "Listening…";
    voiceStoryResult.textContent = "Your words, made clearer and ready to send.";
    if (voiceStoryTimer) voiceStoryTimer.textContent = "0:00";

    scheduleVoiceStep(() => { if (voiceStoryTimer) voiceStoryTimer.textContent = "0:01"; }, 1000);
    scheduleVoiceStep(() => { if (voiceStoryTimer) voiceStoryTimer.textContent = "0:02"; }, 2000);

    scheduleVoiceStep(() => {
      voiceStory.classList.remove("is-listening");
      voiceStory.classList.add("is-transcribed");
      voiceStoryStatus.textContent = "Voice note captured";
      voiceStorySource.textContent = sourceLine;
      if (voiceStoryTimer) voiceStoryTimer.textContent = "0:03";
    }, voiceEndAt);

    scheduleVoiceStep(() => {
      voiceStory.classList.add("is-polishing");
      voiceStoryStatus.textContent = "Intelly is finding the right words…";
    }, voiceEndAt + 220);

    scheduleVoiceStep(() => {
      finishVoiceStory();
    }, rewriteReadyAt);
  };

  voiceStoryReplay?.addEventListener("click", () => {
    hasAutoPlayed = true;
    playVoiceStory();
  });

  if ("IntersectionObserver" in window) {
    const voiceObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (hasAutoPlayed) return;
      hasAutoPlayed = true;
      playVoiceStory();
    }, { threshold: .22, rootMargin: "0px 0px -8% 0px" });
    voiceObserver.observe(voiceStory);
  } else {
    hasAutoPlayed = true;
    playVoiceStory();
  }
}

if (keyboardPlayground) {
  const themeNames = { lavender: "Lavender", ocean: "Ocean", mint: "Mint", midnight: "Midnight", classic: "Classic" };
  const themeStatus = keyboardPlayground.querySelector(".keyboard-theme-status");
  const themeButtons = keyboardThemeButtons;

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const theme = button.dataset.kbTheme;
      if (!themeNames[theme]) return;
      keyboardManualUntilScroll = true;
      clearKeyboardStoryStyles();
      keyboardPlayground.dataset.keyboardTheme = theme;
      updateKeyboardCaption(`${themeNames[theme]} finish`);
      themeButtons.forEach((option) => {
        const selected = option === button;
        option.classList.toggle("is-selected", selected);
        option.setAttribute("aria-pressed", String(selected));
      });
      if (themeStatus) themeStatus.textContent = `${themeNames[theme]} theme selected`;
    });
  });
}

if (motionPreference.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
}
