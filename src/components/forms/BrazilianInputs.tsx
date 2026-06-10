import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  formatCEP,
  formatCNPJ,
  formatCPF,
  formatPhone,
  validateCEP,
  validateCNPJ,
  validateCPF,
  validatePhone,
} from '@/lib/brasil';
import { cn } from '@/lib/utils';

type BrazilianInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  label?: string;
  onChange?: (value: string, valid: boolean) => void;
};

function FieldWrapper({
  label,
  error,
  children,
}: {
  label?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      {label ? <Label>{label}</Label> : null}
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export const CPFInput = forwardRef<HTMLInputElement, BrazilianInputProps>(
  ({ label, onChange, className, ...props }, ref) => {
    const [error, setError] = useState<string | undefined>();
    return (
      <FieldWrapper label={label} error={error}>
        <Input
          ref={ref}
          inputMode="numeric"
          className={cn(className)}
          {...props}
          onChange={(e) => {
            const formatted = formatCPF(e.target.value);
            e.target.value = formatted;
            const valid =
              formatted.replace(/\D/g, '').length === 11 ? validateCPF(formatted) : true;
            setError(
              formatted.replace(/\D/g, '').length === 11 && !valid ? 'CPF inválido' : undefined,
            );
            onChange?.(formatted, valid);
          }}
        />
      </FieldWrapper>
    );
  },
);
CPFInput.displayName = 'CPFInput';

export const CNPJInput = forwardRef<HTMLInputElement, BrazilianInputProps>(
  ({ label, onChange, className, ...props }, ref) => {
    const [error, setError] = useState<string | undefined>();
    return (
      <FieldWrapper label={label} error={error}>
        <Input
          ref={ref}
          inputMode="numeric"
          className={cn(className)}
          {...props}
          onChange={(e) => {
            const formatted = formatCNPJ(e.target.value);
            e.target.value = formatted;
            const valid =
              formatted.replace(/\D/g, '').length === 14 ? validateCNPJ(formatted) : true;
            setError(
              formatted.replace(/\D/g, '').length === 14 && !valid ? 'CNPJ inválido' : undefined,
            );
            onChange?.(formatted, valid);
          }}
        />
      </FieldWrapper>
    );
  },
);
CNPJInput.displayName = 'CNPJInput';

export const CEPInput = forwardRef<HTMLInputElement, BrazilianInputProps>(
  ({ label, onChange, className, ...props }, ref) => {
    const [error, setError] = useState<string | undefined>();
    return (
      <FieldWrapper label={label} error={error}>
        <Input
          ref={ref}
          inputMode="numeric"
          className={cn(className)}
          {...props}
          onChange={(e) => {
            const formatted = formatCEP(e.target.value);
            e.target.value = formatted;
            const valid = formatted.replace(/\D/g, '').length === 8 ? validateCEP(formatted) : true;
            setError(
              formatted.replace(/\D/g, '').length === 8 && !valid ? 'CEP inválido' : undefined,
            );
            onChange?.(formatted, valid);
          }}
        />
      </FieldWrapper>
    );
  },
);
CEPInput.displayName = 'CEPInput';

export const PhoneInput = forwardRef<HTMLInputElement, BrazilianInputProps>(
  ({ label, onChange, className, ...props }, ref) => {
    const [error, setError] = useState<string | undefined>();
    return (
      <FieldWrapper label={label} error={error}>
        <Input
          ref={ref}
          type="tel"
          inputMode="tel"
          className={cn(className)}
          {...props}
          onChange={(e) => {
            const formatted = formatPhone(e.target.value);
            e.target.value = formatted;
            const digits = formatted.replace(/\D/g, '');
            const valid = digits.length >= 10 ? validatePhone(formatted) : true;
            setError(digits.length >= 10 && !valid ? 'Telefone inválido' : undefined);
            onChange?.(formatted, valid);
          }}
        />
      </FieldWrapper>
    );
  },
);
PhoneInput.displayName = 'PhoneInput';
