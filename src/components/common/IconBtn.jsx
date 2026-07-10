export default function IconBtn({
  text,
  onclick,
  children,
  disabled,
  outline = false,
  customClasses,
  type,
}) {
  return (
    <button
      disabled={disabled}
      onClick={onclick}
      className={`btn ${
        outline
          ? "border border-line bg-surface text-ink hover:bg-surface-warm"
          : "bg-brand-500 text-white shadow-brand hover:bg-brand-600"
      } ${customClasses}`}
      type={type}
    >
      {children ? (
        <>
          <span className={`${outline && "text-brand-600"}`}>{text}</span>
          {children}
        </>
      ) : (
        text
      )}
    </button>
  );
}
