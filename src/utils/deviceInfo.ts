export type DeviceInfo = {
  os: string;
  browser: string;
  device: "Mobile" | "Desktop";
};

export function getDeviceInfo(): DeviceInfo {
  const userAgent = navigator.userAgent;
  const platform = navigator.platform;

  let os = "Unknown OS";
  if (/Win/.test(platform)) os = "Windows";
  else if (/Mac/.test(platform)) os = "MacOS";
  else if (/Linux/.test(platform)) os = "Linux";
  else if (/iPhone|iPad|iPod/.test(platform)) os = "iOS";
  else if (/Android/.test(userAgent)) os = "Android";

  let browser = "Unknown Browser";
  if (/Chrome/.test(userAgent)) browser = "Chrome";
  else if (/Safari/.test(userAgent)) browser = "Safari";
  else if (/Firefox/.test(userAgent)) browser = "Firefox";
  else if (/Edge/.test(userAgent)) browser = "Edge";

  const device: "Mobile" | "Desktop" = /Mobi|Android/i.test(userAgent)
    ? "Mobile"
    : "Desktop";

  return { os, browser, device };
}
