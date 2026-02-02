import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    id,
    className = '',
    ...props
}) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium mb-2 text-[var(--text-primary)]"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`input ${error ? 'border-[var(--error)]' : ''} ${className}`.trim()}
                {...props}
            />
            {error && (
                <p className="mt-1 text-sm text-[var(--error)]">{error}</p>
            )}
            {helperText && !error && (
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{helperText}</p>
            )}
        </div>
    );
};

export default Input;
