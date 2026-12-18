import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, CalendarDaysIcon, ClockIcon, BuildingOfficeIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { useAppDispatch } from '../hooks/redux';
import { createCompany } from '../store/features/companies/companiesSlice';
import { cn } from '../utils/format';
import toast from 'react-hot-toast';

const typeOptions = [
  { value: 'oncampus', label: 'On Campus', icon: BuildingOfficeIcon },
  { value: 'offcampus', label: 'Off Campus', icon: GlobeAltIcon },
];

export default function AddCompany() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    type: 'oncampus',
    portalUrl: '',
    driveDate: '',
    driveTime: '',
    timezone: 'Asia/Kolkata',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Company name is required';
    if (!formData.type) newErrors.type = 'Type is required';
    if (formData.portalUrl && !isValidUrl(formData.portalUrl)) {
      newErrors.portalUrl = 'Please enter a valid URL';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        driveDate: formData.driveDate || undefined,
        driveTime: formData.driveTime || undefined,
      };
      const result = await dispatch(createCompany(payload)).unwrap();
      toast.success('Company added successfully');
      navigate(`/companies/${result._id}`);
    } catch (err) {
      toast.error(err || 'Failed to add company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost p-2"
          aria-label="Go back"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Add New Company</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Fill in the details to track your application
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <div>
          <label htmlFor="name" className="label">Company Name <span className="text-red-500">*</span></label>
          <div className="relative mt-1">
            <BuildingOfficeIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Google, Microsoft, TCS"
              className={cn('input pl-10', errors.name && 'border-red-500 focus:ring-red-500')}
              maxLength={100}
              autoFocus
            />
          </div>
          {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
        </div>

        <div>
          <label className="label">Drive Type <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-2 gap-3 mt-1">
            {typeOptions.map((opt) => (
              <label
                key={opt.value}
                className={cn(
                  'relative flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer transition-colors',
                  formData.type === opt.value
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                    : 'border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500'
                )}
              >
                <input
                  type="radio"
                  name="type"
                  value={opt.value}
                  checked={formData.type === opt.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <opt.icon className={cn(
                  'h-5 w-5',
                  formData.type === opt.value ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'
                )} />
                <span className={cn(
                  'font-medium',
                  formData.type === opt.value ? 'text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300'
                )}>
                  {opt.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="portalUrl" className="label">College Portal URL</label>
          <div className="relative mt-1">
            <GlobeAltIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="url"
              id="portalUrl"
              name="portalUrl"
              value={formData.portalUrl}
              onChange={handleChange}
              placeholder="https://placement.college.edu"
              className={cn('input pl-10', errors.portalUrl && 'border-red-500 focus:ring-red-500')}
            />
          </div>
          {errors.portalUrl && <p className="mt-1 text-sm text-red-500">{errors.portalUrl}</p>}
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Link to your college placement portal for this company
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="driveDate" className="label">Drive Date (Optional)</label>
            <div className="relative mt-1">
              <CalendarDaysIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="date"
                id="driveDate"
                name="driveDate"
                value={formData.driveDate}
                onChange={handleChange}
                className="input pl-10"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Leave empty if date not announced yet
            </p>
          </div>

          <div>
            <label htmlFor="driveTime" className="label">Drive Time (Optional)</label>
            <div className="relative mt-1">
              <ClockIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="time"
                id="driveTime"
                name="driveTime"
                value={formData.driveTime}
                onChange={handleChange}
                className="input pl-10"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              If provided, adds 1hr reminder before drive
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="timezone" className="label">Timezone</label>
          <select
            id="timezone"
            name="timezone"
            value={formData.timezone}
            onChange={handleChange}
            className="input mt-1"
          >
            <option value="Asia/Kolkata">IST (India Standard Time)</option>
            <option value="UTC">UTC</option>
            <option value="America/New_York">EST (US Eastern)</option>
            <option value="America/Los_Angeles">PST (US Pacific)</option>
            <option value="Europe/London">GMT (UK)</option>
            <option value="Asia/Singapore">SGT (Singapore)</option>
          </select>
        </div>

        <div>
          <label htmlFor="notes" className="label">Notes (Optional)</label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            placeholder="Any additional information..."
            className="input mt-1"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Adding...
              </>
            ) : (
              <>
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Company
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}