import { useId } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export function ErrorText({ id, error }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          id={id}
          className="field__error"
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function TextField({ label, error, hint, as = 'input', className = '', ...props }) {
  const id = useId();
  const errId = `${id}-err`;
  const hintId = `${id}-hint`;
  const Tag = as;
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      )}
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error && errId, hint && hintId].filter(Boolean).join(' ') || undefined}
        {...props}
      />
      <ErrorText id={errId} error={error} />
    </div>
  );
}

/** A group of big tappable radio cards. */
export function ChoiceGroup({ legend, name, options, value, onChange, error, columns = 'auto', render }) {
  const id = useId();
  return (
    <fieldset className={`choices ${error ? 'has-error' : ''}`} aria-describedby={error ? `${id}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="choices__grid" style={{ '--cols': columns }}>
        {options.map((opt) => {
          const checked = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`choice ${checked ? 'is-checked' : ''} ${opt.tone ? `tone-${opt.tone}` : ''}`}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={checked}
                onChange={() => onChange(opt.value)}
              />
              {render ? render(opt, checked) : <span className="choice__title">{opt.label}</span>}
            </label>
          );
        })}
      </div>
      <ErrorText id={`${id}-err`} error={error} />
    </fieldset>
  );
}
