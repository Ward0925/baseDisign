export const BACKGROUND_STORAGE_KEY = "basedesign-background";
export const DEFAULT_BACKGROUND_COLOR = "#e6eaee";
export const MAX_BACKGROUND_IMAGE_BYTES = 2 * 1024 * 1024;

export type BackgroundMode = "default" | "image" | "color";

export type BackgroundState = {
  mode: BackgroundMode;
  color: string;
  image: string | null;
};

export const DEFAULT_BACKGROUND: BackgroundState = {
  mode: "default",
  color: DEFAULT_BACKGROUND_COLOR,
  image: null,
};

export function isBackgroundMode(value: string): value is BackgroundMode {
  return value === "default" || value === "image" || value === "color";
}

export function isHexColor(value: string): boolean {
  return /^#([0-9a-fA-F]{6})$/.test(value);
}

export function getStoredBackground(): BackgroundState {
  try {
    const raw = localStorage.getItem(BACKGROUND_STORAGE_KEY);
    if (!raw) return DEFAULT_BACKGROUND;
    const parsed = JSON.parse(raw) as Partial<BackgroundState>;
    const mode = typeof parsed.mode === "string" && isBackgroundMode(parsed.mode)
      ? parsed.mode
      : "default";
    const color = typeof parsed.color === "string" && isHexColor(parsed.color)
      ? parsed.color.toLowerCase()
      : DEFAULT_BACKGROUND_COLOR;
    const image = typeof parsed.image === "string" && parsed.image.startsWith("data:image/")
      ? parsed.image
      : null;
    if (mode === "image" && !image) {
      return { mode: "default", color, image: null };
    }
    return { mode, color, image };
  } catch {
    return DEFAULT_BACKGROUND;
  }
}

export function persistBackground(state: BackgroundState) {
  try {
    localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures and still apply the background for this session.
  }
}

export function applyBackground(state: BackgroundState) {
  const body = document.body;
  if (state.mode === "color") {
    body.style.backgroundColor = state.color;
    body.style.backgroundImage = "none";
    return;
  }
  if (state.mode === "image" && state.image) {
    body.style.backgroundColor = DEFAULT_BACKGROUND_COLOR;
    body.style.backgroundImage = `url("${state.image}")`;
    body.style.backgroundPosition = "center";
    body.style.backgroundRepeat = "no-repeat";
    body.style.backgroundSize = "cover";
    body.style.backgroundAttachment = "fixed";
    return;
  }
  body.style.backgroundColor = "";
  body.style.backgroundImage = "";
  body.style.backgroundPosition = "";
  body.style.backgroundRepeat = "";
  body.style.backgroundSize = "";
  body.style.backgroundAttachment = "";
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("請選擇圖片檔"));
      return;
    }
    if (file.size > MAX_BACKGROUND_IMAGE_BYTES) {
      reject(new Error("圖片需小於 2MB"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }
      reject(new Error("無法讀取圖片"));
    };
    reader.onerror = () => reject(new Error("無法讀取圖片"));
    reader.readAsDataURL(file);
  });
}
