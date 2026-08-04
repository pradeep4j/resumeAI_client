import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Mail } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [receiveEmails, setReceiveEmails] = useState(user?.receiveEmails ?? true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.get('/api/auth/preferences')
      .then(({ data }) => {
        if (isMounted && typeof data.receiveEmails === 'boolean') {
          setReceiveEmails(data.receiveEmails);
          updateUser({ receiveEmails: data.receiveEmails });
        }
      })
      .catch((err) => console.error('Failed to fetch preferences:', err));
    return () => { isMounted = false; };
  }, []);

  const toggleEmails = async () => {
    const newValue = !receiveEmails;
    setReceiveEmails(newValue);
    setLoading(true);
    try {
      const { data } = await api.put('/api/auth/preferences', { receiveEmails: newValue });
      updateUser({ receiveEmails: data.receiveEmails });
      toast.success(newValue ? 'Agentic email notifications enabled' : 'Agentic email notifications disabled');
    } catch (err) {
      console.error('Failed to update preferences:', err);
      setReceiveEmails(!newValue); // revert on fail
      toast.error('Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-[#4248f5]" />
            Account Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your personal preferences and account details.
          </p>
        </div>

        <div className="bg-white/50 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-[#4248f5]/10 rounded-xl">
                <Mail className="w-6 h-6 text-[#4248f5] dark:text-[#4248f5]" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Agentic Email Notifications</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Allow our AI Agent to send you highly personalized emails (such as subscription expiry reminders) instead of standard automated templates.
                </p>
              </div>
            </div>
            <button
              disabled={loading}
              onClick={toggleEmails}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#4248f5] focus:ring-offset-2 disabled:opacity-50 ${
                receiveEmails ? 'bg-[#4248f5]' : 'bg-gray-200 dark:bg-gray-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  receiveEmails ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
