import { Search, Bell } from "lucide-react";

export function Header({
  title,
  breadcrumb,
}: {
  title: string;
  breadcrumb?: { label: string; href?: string }[];
}) {
  return (
    <header className="flex items-center justify-between px-10 py-5 border-b border-border">
      <div>
        {breadcrumb && breadcrumb.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted mb-0.5">
            {breadcrumb.map((item, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-1">/</span>}
                {item.href ? (
                  <a href={item.href} className="hover:text-dark">
                    {item.label}
                  </a>
                ) : (
                  <span className="text-dark font-medium">{item.label}</span>
                )}
              </span>
            ))}
          </div>
        )}
        <h1 className="font-heading text-2xl font-bold">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <button className="text-muted hover:text-dark transition-colors">
          <Search className="w-5 h-5" />
        </button>
        <button className="text-muted hover:text-dark transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <div className="w-9 h-9 rounded-full bg-olive flex items-center justify-center text-sm font-semibold text-cream">
          JD
        </div>
      </div>
    </header>
  );
}
