import React, { useRef, useState } from 'react'
import { Upload, X, Link as LinkIcon, Image, Loader2 } from 'lucide-react'

/**
 * Image upload — uses API when onUploadFile is provided and user is authenticated.
 */
export default function ImageUpload({ value, onChange, label = 'Image', aspectHint, onUploadFile }) {
  const inputRef = useRef(null)
  const [mode, setMode] = useState('upload')
  const [urlInput, setUrlInput] = useState(value?.startsWith('http') ? value : '')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const processFile = async (file) => {
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, WebP, etc.)')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5 MB')
      return
    }

    if (onUploadFile) {
      setUploading(true)
      try {
        const url = await onUploadFile(file)
        onChange(url)
      } catch (err) {
        setError(err.message || 'Upload failed')
      } finally {
        setUploading(false)
      }
      return
    }

    const reader = new FileReader()
    reader.onload = e => onChange(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleFileChange = e => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  const handleDrop = e => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const handleUrlApply = () => {
    if (!urlInput.trim()) return
    onChange(urlInput.trim())
  }

  const handleClear = () => {
    onChange('')
    setUrlInput('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium">{label}</label>
        <div className="flex gap-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${mode === 'upload' ? 'bg-primary text-white' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Upload size={11} /> Upload
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded flex items-center gap-1 transition-colors ${mode === 'url' ? 'bg-primary text-white' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <LinkIcon size={11} /> URL
          </button>
        </div>
      </div>

      {value ? (
        <div className="relative mb-2 rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
          <img src={value} alt="Preview" className="w-full h-36 object-cover" />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        mode === 'upload' && (
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && inputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg h-36 flex flex-col items-center justify-center cursor-pointer transition-colors mb-2 ${
              dragging ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/50 hover:bg-gray-50'
            } ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            {uploading ? (
              <>
                <Loader2 size={28} className="text-primary animate-spin mb-2" />
                <p className="text-sm text-gray-400">Uploading...</p>
              </>
            ) : (
              <>
                <Image size={28} className="text-gray-300 mb-2" />
                <p className="text-sm text-gray-400">Click or drag & drop to upload</p>
                {aspectHint && <p className="text-xs text-gray-300 mt-1">{aspectHint}</p>}
                <p className="text-xs text-gray-300 mt-0.5">JPG, PNG, WebP · Max 5 MB</p>
              </>
            )}
          </div>
        )
      )}

      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

      {mode === 'url' && !value && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleUrlApply())}
            placeholder="https://example.com/image.jpg"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button type="button" onClick={handleUrlApply} className="px-3 py-2 bg-primary text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors">
            Apply
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
