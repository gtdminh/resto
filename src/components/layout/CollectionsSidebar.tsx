import { ChevronRight, ChevronDown, Plus, MoreHorizontal, FileText, Filter, Star } from 'lucide-react';
import { useState, useRef } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

type ItemType = 'folder' | 'request' | 'example';

interface CollectionItem {
    id: string;
    type: ItemType;
    name: string;
    method?: string;
    isOpen?: boolean;
    isSelected?: boolean;
    children?: CollectionItem[];
}

const mockCollections: CollectionItem[] = [
    {
        id: '1',
        type: 'folder',
        name: 'mottruyen.com',
        isOpen: true,
        children: [
            { id: '1-1', type: 'request', method: 'GET', name: 'member' },
            {
                id: '1-2', type: 'request', method: 'GET', name: 'filter', isOpen: true,
                children: [{ id: '1-2-1', type: 'example', name: 'filter' }]
            },
            {
                id: '1-3', type: 'request', method: 'GET', name: 'favorites', isOpen: true,
                children: [{ id: '1-3-1', type: 'example', name: 'favorites' }]
            },
            { id: '1-4', type: 'request', method: 'GET', name: 'story', isOpen: false, children: [] },
            { id: '1-5', type: 'request', method: 'GET', name: 'listchap', isSelected: true },
            { id: '1-6', type: 'request', method: 'GET', name: 'timthumb' },
            { id: '1-7', type: 'request', method: 'GET', name: 'chapter', isOpen: false, children: [] },
            {
                id: '1-8', type: 'request', method: 'GET', name: 'bookmark chapter', isOpen: true,
                children: [{ id: '1-8-1', type: 'example', name: 'bookmark chapter' }]
            },
            { id: '1-9', type: 'request', method: 'GET', name: 'bookmark chapter remove' },
            { id: '1-10', type: 'request', method: 'POST', name: 'logout' },
            { id: '1-11', type: 'request', method: 'GET', name: 'login' },
            { id: '1-12', type: 'request', method: 'GET', name: 'forgot_password', isOpen: false, children: [] },
        ]
    },
    {
        id: '2',
        type: 'folder',
        name: 'POE',
        isOpen: false,
        children: []
    }
];

// Helper to safely parse Postman Items into our specific recursively nested CollectionItem type
function parsePostmanItems(items: any[], parentId: string): CollectionItem[] {
    return items.map((item, index) => {
        const id = `${parentId}-${index}`;
        const isFolder = Array.isArray(item.item);

        // Attempt to extract method if it's a request
        let method = 'GET';
        if (item.request && typeof item.request === 'object' && item.request.method) {
            method = item.request.method;
        } else if (item.request && typeof item.request === 'string') {
            // In some older formats, request could be string URL, default GET
            method = 'GET';
        }

        if (isFolder) {
            return {
                id,
                type: 'folder',
                name: item.name || 'Folder',
                isOpen: false,
                children: parsePostmanItems(item.item, id)
            };
        } else {
            return {
                id,
                type: 'request',
                method,
                name: item.name || 'Request'
            };
        }
    });
}

