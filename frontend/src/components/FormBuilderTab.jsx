import { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

const FIELD_TYPES = [
  { value: 'short_text', label: 'Short Text' },
  { value: 'long_text', label: 'Long Text' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
];

const HAS_OPTIONS = ['dropdown', 'radio', 'checkbox'];

export default function FormBuilderTab({ event, onSave }) {
  const [fields, setFields] = useState(event.registrationForm || []);
  const [saving, setSaving] = useState(false);

  const addField = () => {
    setFields([
      ...fields,
      {
        id: `field-${Date.now()}`,
        label: 'New Field',
        type: 'short_text',
        required: false,
        placeholder: '',
        options: [],
      },
    ]);
  };

  const updateField = (idx, patch) => {
    const copy = [...fields];
    copy[idx] = { ...copy[idx], ...patch };
    setFields(copy);
  };

  const removeField = (idx) => {
    setFields(fields.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ registrationForm: fields });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white border border-gray-200 rounded-xl p-4">
        <div>
          <h3 className="font-semibold text-gray-900">Dynamic Registration Form Builder</h3>
          <p className="text-xs text-gray-500">
            Configure the fields participants fill out on the public event page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addField}
            className="inline-flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" /> Add Field
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {fields.map((field, idx) => (
          <div key={field.id} className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-4">
                <label className="block text-xs text-gray-500 mb-1">Field Label</label>
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField(idx, { label: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs text-gray-500 mb-1">Field Type</label>
                <select
                  value={field.type}
                  onChange={(e) => updateField(idx, { type: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs text-gray-500 mb-1">Placeholder</label>
                <input
                  type="text"
                  value={field.placeholder || ''}
                  onChange={(e) => updateField(idx, { placeholder: e.target.value })}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between pt-4 sm:pt-5">
                <label className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(idx, { required: e.target.checked })}
                  />
                  Required
                </label>
                <button
                  type="button"
                  onClick={() => removeField(idx)}
                  className="p-1.5 text-gray-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {HAS_OPTIONS.includes(field.type) && (
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Options (comma-separated, e.g. Option A, Option B, Option C)
                </label>
                <input
                  type="text"
                  value={(field.options || []).join(', ')}
                  onChange={(e) =>
                    updateField(idx, {
                      options: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="1st Year, 2nd Year, 3rd Year, 4th Year"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
