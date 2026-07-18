import React, { useState } from 'react';
import { Upload, File, X } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

const FileUpload = ({ onFileSelect, accept = ".pdf", maxSize = 5 }) => {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            onFileSelect && onFileSelect(selectedFile);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            setFile(droppedFile);
            onFileSelect && onFileSelect(droppedFile);
        }
    };

    const removeFile = () => {
        setFile(null);
        onFileSelect && onFileSelect(null);
    };

    return (
        <div className="w-full">
            {!file ? (
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                        "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                        isDragging ? "border-primary-500 bg-primary-50" : "border-gray-300 hover:border-gray-400"
                    )}
                >
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-700 mb-2">Upload Resume</h3>
                    <p className="text-sm text-gray-500 mb-4">
                        PDF format, max {maxSize}MB
                    </p>
                    <label>
                        <Button type="button" variant="default" asChild>
                            <span className="cursor-pointer">
                                Choose File
                                <input
                                    type="file"
                                    accept={accept}
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </span>
                        </Button>
                    </label>
                    <p className="text-xs text-gray-400 mt-3">or drag and drop here</p>
                </div>
            ) : (
                <div className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                            <File className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <p className="text-sm text-gray-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={removeFile}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
