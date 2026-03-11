import { Trash2 } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';

interface RequestPanelProps {
    url: string;
    setUrl: (url: string) => void;
    method: string;
    setMethod: (method: string) => void;
    loading: boolean;
    handleSend: () => void;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    reqHeaders: { key: string; value: string }[];
    updateHeader: (index: number, field: 'key' | 'value', val: string) => void;
    removeHeader: (index: number) => void;
    reqBody: string;
    setReqBody: (body: string) => void;
}

export function RequestPanel({
    url, setUrl, method, setMethod, loading, handleSend,
    activeTab, setActiveTab, reqHeaders, updateHeader, removeHeader,
    reqBody, setReqBody
}: RequestPanelProps) {

    const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
    const tabs = ['Params', 'Headers', 'Body', 'Auth'];

    return (
        <div className="p-6 flex flex-col gap-6 border-b border-border">
            {/* URL Input Row */}
            <div className="flex group relative">
                <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="bg-muted border border-border rounded-l-lg px-4 py-3 text-sm font-semibold text-primary focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none outline-none transition-colors z-10"
                    style={{ paddingRight: '2rem' }}
                >
                    {methods.map(m => <option key={m} value={m}>{m}</option>)}
                </select>

                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Enter URL or paste text"
                    className="flex-1 bg-background border border-border border-l-0 px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary font-mono group-focus-within:border-primary/50 transition-colors"
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                />
                <button
                    onClick={handleSend}
                    disabled={loading}
                    className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white px-8 py-3 rounded-r-lg font-medium transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)] disabled:opacity-50"
                >
                    {loading ? 'Sending...' : 'Send'}
                </button>
            </div>

            {/* Request Options Tabs using Radix UI */}
            <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-4">
                <Tabs.List className="flex gap-1 border-b border-border">
                    {tabs.map(tab => (
                        <Tabs.Trigger
                            key={tab}
                            value={tab}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors focus:outline-none focus-visible:outline-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=inactive]:border-transparent data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground/80`}
                        >
                            {tab}
                        </Tabs.Trigger>
                    ))}
                </Tabs.List>

                <div className="min-h-[160px] max-h-[250px] overflow-y-auto custom-scrollbar border border-border/50 rounded-lg bg-muted/50">
                    <Tabs.Content value="Headers" className="flex flex-col outline-none">
                        <div className="grid grid-cols-[1fr_1fr_40px] gap-px bg-border border-b border-border">
                            <div className="px-4 py-2 text-xs font-semibold text-muted-foreground bg-muted">Key</div>
                            <div className="px-4 py-2 text-xs font-semibold text-muted-foreground bg-muted">Value</div>
                            <div className="bg-muted"></div>
                        </div>
                        {reqHeaders.map((h, i) => (
                            <div key={i} className="grid grid-cols-[1fr_1fr_40px] gap-px bg-border border-b border-border last:border-0 group">
                                <input
                                    className="bg-background px-4 py-2 text-sm text-foreground focus:outline-none focus:bg-accent font-mono transition-colors"
                                    value={h.key}
                                    onChange={(e) => updateHeader(i, 'key', e.target.value)}
                                    placeholder="Key"
                                />
                                <input
                                    className="bg-background px-4 py-2 text-sm text-foreground focus:outline-none focus:bg-accent font-mono transition-colors"
                                    value={h.value}
                                    onChange={(e) => updateHeader(i, 'value', e.target.value)}
                                    placeholder="Value"
                                />
                                <button
                                    onClick={() => removeHeader(i)}
                                    className="bg-background flex items-center justify-center text-muted-foreground/50 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </Tabs.Content>

                    <Tabs.Content value="Body" className="flex flex-col h-full min-h-[160px] outline-none">
                        <div className="px-4 py-2 border-b border-border flex gap-4 text-xs font-semibold text-muted-foreground">
                            <label className="flex items-center gap-2 cursor-pointer text-foreground">
                                <input type="radio" checked readOnly className="accent-primary" />
                                raw (JSON)
                            </label>
                        </div>
                        <textarea
                            value={reqBody}
                            onChange={(e) => setReqBody(e.target.value)}
                            className="flex-1 bg-transparent p-4 text-sm font-mono focus:outline-none resize-none text-foreground"
                            spellCheck="false"
                        />
                    </Tabs.Content>

                    {['Params', 'Auth'].map(tab => (
                        <Tabs.Content key={tab} value={tab} className="h-[160px] flex items-center justify-center text-muted-foreground text-sm font-mono border-dashed outline-none">
                            {tab} configuration coming soon...
                        </Tabs.Content>
                    ))}
                </div>
            </Tabs.Root>
        </div>
    );
}
