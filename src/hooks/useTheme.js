import { useEffect, useState } from 'react';

const readDark = () =>
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

// Returns true while the <html> element has the "dark" class (toggled from the Navbar).
export default function useTheme() {
  const [isDark, setIsDark] = useState(readDark);

  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(readDark()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}
