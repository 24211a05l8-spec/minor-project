import React, { useState, useRef } from 'react';
import { Upload, X, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';

const FileUploadZone = ({ label, onFileSelect, accept = ".jpg,.jpeg,.png,.pdf", icon: Icon = Upload }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleFile = (selectedFile) => {
        if (!selectedFile) return;

        // Max size 15MB
        if (selectedFile.size > 15 * 1024 * 1024) {
            setError('File size exceeds 15MB limit');
            return;
        }

        setError('');
        setFile(selectedFile);
        onFileSelect(selectedFile);

        // Preview for images
        if (selectedFile.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(selectedFile);
        } else {
            setPreview(null);
        }
    };

    const onDrop = (e) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files[0];
        handleFile(droppedFile);
    };

    const onRemove = (e) => {
        e.stopPropagation();
        setFile(null);
        setPreview(null);
        onFileSelect(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="space-y-2">
            <label className="ag-label">{label}</label>
            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                className={`border-2 border-dashed rounded-xl p-5 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[120px] 
                ${file ? 'border-[#00FFB2]/50 bg-[#00FFB2]/5' : 'border-[rgba(0,255,180,0.15)] bg-white/[0.03] hover:border-[#00FFB2]/40 hover:bg-white/[0.05]'}`}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => handleFile(e.target.files[0])}
                    accept={accept}
                    className="hidden"
                />

                {!file ? (
                    <div className="text-center">
                        <div className="bg-[#00FFB2]/10 p-3 rounded-full inline-block mb-3">
                            <Icon className="w-5 h-5 text-[#00FFB2]" />
                        </div>
                        <p className="text-[11px] font-bold tracking-widest uppercase text-[#e0fff5]">
                            Click to Upload <span className="text-[#00FFB2]/60 font-medium ml-1">or drag & drop</span>
                        </p>
                        <p className="text-[10px] text-[#4a7a6a] mt-1 uppercase font-mono tracking-tighter">PNG · JPG · PDF · MAX 15MB</p>
                    </div>
                ) : (
                    <div className="w-full flex items-center gap-4 animate-fade-in">
                        {preview ? (
                            <div className="relative group">
                                <img src={preview} alt="Preview" className="w-14 h-14 rounded-lg object-cover border border-[#00FFB2]/20" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                    <ImageIcon className="w-4 h-4 text-white" />
                                </div>
                            </div>
                        ) : (
                            <div className="w-14 h-14 rounded-lg bg-[#00FFB2]/10 flex items-center justify-center border border-[#00FFB2]/20">
                                <FileText className="w-6 h-6 text-[#00FFB2]" />
                            </div>
                        )}
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#e0fff5] truncate">{file.name}</p>
                            <p className="text-[10px] font-mono text-[#4a7a6a] mt-0.5 uppercase">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <button
                            onClick={onRemove}
                            className="p-2 h-9 w-9 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20"
                        >
                            <X className="w-4 h-4 text-red-500" />
                        </button>
                    </div>
                )}
            </div>
            {error && <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider pl-1 font-mono flex items-center gap-1.5"><AlertCircle className="w-3 h-3" /> {error}</p>}
        </div>
    );
};

export default FileUploadZone;
