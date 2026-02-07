'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function UploadPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<any>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      setError(null);
    } else {
      setError('Please upload a CSV file');
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Please upload a CSV file');
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + 10, 90));
    }, 200);

    try {
      const result = await api.uploadDataset(file);
      setUploadProgress(100);
      setUploadResult(result);
      
      // Navigate to analysis page after a short delay
      setTimeout(() => {
        router.push(`/analyze?dataset=${result.dataset_id}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span className="font-bold text-xl">ML Pipeline</span>
          </Link>
          {/* Step indicator */}
          <div className="hidden md:flex items-center gap-4">
            {['Upload', 'Analyze', 'Preprocess', 'Train', 'Results'].map((step, i) => (
              <div key={step} className="flex items-center gap-2">
                <div className={`step-indicator ${i === 0 ? 'active' : 'pending'}`}>
                  {i + 1}
                </div>
                <span className={`text-sm ${i === 0 ? 'text-white' : 'text-white/40'}`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">
              Upload Your <span className="gradient-text">Dataset</span>
            </h1>
            <p className="text-white/60 text-lg">
              Drop your CSV file below and we'll analyze it for you.
              We'll tell you exactly what to do with your data.
            </p>
          </div>

          {/* Upload area */}
          <div
            className={`dropzone ${isDragging ? 'active' : ''} ${file ? 'border-green-400' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="hidden"
              id="file-input"
            />
            
            {!file ? (
              <>
                <div className="text-6xl mb-4">📁</div>
                <h3 className="text-xl font-semibold mb-2">
                  Drag & Drop your CSV file here
                </h3>
                <p className="text-white/60 mb-4">or</p>
                <label htmlFor="file-input" className="btn-primary cursor-pointer">
                  Browse Files
                </label>
                <p className="text-white/40 text-sm mt-4">
                  Supported format: CSV • Max size: 100MB
                </p>
              </>
            ) : (
              <div className="text-center">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-semibold mb-2">{file.name}</h3>
                <p className="text-white/60">{formatFileSize(file.size)}</p>
              </div>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-300">
              ⚠️ {error}
            </div>
          )}

          {/* Upload progress */}
          {uploading && (
            <div className="mt-6">
              <div className="flex justify-between text-sm mb-2">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-bar-fill"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Success message */}
          {uploadResult && (
            <div className="mt-6 p-6 rounded-2xl glass border border-green-400/50">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">🎉</span>
                <div>
                  <h3 className="font-semibold text-lg">Upload Successful!</h3>
                  <p className="text-white/60">Redirecting to analysis...</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 rounded-xl bg-white/5">
                  <div className="text-2xl font-bold text-primary-400">{uploadResult.info.rows}</div>
                  <div className="text-sm text-white/60">Rows</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5">
                  <div className="text-2xl font-bold text-accent-400">{uploadResult.info.columns}</div>
                  <div className="text-sm text-white/60">Columns</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5">
                  <div className="text-2xl font-bold text-green-400">Ready</div>
                  <div className="text-sm text-white/60">Status</div>
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          {file && !uploading && !uploadResult && (
            <div className="mt-8 text-center">
              <button onClick={handleUpload} className="btn-primary text-lg">
                Analyze My Data →
              </button>
              <button 
                onClick={() => setFile(null)}
                className="block mx-auto mt-4 text-white/60 hover:text-white"
              >
                Choose different file
              </button>
            </div>
          )}

          {/* Help section */}
          <div className="mt-12 p-6 rounded-2xl glass">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <span>💡</span> Tips for best results
            </h3>
            <ul className="space-y-2 text-white/60">
              <li>• First row should contain column headers</li>
              <li>• Use consistent formatting (no mixed types in columns)</li>
              <li>• Remove any completely empty rows or columns</li>
              <li>• Common delimiters (comma, semicolon) are auto-detected</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
