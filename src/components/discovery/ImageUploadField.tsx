import React, { useState, useRef } from 'react';
import { Upload, Link as LinkIcon, X, Image as ImageIcon, Loader } from 'lucide-react';
import { discoveryImageApi } from '../../lib/discoveryApi';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  helpText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'https://example.com/image.jpg',
  helpText
}) => {
  const [mode, setMode] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file');
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size must be less than 10MB');
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      const result = await discoveryImageApi.upload(file);
      onChange(result.url);
    } catch (error: any) {
      console.error('Upload error:', error);
      setUploadError(error.response?.data?.error || 'Failed to upload image');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleClear = () => {
    onChange('');
    setUploadError(null);
  };

  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">
        {label}
      </label>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
            mode === 'url'
              ? 'bg-orange-100 text-orange-700 border border-orange-300'
              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
          }`}
        >
          <LinkIcon size={14} />
          URL
        </button>
        <button
          type="button"
          onClick={() => setMode('upload')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
            mode === 'upload'
              ? 'bg-orange-100 text-orange-700 border border-orange-300'
              : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
          }`}
        >
          <Upload size={14} />
          Upload
        </button>
      </div>

      {/* URL Input Mode */}
      {mode === 'url' && (
        <div className="relative">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-2 pr-10 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none text-sm"
          />
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-2 top-2 p-1 text-slate-400 hover:text-slate-600 rounded"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Upload Mode */}
      {mode === 'upload' && (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id={`file-upload-${label.replace(/\s+/g, '-')}`}
          />
          
          {!value ? (
            <label
              htmlFor={`file-upload-${label.replace(/\s+/g, '-')}`}
              className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                uploading
                  ? 'border-orange-300 bg-orange-50'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-slate-400'
              }`}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader size={24} className="text-orange-600 animate-spin" />
                  <span className="text-sm text-slate-600">Uploading...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload size={24} className="text-slate-400" />
                  <span className="text-sm text-slate-600">Click to upload image</span>
                  <span className="text-xs text-slate-400">PNG, JPG, GIF up to 10MB</span>
                </div>
              )}
            </label>
          ) : (
            <div className="relative">
              <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg bg-slate-50">
                <ImageIcon size={20} className="text-slate-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate">{value}</p>
                  <p className="text-xs text-slate-500">Image uploaded successfully</p>
                </div>
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 text-slate-400 hover:text-red-600 rounded flex-shrink-0"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Error Message */}
      {uploadError && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600">
          {uploadError}
        </div>
      )}

      {/* Help Text */}
      {helpText && !uploadError && (
        <p className="mt-2 text-xs text-slate-500">{helpText}</p>
      )}

      {/* Preview */}
      {value && (
        <div className="mt-3">
          <img
            src={value}
            alt="Preview"
            className="w-full h-32 object-cover rounded-lg border border-slate-200"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      )}
    </div>
  );
};