export function CollectionsSidebar() {
    const [filter, setFilter] = useState('');
    const [collections, setCollections] = useState<CollectionItem[]>(mockCollections);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        const traverse = (items: CollectionItem[]) => {
            items.forEach(item => {
                if (item.isOpen) initial[item.id] = true;
                if (item.children) traverse(item.children);
            });
        };
        traverse(collections);
        return initial;
    });

    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        Collections: true,
        Environments: false,
        Specs: false,
        Flows: false
    });

    const toggleItem = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setExpandedItems(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleSection = (section: string) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const content = event.target?.result as string;
                const parsed = JSON.parse(content);

                // Very basic validation heuristics for a Postman collection
                if (!parsed.info || !parsed.item) {
                    alert('Invalid Postman Collection format.');
                    return;
                }

                const newCollectionId = `collection-${Date.now()}`;
                const newCollection: CollectionItem = {
                    id: newCollectionId,
                    type: 'folder',
                    name: parsed.info.name || file.name.replace('.json', ''),
                    isOpen: true,
                    children: parsePostmanItems(parsed.item, newCollectionId)
                };

                setCollections(prev => [...prev, newCollection]);
                setExpandedItems(prev => ({ ...prev, [newCollectionId]: true }));
            } catch (err) {
                console.error('Failed to parse collection JSON', err);
                alert('Failed to parse collection JSON.');
            }
        };
        reader.readAsText(file);

        // Reset file input so same file can be imported again if needed
        e.target.value = '';
    };

    const renderItem = (item: CollectionItem, depth: number = 0) => {
        const isFolder = item.type === 'folder' || item.children !== undefined;
        const isExample = item.type === 'example';
        const isRootCollection = depth === 1;

        const isExpanded = expandedItems[item.id];

        // Calculate padding left based on depth
        const paddingLeft = depth * 12 + 8; // 8px base padding

        return (
            <div key={item.id} className="flex flex-col">
                <div
                    onClick={(e) => {
                        if (isFolder) toggleItem(item.id, e);
                    }}
                    className={`flex items-center gap-1.5 py-1.5 pr-2 cursor-pointer select-none group border-l-2 border-transparent ${item.isSelected ? 'bg-muted border-l-primary' : 'hover:bg-accent'
                        }`}
                    style={{ paddingLeft: `${paddingLeft}px` }}
                >
                    {/* Caret/Icon Area */}
                    <div className="w-4 flex items-center justify-center flex-shrink-0">
                        {isFolder && (
                            isExpanded ?
                                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" /> :
                                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                        )}
                        {isExample && (
                            <FileText className="w-3 h-3 text-muted-foreground translate-x-1" />
                        )}
                        {!isFolder && !isExample && <div className="w-3.5 h-3.5" />} {/* Spacer */}
                    </div>

                    {/* Method Text */}
                    {item.method && (
                        <span className={`text-[10px] font-bold mt-0.5 flex-shrink-0 w-8 ${item.method === 'GET' ? 'text-green-600' :
                            item.method === 'POST' ? 'text-yellow-600' :
                                item.method === 'DELETE' ? 'text-red-600' : 'text-blue-600'
                            }`}>
                            {item.method}
                        </span>
                    )}

                    {/* Item Name */}
                    <span className={`text-[13px] truncate flex-1 ${isExample ? 'text-muted-foreground italic text-xs' : 'text-foreground'
                        }`}>
                        {item.name}
                    </span>

                    {/* Toolbar for Root Collections */}
                    {isFolder && isRootCollection && (
                        <div
                            className="hidden group-hover:flex items-center gap-0.5"
                            onClick={(e) => e.stopPropagation()} // Keep item from toggling when clicking toolbar
                        >
                            <button className="p-1 text-muted-foreground hover:text-foreground transition-colors" title="Add request">
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button className="p-1 text-muted-foreground hover:text-foreground transition-colors" title="Star collection">
                                <Star className="w-3.5 h-3.5" />
                            </button>

                            <DropdownMenu.Root>
                                <DropdownMenu.Trigger asChild>
                                    <button className="p-1 text-muted-foreground hover:text-foreground transition-colors outline-none data-[state=open]:text-foreground">
                                        <MoreHorizontal className="w-3.5 h-3.5" />
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content
                                        onClick={(e) => e.stopPropagation()}
                                        align="start"
                                        side="right"
                                        sideOffset={14}
                                        className="bg-background border border-border rounded-md shadow-lg py-1 min-w-[220px] animate-in fade-in zoom-in-95 duration-100 z-50 text-[13px] flex flex-col"
                                    >
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Add request</DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Add folder</DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Run</DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Share</DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Copy link</DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Ask AI</DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">Move</DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors flex justify-between items-center group/item">
                                            <span>Fork</span>
                                            <span className="text-xs text-muted-foreground font-sans tracking-widest group-hover/item:text-foreground/70">⌥⌘F</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors flex justify-between items-center group/item">
                                            <span>Rename</span>
                                            <span className="text-xs text-muted-foreground font-sans tracking-widest group-hover/item:text-foreground/70">⌘E</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors flex justify-between items-center group/item">
                                            <span>Duplicate</span>
                                            <span className="text-xs text-muted-foreground font-sans tracking-widest group-hover/item:text-foreground/70">⌘D</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors flex justify-between items-center">
                                            <span>Sort</span>
                                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item className="px-3 py-1.5 text-destructive hover:bg-destructive/10 cursor-pointer outline-none transition-colors flex justify-between items-center group/item">
                                            <span>Delete</span>
                                            <span className="text-[10px] text-destructive/70 px-1 border border-destructive/30 rounded">⌦</span>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Separator className="h-px bg-border my-1" />
                                        <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors flex justify-between items-center">
                                            <span>More</span>
                                            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                    )}
                </div>

                {/* Render Children (Recursive) */}
                {isExpanded && item.children && (
                    <div className="flex flex-col">
                        {item.children.map(child => renderItem(child, depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full">
            {/* Top Action Bar */}
            <div className="flex items-center gap-1 p-2 bg-background border-b border-border z-10 sticky top-0">
                <div className="flex-1 flex items-center gap-2 px-2 py-1 bg-muted rounded-md border border-border/50 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
                    <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Filter"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="flex-1 bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none min-w-0"
                    />
                </div>
                <button className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors">
                    <Plus className="w-4 h-4" />
                </button>
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <button className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors outline-none focus:ring-1 focus:ring-primary/50">
                            <MoreHorizontal className="w-4 h-4" />
                        </button>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content
                            align="end"
                            sideOffset={4}
                            className="bg-background border border-border rounded-md shadow-lg py-1 min-w-[160px] animate-in fade-in zoom-in-95 duration-100 z-50 text-sm"
                        >
                            <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">
                                Workspace overview
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors">
                                Customize sidebar
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="h-px bg-border my-1" />
                            <DropdownMenu.Item
                                className="px-3 py-1.5 text-foreground hover:bg-accent cursor-pointer outline-none transition-colors font-medium"
                                onSelect={handleImportClick}
                            >
                                Import
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileImport}
                />
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar py-2">
                {/* Collections Section */}
                <div
                    className="flex items-center gap-1 px-2 py-1.5 cursor-pointer hover:bg-accent group select-none"
                    onClick={() => toggleSection('Collections')}
                >
                    {openSections['Collections'] ?
                        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" /> :
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    }
                    <span className="text-xs font-bold tracking-wider text-muted-foreground group-hover:text-foreground transition-colors uppercase">
                        Collections
                    </span>
                </div>
                {openSections['Collections'] && (
                    <div className="flex flex-col mb-4">
                        {collections.map(collection => renderItem(collection, 1))}
                    </div>
                )}

                {/* Other Sections (Collapsed) */}
                {['Environments', 'Specs', 'Flows'].map(section => (
                    <div key={section} className="flex flex-col">
                        <div
                            className="flex items-center gap-1 px-2 py-2 cursor-pointer hover:bg-accent border-t border-border group select-none"
                            onClick={() => toggleSection(section)}
                        >
                            {openSections[section] ?
                                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" /> :
                                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                            }
                            <span className="text-xs font-bold tracking-wider text-muted-foreground group-hover:text-foreground transition-colors uppercase">
                                {section}
                            </span>
                        </div>
                        {openSections[section] && (
                            <div className="px-6 py-2 text-xs text-muted-foreground font-mono">
                                No {section.toLowerCase()} found.
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
