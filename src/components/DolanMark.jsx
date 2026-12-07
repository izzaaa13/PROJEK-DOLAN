export default function DolanMark() {
  return (
    <div className="dolan-mark" aria-hidden="true">
      <span className="mark-tile mark-tile--orange" />
      <span className="mark-tile mark-tile--blue">
        <svg viewBox="0 0 24 24" role="presentation">
          <path d="m12 2.8 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z" />
        </svg>
      </span>
      <span className="mark-tile mark-tile--mint" />
      <span className="mark-tile mark-tile--lavender" />
    </div>
  )
}