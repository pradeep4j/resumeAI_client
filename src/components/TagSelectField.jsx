import CreatableSelect from 'react-select/creatable';
import toast from 'react-hot-toast';
import { AlertCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const cleanItems = (list, max) =>
  (list || [])
    .flatMap((s) => (typeof s === 'string' ? s.split(/[•,]/) : []))
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max);

/**
 * Theme-adaptive multi-tag CreatableSelect shared between Editor and CareerMemory.
 */
export default function TagSelectField({
  id,
  label,
  items,
  max = 8,
  maxMessage,
  placeholder = 'Type and press Enter…',
  error,
  onChangeItems,
}) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const currentItems = cleanItems(items, max);
  const selectedOptions = currentItems.map((s) => ({ label: s, value: s }));

  return (
    <div className="mt-2" id={id}>
      {label && (
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
          {label}
        </label>
      )}
      <CreatableSelect
        isMulti
        noOptionsMessage={() => null}
        formatCreateLabel={(val) => `Add "${val}"`}
        menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
        value={selectedOptions}
        onChange={(newValue) => {
          const cleanedNew = (newValue || [])
            .map((item) => (typeof item.value === 'string' ? item.value.trim() : ''))
            .filter(Boolean);

          if (cleanedNew.length > currentItems.length && cleanedNew.length > max) {
            toast.error(maxMessage || `Maximum ${max} items allowed`);
            return;
          }
          onChangeItems(cleanedNew.slice(0, max));
        }}
        placeholder={placeholder}
        className="text-sm"
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          control: (base, state) => ({
            ...base,
            backgroundColor: isDark ? 'rgba(43, 26, 16, 0.85)' : 'rgba(255, 255, 255, 0.9)',
            borderColor: error
              ? '#ef4444'
              : state.isFocused
              ? '#fc6203'
              : isDark
              ? 'rgba(115, 70, 42, 0.55)'
              : 'rgba(203, 213, 225, 0.9)',
            borderRadius: '0.75rem',
            padding: '2px',
            boxShadow: state.isFocused ? '0 0 0 2px rgba(252, 98, 3, 0.25)' : 'none',
            '&:hover': {
              borderColor: error ? '#ef4444' : '#fc6203',
            },
          }),
          menu: (base) => ({
            ...base,
            backgroundColor: isDark ? '#2b1a10' : '#ffffff',
            border: isDark ? '1px solid rgba(115, 70, 42, 0.55)' : '1px solid rgba(203,213,225,0.8)',
            borderRadius: '0.75rem',
            overflow: 'hidden',
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isFocused
              ? isDark
                ? 'rgba(252, 98, 3, 0.24)'
                : 'rgba(252, 98, 3, 0.1)'
              : 'transparent',
            color: isDark ? '#f1f5f9' : '#0f172a',
            cursor: 'pointer',
          }),
          input: (base) => ({
            ...base,
            color: isDark ? '#f1f5f9' : '#0f172a',
          }),
          placeholder: (base) => ({
            ...base,
            color: isDark ? '#64748b' : '#94a3b8',
          }),
          multiValue: (base) => ({
            ...base,
            backgroundColor: isDark ? 'rgba(252, 98, 3, 0.22)' : 'rgba(252, 98, 3, 0.1)',
            border: isDark ? '1px solid rgba(255, 133, 56, 0.38)' : '1px solid rgba(252, 98, 3, 0.25)',
            borderRadius: '0.5rem',
          }),
          multiValueLabel: (base) => ({
            ...base,
            color: isDark ? '#ffc7a8' : '#c2410c',
            fontWeight: 600,
            fontSize: '0.75rem',
          }),
          multiValueRemove: (base) => ({
            ...base,
            color: isDark ? '#ffa070' : '#fc6203',
            '&:hover': {
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#ef4444',
            },
          }),
        }}
      />
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
          {error}
        </p>
      )}
    </div>
  );
}
