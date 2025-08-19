export default function Container({ className = "", children }) {
  return <div className={`container-capped ${className}`}>{children}</div>;
}
