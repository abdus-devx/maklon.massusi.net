const ANALYTICS_ENDPOINT = "https://www.massusi.net/api/analytics/collect";

const VISITOR_KEY = "massusi_visitor_id";
const SESSION_KEY = "massusi_session_id";

function createId() {
  return crypto.randomUUID();
}

function getStoredId(key, storage) {
  try {
    let id = storage.getItem(key);

    if (!id) {
      id = createId();
      storage.setItem(key, id);
    }

    return id;
  } catch {
    return createId();
  }
}

function getDeviceType() {
  const width = window.innerWidth;

  if (width <= 767) return "mobile";
  if (width <= 1024) return "tablet";

  return "desktop";
}

function getBrowser() {
  const ua = navigator.userAgent;

  if (/Edg\//.test(ua)) return "edge";
  if (/OPR\//.test(ua)) return "opera";
  if (/Firefox\//.test(ua)) return "firefox";
  if (/Chrome\//.test(ua)) return "chrome";
  if (/Safari\//.test(ua)) return "safari";

  return "other";
}

async function trackPageView() {
  const payload = {
    event_name: "page_view",
    page_path: window.location.pathname,
    article_slug: null,
    visitor_id: getStoredId(VISITOR_KEY, localStorage),
    session_id: getStoredId(SESSION_KEY, sessionStorage),
    referrer: document.referrer || null,
    device_type: getDeviceType(),
    browser: getBrowser(),
  };

  try {
    await fetch(ANALYTICS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      keepalive: true,
    });
  } catch (error) {
    console.warn("Analytics tracking failed:", error);
  }
}

trackPageView();
