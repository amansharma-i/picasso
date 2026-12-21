import { RecaptchaProvider } from "@/components/RecaptchaProvider";
import { getEnv } from "@/lib/env";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { recaptchaSiteKey, hasRecaptcha } = getEnv();
  const activeSiteKey = hasRecaptcha ? recaptchaSiteKey : "";

  return <RecaptchaProvider siteKey={activeSiteKey}>{children}</RecaptchaProvider>;
}
