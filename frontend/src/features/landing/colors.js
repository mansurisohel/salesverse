// Shared dark/light-aware color tokens for the public marketing site
// (landing page, navbar, footer, and standalone pages like Contact/Careers/Blog).
export const C = {
  h:       (d) => d ? '#F1F5F9' : '#0F172A',
  p:       (d) => d ? '#94A3B8' : '#475569',
  sub:     (d) => d ? '#64748B' : '#94A3B8',
  cardBg:  (d) => d ? '#0F1929' : '#FFFFFF',
  cardBdr: (d) => d ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)',
  sectionA:(d) => d ? '#060D18' : '#FFFFFF',
  sectionB:(d) => d ? '#0A1628' : '#F8FAFC',
};
