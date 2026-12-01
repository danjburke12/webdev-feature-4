// Life Hub mark: an L and an H interlocked, on a gold tile. Same drawing as
// public/favicon.svg. Decorative; the wordmark next to it carries the name.
const Logo = ({ className }) => (
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
    <rect x="2" y="2" width="60" height="60" rx="14" fill="#d39f10" stroke="#06281a" strokeWidth="4" />
    <path d="M32 14V54M50 14V54M18 28H50" stroke="#06281a" strokeWidth="5"/>
    <path d="M18 12V48H44" stroke="#d39f10" strokeWidth="10"/>
    <path d="M18 12V48H44" stroke="#06281a" strokeWidth="5"/>
    <path d="M32 40V54" stroke="#d39f10" strokeWidth="10"/>
    <path d="M32 40V54" stroke="#06281a" strokeWidth="5"/>
  </svg>
);

export default Logo;
