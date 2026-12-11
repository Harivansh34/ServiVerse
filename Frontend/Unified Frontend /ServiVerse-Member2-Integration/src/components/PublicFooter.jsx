export default function PublicFooter({ className = '', children }) {
  return (
    <footer className={className}>
      {children || (
        <>
          <span>© 2026 ServiVerse</span>
          <span>Services. Simplified.</span>
        </>
      )}
    </footer>
  );
}
