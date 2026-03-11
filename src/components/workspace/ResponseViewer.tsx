import { Fragment } from 'react';
import { Play } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import type { ResponseData } from '../../types';

interface ResponseViewerProps {
    response: ResponseData | null;
    loading: boolean;
    activeResponseTab: string;
    setActiveResponseTab: (tab: string) => void;
}

export function ResponseViewer({ response, loading, activeResponseTab, setActiveResponseTab }: ResponseViewerProps) {
    const responseTabs = ['Body', 'Headers'];

    return (
        <div className="flex-1 flex flex-col bg-muted/30 overflow-hidden">
            {!response && !loading && (
                <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                    <Play className="w-16 h-16 mb-4 opacity-20" />
                    <p>Enter a URL and click Send to get a response</p>
                </div>
            )}

            {loading && (
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}

            {response && (
                <Tabs.Root value={activeResponseTab} onValueChange={setActiveResponseTab} className="flex-1 flex flex-col h-full overflow-hidden">
                    {/* Response Meta Bar */}
                    <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-muted/50">
                        <Tabs.List className="flex gap-4 border-b border-border">
                            {responseTabs.map(tab => (
                                <Tabs.Trigger
                                    key={tab}
                                    value={tab}
                                    className={`px-4 py-1.5 text-sm font-medium border-b-2 transition-colors focus:outline-none focus-visible:outline-none data-[state=active]:border-primary data-[state=active]:text-foreground data-[state=inactive]:border-transparent data-[state=inactive]:text-muted-foreground data-[state=inactive]:hover:text-foreground/80`}
                                >
                                    {tab}
                                </Tabs.Trigger>
                            ))}
                        </Tabs.List>

                        <div className="flex gap-6 text-sm font-mono text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground/70">Status:</span>
                                <span className={response.status >= 200 && response.status < 300 ? 'text-green-600' : 'text-red-600'}>
                                    {response.status || 'ERROR'} {response.statusText}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground/70">Time:</span>
                                <span className="text-foreground">{response.time || 0} ms</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-muted-foreground/70">Size:</span>
                                <span className="text-foreground">{(response.size / 1024).toFixed(2) || 0} KB</span>
                            </div>
                        </div>
                    </div>

                    {/* Response Body */}
                    <div className="flex-1 overflow-auto bg-background p-6 custom-scrollbar relative">
                        <Tabs.Content value="Body" className="h-full outline-none">
                            <pre className="text-[13px] leading-relaxed font-mono text-foreground whitespace-pre-wrap break-all h-full">
                                {response.error ? (
                                    <span className="text-destructive">{response.error}</span>
                                ) : response.isJson ? (
                                    JSON.stringify(response.data, null, 2)
                                ) : (
                                    String(response.data)
                                )}
                            </pre>
                        </Tabs.Content>

                        <Tabs.Content value="Headers" className="outline-none">
                            <div className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-[13px] font-mono">
                                {Object.entries(response.headers || {}).map(([key, value]) => (
                                    <Fragment key={key}>
                                        <div className="text-muted-foreground">{key}:</div>
                                        <div className="text-foreground break-all">{String(value)}</div>
                                    </Fragment>
                                ))}
                            </div>
                        </Tabs.Content>
                    </div>
                </Tabs.Root>
            )}
        </div>
    );
}
