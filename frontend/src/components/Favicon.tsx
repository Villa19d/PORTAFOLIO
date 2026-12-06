import { useEffect } from 'react';
import faviconSvg from '../assets/favicon.svg?raw';
import { useCapabilities } from '../hooks/useCapabilities';
import { useTheme } from './ThemeProvider';

export default function Favicon() {
  const { theme } = useTheme();
  const { canUseHeavyEffects } = useCapabilities();

  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('#portfolio-favicon');
    if (!icon) return;

    const themedSvg = faviconSvg.replace('data-theme="system"', `data-theme="${theme}"`);
    const staticIcon = `data:image/svg+xml,${encodeURIComponent(themedSvg)}`;
    if (!canUseHeavyEffects) {
      icon.setAttribute('href', staticIcon);
      return;
    }

    const activeSvg = themedSvg.replace('data-active="false"', 'data-active="true"');
    const activeIcon = `data:image/svg+xml,${encodeURIComponent(activeSvg)}`;
    const updateIcon = () => {
      const isActive = document.visibilityState === 'visible' && document.hasFocus();
      const href = isActive ? activeIcon : staticIcon;
      if (icon.getAttribute('href') !== href) icon.setAttribute('href', href);
    };

    updateIcon();
    window.addEventListener('focus', updateIcon);
    window.addEventListener('blur', updateIcon);
    document.addEventListener('visibilitychange', updateIcon);
    return () => {
      window.removeEventListener('focus', updateIcon);
      window.removeEventListener('blur', updateIcon);
      document.removeEventListener('visibilitychange', updateIcon);
    };
  }, [theme, canUseHeavyEffects]);

  return null;
}
