import { Play, User, History as HistoryIcon, Settings, Folder } from 'lucide-react';

interface NavbarProps {
    showSidebar: 'history' | 'collections' | null;
    setShowSidebar: (sidebar: 'history' | 'collections' | null) => void;
}

export function Navbar({ showSidebar, setShowSidebar }: NavbarProps) {
    return (
        <div className="w-16 flex flex-col items-center py-4 border-r border-border bg-background z-10 draggable-area">
            <div className="mb-8 p-2 bg-muted rounded-xl no-drag cursor-pointer hover:bg-muted-foreground/20 transition">
                <Play className="w-6 h-6 text-[#8b5cf6] fill-[#8b5cf6]" />
            </div>

            <div className="space-y-6 flex-1 no-drag mt-4">
                <div
                    className={`p-2 text-muted-foreground hover:text-foreground cursor-pointer transition relative group ${showSidebar === 'collections' ? 'text-foreground bg-accent rounded-lg' : ''}`}
                    title="Collections"
                    onClick={() => setShowSidebar(showSidebar === 'collections' ? null : 'collections')}
                >
                    <Folder className="w-6 h-6" />
                </div>
                <div
                    className={`p-2 text-muted-foreground hover:text-foreground cursor-pointer transition relative group ${showSidebar === 'history' ? 'text-foreground bg-accent rounded-lg' : ''}`}
                    title="History"
                    onClick={() => setShowSidebar(showSidebar === 'history' ? null : 'history')}
                >
                    <HistoryIcon className="w-6 h-6" />
                </div>
                <div className="p-2 text-muted-foreground hover:text-foreground cursor-pointer transition relative group" title="Account">
                    <User className="w-6 h-6" />
                </div>
            </div>

            <div className="no-drag">
                <div className="p-2 text-muted-foreground hover:text-foreground cursor-pointer transition">
                    <Settings className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
}
