'use client';
import { type ComponentProps, createContext, type ReactNode, use, useActionState, useId } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '../app/actions';

const State = createContext<FormState>({});
type Action = (state: FormState, form: FormData) => Promise<FormState>;

export function Form({
  action,
  children,
  className = 'form',
  label,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const [state, send] = useActionState(action, {});
  return (
    <form action={send} className={className} aria-label={label}>
      <State value={state}>{children}</State>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      {state.done && (
        <p className="done" role="status">
          {state.done}
        </p>
      )}
    </form>
  );
}

export function Field({
  label,
  name,
  hint,
  value,
  long,
  ...rest
}: {
  label: string;
  name: string;
  hint?: string;
  value?: string | number;
  long?: boolean;
} & Omit<ComponentProps<'input'>, 'name' | 'value'>) {
  const { values } = use(State),
    id = useId();
  const common = {
    id,
    name,
    required: true,
    defaultValue: values?.[name] ?? value,
    'aria-describedby': hint ? `${id}h` : undefined,
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {long ? <textarea {...common} rows={4} maxLength={rest.maxLength} /> : <input {...common} {...rest} />}
      {hint && <small id={`${id}h`}>{hint}</small>}
    </div>
  );
}

export function Choice({
  label,
  name,
  value,
  options,
}: {
  label: string;
  name: string;
  value?: string | number;
  options: { value: string | number; label: string }[];
}) {
  const { values } = use(State),
    id = useId(),
    chosen = values?.[name] ?? value;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue={chosen} key={chosen}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Send({ children, quiet }: { children: ReactNode; quiet?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className={quiet ? 'btn quiet' : 'btn'} disabled={pending} aria-busy={pending}>
      {children}
    </button>
  );
}
