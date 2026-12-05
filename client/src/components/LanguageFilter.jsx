export function LanguageFilter({ languages = [], selectedLanguage, onChange }) {
  const popularCodes = ['en', 'es', 'fr', 'de', 'ja', 'ko', 'hi', 'zh', 'it', 'pt'];
  const sorted = [...languages]
    .filter((l) => l.english_name)
    .sort((a, b) => {
      const aPop = popularCodes.indexOf(a.iso_639_1);
      const bPop = popularCodes.indexOf(b.iso_639_1);
      if (aPop !== -1 && bPop !== -1) return aPop - bPop;
      if (aPop !== -1) return -1;
      if (bPop !== -1) return 1;
      return a.english_name.localeCompare(b.english_name);
    });

  return (
    <select
      value={selectedLanguage}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by language"
      className="h-9 rounded-lg border border-[#2c2c2c] bg-[#181818] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
    >
      <option value="">All Languages</option>
      {sorted.map((lang) => (
        <option key={lang.iso_639_1} value={lang.iso_639_1}>
          {lang.english_name}
        </option>
      ))}
    </select>
  );
}
