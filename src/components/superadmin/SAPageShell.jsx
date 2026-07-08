export default function SAPageShell({ children, className = '', narrow = false }) {
  return (
    <div
      className={`mx-auto w-full space-y-6 pb-10 ${narrow ? 'max-w-4xl' : 'max-w-[1400px]'} ${className}`}
    >
      {children}
    </div>
  );
}
