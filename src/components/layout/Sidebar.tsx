import { X } from 'lucide-react';
import { HistorySidebar } from './HistorySidebar';
import { CollectionsSidebar } from './CollectionsSidebar';
import type { HistoryItem } from '../../types';

interface SidebarProps {
    showSidebar: 'history' | 'collections' | null;
    setShowSidebar: (sidebar: 'history' | 'collections' | null) => void;
    history: HistoryItem[];
    setMethod: (method: string) => void;
    setUrl: (url: string) => void;
}

export function Sidebar({ showSidebar, setShowSidebar, history, setMethod, setUrl }: SidebarProps) {
    if (!showSidebar) return null;

    return (
        <div className="w-64 bg-background border-l border-border flex flex-col no-drag">
            <div className="h-14 flex items-center justify-between px-4 border-b border-border">
                <h2 className="text-sm font-semibold text-foreground">
                    {showSidebar === 'history' ? 'History' : 'Collections'}
                </h2>
                <button
                    onClick={() => setShowSidebar(null)}
                    className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors hover:bg-accent"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {showSidebar === 'history' && (
                    <HistorySidebar history={history} setMethod={setMethod} setUrl={setUrl} />
                )}

                {showSidebar === 'collections' && (
                    <CollectionsSidebar />
                )}
            </div>
        </div>
    );
}
