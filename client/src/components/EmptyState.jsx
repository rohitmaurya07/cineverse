import { Film } from 'lucide-react';

export function EmptyState({ icon: Icon = Film, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#242424] bg-[#141414] px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#1f1f1f] text-[#aaaaaa]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-medium text-[#f1f1f1]">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-[#aaaaaa]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
