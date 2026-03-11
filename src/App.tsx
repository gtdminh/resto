import { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { RequestPanel } from './components/workspace/RequestPanel';
import { ResponseViewer } from './components/workspace/ResponseViewer';
import type { HistoryItem, ResponseData } from './types';

function App() {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/todos/1');
  const [method, setMethod] = useState('GET');
  const [activeTab, setActiveTab] = useState('Params');
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState(false);

  // Layout State
  const [showSidebar, setShowSidebar] = useState<'history' | 'collections' | null>('collections');

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    // Load history on mount
    // @ts-ignore
    if (window.electronAPI) {
      // @ts-ignore
      window.electronAPI.getHistory().then(data => {
        if (Array.isArray(data)) setHistory(data);
      });
    }
  }, []);

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    // @ts-ignore
    if (window.electronAPI) {
      // @ts-ignore
      window.electronAPI.saveHistory(newHistory);
    }
  };

  // Request State
  const [reqHeaders, setReqHeaders] = useState([{ key: 'Accept', value: '*/*' }, { key: '', value: '' }]);
  const [reqBody, setReqBody] = useState('{\n  \n}');

  const [activeResponseTab, setActiveResponseTab] = useState('Body');

  const handleSend = async () => {
    setLoading(true);
    setResponse(null);
    try {
      const headersObj: Record<string, string> = {};
      reqHeaders.forEach(h => {
        if (h.key.trim()) headersObj[h.key.trim()] = h.value.trim();
      });

      // @ts-ignore
      if (window.electronAPI) {
        // @ts-ignore
        const res = await window.electronAPI.sendRequest({
          url,
          method,
          headers: headersObj,
          body: reqBody,
        });
        setResponse(res);
      } else {
        // Fallback for browser
        const start = Date.now();
        const res = await fetch(url, {
          method,
          headers: headersObj,
          body: method !== 'GET' && method !== 'HEAD' ? reqBody : undefined
        });
        const time = Date.now() - start;
        const text = await res.text();
        let data = text;
        try { data = JSON.parse(text); } catch (e) { }

        const headers: Record<string, string> = {};
        res.headers.forEach((v, k) => { headers[k] = v; });

        setResponse({
          status: res.status,
          statusText: res.statusText,
          time,
          size: text.length,
          data,
          headers,
          isJson: typeof data !== 'string'
        });
      }
      // Save to History
      const newHistoryItem: HistoryItem = {
        id: Date.now().toString(),
        method,
        url,
        timestamp: Date.now()
      };
      const updatedHistory = [newHistoryItem, ...history.slice(0, 99)]; // Keep last 100
      saveHistory(updatedHistory);

    } catch (e: any) {
      setResponse({
        status: 0,
        statusText: 'Error',
        time: 0,
        size: 0,
        data: null,
        headers: {},
        isJson: false,
        error: e.message || 'Error occurred'
      });
    } finally {
      setLoading(false);
    }
  };

  const updateHeader = (index: number, field: 'key' | 'value', val: string) => {
    const newHeaders = [...reqHeaders];
    newHeaders[index][field] = val;
    // Add new empty row if last row is filled
    if (index === reqHeaders.length - 1 && val) {
      newHeaders.push({ key: '', value: '' });
    }
    setReqHeaders(newHeaders);
  };

  const removeHeader = (index: number) => {
    if (reqHeaders.length > 1) {
      setReqHeaders(reqHeaders.filter((_, i) => i !== index));
    } else {
      setReqHeaders([{ key: '', value: '' }]);
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground font-sans overflow-hidden">
      <Navbar showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        history={history}
        setMethod={setMethod}
        setUrl={setUrl}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-background border-l border-border no-drag">
        {/* Top Title Bar spacer for Mac */}
        <div className="h-8 draggable-area flex items-center px-4 border-b border-border">
          <span className="text-xs text-muted-foreground font-medium tracking-wider">UNTITLED REQUEST</span>
        </div>

        <RequestPanel
          url={url} setUrl={setUrl}
          method={method} setMethod={setMethod}
          loading={loading} handleSend={handleSend}
          activeTab={activeTab} setActiveTab={setActiveTab}
          reqHeaders={reqHeaders} updateHeader={updateHeader} removeHeader={removeHeader}
          reqBody={reqBody} setReqBody={setReqBody}
        />

        <ResponseViewer
          response={response}
          loading={loading}
          activeResponseTab={activeResponseTab}
          setActiveResponseTab={setActiveResponseTab}
        />
      </div>
    </div>
  );
}

export default App;
