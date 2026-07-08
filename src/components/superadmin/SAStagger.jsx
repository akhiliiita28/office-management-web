export default function SAStagger({
  index = 0,
  delay = 75,
  className = '',
  animation = 'slide-in-from-bottom-2',
  children,
}) {
  return (
    <div
      className={`animate-in fade-in fill-mode-both duration-500 ${animation} ${className}`}
      style={{ animationDelay: `${index * delay}ms` }}
    >
      {children}
    </div>
  );
}
