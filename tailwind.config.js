/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './js/*.js'],
  future: { hoverOnlyWhenSupported: true },
  theme: { extend: {
    colors: {
      brand: { DEFAULT: '#4f46e5', hover: '#3730a3', soft: '#e0e7ff' },
      ink: { DEFAULT: '#0f172a', muted: '#5b6b80', inverse: '#cbd5e1' },
      surface: { DEFAULT: '#ffffff', alt: '#f5f7fb' },
      line: { DEFAULT: '#e2e8f0', strong: '#64748b', dark: '#334155' }
    },
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], heading: ['Raleway', 'sans-serif'] },
    borderRadius: { md: '0.75rem', media: 'var(--media-radius)' },
    /* Медіа-токени: значення живуть у :root (css/style.css), тут лише імена утиліт */
    maxWidth: { media: 'var(--media-max-w)' },
    aspectRatio: { '4/3': '4 / 3' },
    boxShadow: { media: 'var(--media-shadow)' },
    backgroundImage: { hero: 'linear-gradient(100deg, #faf6f0 0%, #f4f6fb 55%, #eef0fb 100%)' }
  } }
};
