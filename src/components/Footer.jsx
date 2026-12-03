import Wordmark from './Wordmark'

export default function Footer() {
  return (
    <footer className="relative z-[2] bg-[var(--ink)] py-7 text-[var(--paper)]">
      <div className="mx-auto flex w-full max-w-[var(--wrap)] justify-center px-[var(--pad)]">
        <Wordmark inverse />
      </div>
    </footer>
  )
}
