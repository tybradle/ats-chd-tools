import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface EditableCellProps {
  value: string | number;
  type?: 'text' | 'number';
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  className?: string;
  onSave: (value: string) => void;
}

export function EditableCell({ value, type = 'text', disabled, min, max, step, placeholder, className, onSave }: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));

  const handleFocus = () => {
    setDraft(String(value));
    setEditing(true);
  };

  const handleBlur = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== String(value)) {
      onSave(trimmed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    } else if (e.key === 'Escape') {
      setDraft(String(value));
      setEditing(false);
    }
  };

  if (disabled) {
    return <span className={cn("text-xs", className)}>{value || placeholder || ''}</span>;
  }

  return (
    <Input
      type={type}
      value={editing ? draft : String(value)}
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      className={cn(
        "h-7 text-xs px-2 py-0 border-transparent bg-transparent hover:border-input focus:border-input rounded-sm",
        className
      )}
      onFocus={handleFocus}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
}
