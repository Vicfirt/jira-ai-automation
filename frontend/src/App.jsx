import { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, processing, success, error
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const [streamedData, setStreamedData] = useState('');
  const [currentStep, setCurrentStep] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [webhookPath, setWebhookPath] = useState('/api-n8n/webhook-test/doc');
  const [jiraBoardUrl, setJiraBoardUrl] = useState('https://your-domain.atlassian.net/jira/software/projects/PROJ/boards/1');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setMessage('');
      setResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setStatus('idle');
      setMessage('');
      setResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async () => {
    if (!file) return;

    setStatus('uploading');
    setMessage('Connecting to pipeline...');
    setStreamedData('');
    setResult(null);

    const formData = new FormData();
    formData.append('file0', file);

    try {
      const response = await fetch(webhookPath, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setStatus('processing');
      setMessage('Processing pipeline stream...');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setStreamedData((prev) => prev + chunk);
        
        // Simple keyword detection to update the high-level status
        if (chunk.includes('AI Agent') || chunk.includes('Perplexity') || chunk.includes('assistant')) {
          setCurrentStep('Perplexity thinking...');
        } else if (chunk.includes('Code') || chunk.includes('JavaScript') || chunk.includes('Extracted JSON')) {
          setCurrentStep('Handling results...');
        } else if (chunk.includes('Jira') || chunk.includes('issue') || chunk.includes('Create')) {
          setCurrentStep('Creating Jira tickets...');
        }
      }

      setStatus('success');
      setCurrentStep('All tasks complete!');
      setMessage('Processing complete!');

      // Try to parse the final accumulated data as JSON for the tickets display
      try {
        // Look for JSON in the accumulated stream
        const jsonMatch = accumulated.match(/[\\[{][\s\S]*[\\]}]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          setResult(Array.isArray(parsed) ? parsed : [parsed]);
        }
      } catch (e) {
        console.warn('Could not parse final stream as JSON', e);
      }

    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage(error.message || 'Error processing file.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl mb-2">
            Jira Task Automation
          </h1>
          <p className="text-lg text-slate-600">
            Upload your documents and let AI create Jira tickets for you.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
          <div className="p-8">
            <div className="flex justify-end mb-4">
              <button 
                onClick={() => setShowSettings(!showSettings)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                title="Settings"
              >
                <Settings size={20} />
              </button>
            </div>

            {showSettings && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Webhook Path
                </label>
                <input
                  type="text"
                  value={webhookPath}
                  onChange={(e) => setWebhookPath(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="/webhook/..."
                />
                <p className="mt-1 text-xs text-slate-500">
                  Relative to the proxy target (http://localhost:5678)
                </p>
              </div>
            )}

            {showSettings && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Jira Board URL
                </label>
                <input
                  type="text"
                  value={jiraBoardUrl}
                  onChange={(e) => setJiraBoardUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="https://..."
                />
                <p className="mt-1 text-xs text-slate-500">
                  Link to your project board
                </p>
              </div>
            )}

            <div 
              className={cn(
                "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ease-in-out",
                status === 'uploading' ? "bg-slate-50 border-indigo-300" : "hover:bg-slate-50 hover:border-indigo-300",
                file ? "border-indigo-500 bg-indigo-50/30" : "border-slate-300"
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
              />
              
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className={cn(
                  "p-4 rounded-full transition-colors",
                  file ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-400"
                )}>
                  {file ? <FileText size={32} /> : <Upload size={32} />}
                </div>
                
                <div className="space-y-1">
                  <p className="text-lg font-medium text-slate-700">
                    {file ? file.name : "Drop your file here, or click to browse"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {file ? `${(file.size / 1024).toFixed(2)} KB` : "Supports PDF, TXT, DOCX"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={handleSubmit}
                disabled={!file || status === 'uploading'}
                className={cn(
                  "w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed",
                  status === 'uploading' && "cursor-wait"
                )}
              >
                {status === 'uploading' ? (
                  <>
                    <Loader2 className="animate-spin mr-2" size={20} />
                    Processing...
                  </>
                ) : (
                  "Process File"
                )}
              </button>
            </div>

            {/* Simple Step Indicator */}
            {(status === 'processing' || status === 'success') && currentStep && (
              <div className="mt-8 mb-4 animate-in fade-in duration-500">
                <div className="flex items-center space-x-3 mb-6 bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
                  <div className="bg-indigo-600 p-2 rounded-lg">
                    <Loader2 className={cn("text-white", status === 'processing' && "animate-spin")} size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Current Status</p>
                    <p className="text-lg font-bold text-indigo-900">{currentStep}</p>
                  </div>
                </div>
              </div>
            )}

            {message && (
              <div className={cn(
                "mt-6 p-4 rounded-lg flex items-start justify-between",
                status === 'success' ? "bg-green-50 text-green-800" : 
                status === 'error' ? "bg-red-50 text-red-800" : "bg-blue-50 text-blue-800"
              )}>
                <div className="flex items-start space-x-3">
                  {status === 'success' && <CheckCircle className="flex-shrink-0 mt-0.5" size={20} />}
                  {status === 'error' && <AlertCircle className="flex-shrink-0 mt-0.5" size={20} />}
                  <p className="text-sm font-medium">{message}</p>
                </div>
                
                {status === 'success' && jiraBoardUrl && (
                  <a 
                    href={jiraBoardUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-4 text-sm font-bold underline hover:text-green-900 transition-colors flex items-center shrink-0"
                  >
                    View Jira Board <span className="ml-1">&rarr;</span>
                  </a>
                )}
              </div>
            )}

            {/* Stream Output */}
            {streamedData && (
              <div className="mt-6">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Pipeline Live Output
                </p>
                <div className="bg-slate-900 rounded-lg p-4 font-mono text-xs text-indigo-300 overflow-y-auto max-h-40 border border-slate-800 shadow-inner">
                  {streamedData}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Section */}
        {result && Array.isArray(result) && result.length > 0 && (
          <div className="mt-10 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-bold text-slate-900">Created Tickets</h2>
            <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-2">
              {result.map((ticket, index) => {
                // n8n might return the ticket nested in a 'json' property or directly
                const data = ticket.json || ticket;
                return (
                  <div key={index} className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className={cn(
                          "px-2.5 py-0.5 rounded-full text-xs font-medium",
                          data.priority === 'High' ? "bg-red-100 text-red-800" :
                          data.priority === 'Medium' ? "bg-yellow-100 text-yellow-800" :
                          "bg-green-100 text-green-800"
                        )}>
                          {data.priority || 'Normal'}
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          {data.issueType || 'Task'}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-2">
                        {data.summary || 'No Summary'}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                        {data.description || 'No Description'}
                      </p>
                      
                      {data.labels && (
                        <div className="flex flex-wrap gap-2 mt-auto">
                          {(Array.isArray(data.labels) ? data.labels : [data.labels]).map((label, i) => (
                            <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                              {label}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {data.key && (
                         <div className="mt-4 pt-4 border-t border-slate-100">
                            <a href={`#${data.key}`} className="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center">
                               View in Jira <span className="ml-1">&rarr;</span>
                            </a>
                         </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;