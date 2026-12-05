import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Check, Languages, Settings } from 'lucide-react';
import { updateUserPreferences } from '../store/slices/authSlice';
import { showToast } from '../store/slices/uiSlice';
import { PREFERRED_AUDIO_LANGUAGES } from '../utils/audioController';

export function SettingsPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const savedLanguage = useSelector((state) => state.auth.preferredAudioLanguage);
  const saving = useSelector((state) => state.auth.savingPreferences);

  const [selectedLanguage, setSelectedLanguage] = useState(savedLanguage || '');

  useEffect(() => {
    setSelectedLanguage(savedLanguage || '');
  }, [savedLanguage]);

  async function handleSave(e) {
    e.preventDefault();
    try {
      const result = await dispatch(
        updateUserPreferences({ preferredAudioLanguage: selectedLanguage })
      ).unwrap();
      dispatch(
        showToast({
          message: result.synced
            ? 'Audio preference saved and synced to your account'
            : 'Audio preference saved locally for this browser',
          type: 'success',
        })
      );
    } catch (err) {
      dispatch(
        showToast({
          message: err || 'Failed to save audio preference',
          type: 'error',
        })
      );
    }
  }

  const hasChanges = selectedLanguage !== (savedLanguage || '');

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#181818] text-[#f2542d]">
          <Settings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-[#f1f1f1]">Settings</h1>
          <p className="text-xs text-[#aaaaaa]">
            Manage your playback preferences and account sync
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-[#242424] bg-[#141414] p-5"
      >
        <div className="flex items-start gap-3">
          <Languages className="mt-0.5 h-5 w-5 shrink-0 text-[#f2542d]" />
          <div className="flex-1 space-y-1">
            <label
              htmlFor="preferred-audio-language"
              className="block text-sm font-medium text-[#f1f1f1]"
            >
              Preferred Audio Language
            </label>
            <p className="text-xs text-[#aaaaaa]">
              Automatically selects your preferred audio track when supported by the active
              streaming provider and available in the stream. Falls back to the provider&apos;s
              default audio if unavailable.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <select
            id="preferred-audio-language"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="h-10 flex-1 rounded-lg border border-[#333333] bg-[#181818] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
          >
            <option value="">Provider Default (Auto)</option>
            {PREFERRED_AUDIO_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={saving || !hasChanges}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#f2542d] px-4 text-sm font-medium text-white transition hover:bg-[#e04822] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>

        <div className="border-t border-[#222222] pt-3 text-xs text-[#888888]">
          {user ? (
            <span>
              Signed in as <span className="text-[#cccccc]">{user.email}</span> — preferences are
              saved to your account and synced across sessions.
            </span>
          ) : (
            <span>
              Preferences are saved locally on this device.{' '}
              <Link to="/auth" className="text-[#f2542d] hover:underline">
                Sign in
              </Link>{' '}
              to sync across sessions.
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
