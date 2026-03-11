import type { HistoryItem } from '../../types';

interface HistorySidebarProps {
    history: HistoryItem[];
    setMethod: (method: string) => void;
    setUrl: (url: string) => void;
}

export function HistorySidebar({ history, setMethod, setUrl }: HistorySidebarProps) {
    if (history.length === 0) {
        return (
            <div className="p-2 h-full">
                <div className="p-4 text-xs text-muted-foreground text-center border border-dashed border-border rounded-lg mt-2 font-mono">
                    No history yet
                </div>
            </div>
        );
    }

    return (
        <div className="p-2 space-y-1 mt-2">
            {history.map((item) => (
                <div
                    key={item.id}
                    onClick={() => {
                        setMethod(item.method);
                        setUrl(item.url);
                    }}
                    className="p-3 bg-muted hover:bg-accent rounded-md cursor-pointer transition-colors group flex flex-col gap-1 border border-transparent hover:border-border"
                >
                    <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold ${item.method === 'GET' ? 'text-green-600' :
                            item.method === 'POST' ? 'text-yellow-600' :
                                item.method === 'DELETE' ? 'text-red-600' : 'text-blue-600'
                            }`}>
                            {item.method}
                        </span>
                        <span className="text-xs text-foreground/80 truncate">{item.url}</span>
                    </div>
                </div>
            ))}
        </div>
    );
}
