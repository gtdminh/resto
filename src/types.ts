export type HistoryItem = {
    id: string;
    method: string;
    url: string;
    timestamp: number;
};

export type RequestConfig = {
    url: string;
    method: string;
    headers: Record<string, string>;
    body: string | null;
};

export type ResponseData = {
    status: number;
    statusText: string;
    time: number;
    size: number;
    data: any;
    headers: Record<string, string>;
    isJson: boolean;
    error?: string;
};
