import React, { useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, Upload, X, Eye, Star, AlertCircle } from 'lucide-react';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { toast } from 'sonner';

const MediaUploadSection = () => {
    const { formData, updateField, validationErrors, clearFieldError } = useTrekForm();
    const fileInputRef = useRef();

    const MAX_FILES = 5;
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    // Handle file selection
    const handleFileSelect = useCallback((files) => {
        const currentFiles = formData.media || [];
        const filesArray = Array.from(files);

        // Check total files limit
        if (currentFiles.length + filesArray.length > MAX_FILES) {
            toast.error(`Maximum ${MAX_FILES} images allowed`);
            return;
        }

        const validFiles = [];
        const errors = [];

        filesArray.forEach((file, index) => {
            // Check file type
            if (!ALLOWED_TYPES.includes(file.type)) {
                errors.push(`File ${index + 1}: Invalid format. Use JPG, PNG, or WebP`);
                return;
            }

            // Check file size
            if (file.size > MAX_FILE_SIZE) {
                errors.push(`File ${index + 1}: Too large. Max size is 5MB`);
                return;
            }

            validFiles.push(file);
        });

        // Show errors if any
        if (errors.length > 0) {
            errors.forEach(error => toast.error(error));
        }

        // Process valid files
        if (validFiles.length > 0) {
            const processFiles = validFiles.map((file) => {
                return new Promise((resolve) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        resolve({
                            file: file,
                            preview: e.target.result,
                            name: file.name,
                            size: file.size,
                            type: file.type,
                            caption: '',
                            isCover: false
                        });
                    };
                    reader.readAsDataURL(file);
                });
            });

            Promise.all(processFiles).then((processedFiles) => {
                const updatedMedia = [...currentFiles, ...processedFiles];

                // If this is the first image, make it cover
                if (currentFiles.length === 0 && processedFiles.length > 0) {
                    processedFiles[0].isCover = true;
                }

                updateField('media', updatedMedia);
                
                // Clear validation error when images are added
                if (updatedMedia.length > 0 && validationErrors.media) {
                    clearFieldError('media');
                }
                
                toast.success(`${validFiles.length} image(s) added successfully`);
            });
        }
    }, [formData.media, updateField, validationErrors.media, clearFieldError]);

    // Handle drag and drop
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files);
        }
    }, [handleFileSelect]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
    }, []);

    // Handle file input change
    const handleFileInputChange = (e) => {
        if (e.target.files) {
            handleFileSelect(e.target.files);
        }
    };

    // Remove image
    const handleRemoveImage = (index) => {
        const updatedMedia = [...(formData.media || [])];
        const removedImage = updatedMedia[index];
        updatedMedia.splice(index, 1);

        // If removed image was cover, make first image as cover
        if (removedImage.isCover && updatedMedia.length > 0) {
            updatedMedia[0].isCover = true;
        }

        updateField('media', updatedMedia);
        toast.success('Image removed');
    };

    // Set cover image
    const handleSetCover = (index) => {
        const updatedMedia = [...(formData.media || [])];

        // Remove cover from all images
        updatedMedia.forEach(img => img.isCover = false);

        // Set new cover
        updatedMedia[index].isCover = true;

        updateField('media', updatedMedia);
        toast.success('Cover image updated');
    };

    // Update image caption
    const handleCaptionChange = (index, caption) => {
        const updatedMedia = [...(formData.media || [])];
        updatedMedia[index].caption = caption;
        updateField('media', updatedMedia);
    };

    // Open file selector
    const openFileSelector = () => {
        fileInputRef.current?.click();
    };

    const currentMedia = formData.media || [];

    return (
        <div className="space-y-8">
            {/* Alert with requirements */}
            <Alert className="border-amber-200 bg-amber-50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                    <div>
                        <div>
                            <strong>Image Requirements:</strong> At least 1 image is required. Maximum 5 images allowed. Upload high-quality photos that showcase your trek.
                        </div>
                        <div>
                            <strong>Tip:</strong> Click the star icon on any image to set it as the cover image.
                        </div>
                    </div>
                </AlertDescription>
            </Alert>

            <div>
                <Label className={`text-sm font-semibold ${validationErrors.media ? "text-red-600" : "text-gray-700"
                    }`}>
                    Trek Images (Max 5) - At least 1 required
                    {validationErrors.media && (
                        <span className="ml-2 text-xs text-red-500 bg-red-50 px-2 py-1 rounded">
                            ⚠️ At least 1 image required
                        </span>
                    )}
                </Label>

                <div className="mt-2 space-y-4">
                    {/* Image Upload Area */}
                    <div
                        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${validationErrors.media
                                ? "border-red-300 bg-red-50 hover:border-red-500 hover:bg-red-100"
                                : "border-pink-300 bg-gradient-to-br from-pink-50 to-rose-50 hover:border-pink-500 hover:bg-pink-100"
                            }`}
                        onDragOver={(e) => {
                            e.preventDefault();
                            e.currentTarget.classList.add("border-pink-500", "bg-pink-100");
                        }}
                        onDragLeave={(e) => {
                            e.preventDefault();
                            e.currentTarget.classList.remove("border-pink-500", "bg-pink-100");
                        }}
                        onDrop={(e) => {
                            e.preventDefault();
                            e.currentTarget.classList.remove("border-pink-500", "bg-pink-100");
                            const files = Array.from(e.dataTransfer.files);
                            handleFileSelect(files);
                        }}
                    >
                        <Camera className={`h-12 w-12 mx-auto mb-4 ${validationErrors.media ? "text-red-500" : "text-pink-500"
                            }`} />
                        <p className="text-sm font-medium text-gray-700">
                            Upload trek images (Maximum 5)
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            PNG, JPG up to 5MB each • Drag & drop supported
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleFileInputChange}
                            className="hidden"
                            id="trek-images-input"
                            disabled={currentMedia.length >= MAX_FILES}
                        />
                        <label
                            htmlFor="trek-images-input"
                            className="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-pink-600 text-white hover:bg-pink-700 h-10 px-4 py-2 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {currentMedia.length >= MAX_FILES
                                ? "Maximum Images Reached"
                                : "Choose Images"}
                        </label>
                    </div>

                    {validationErrors.media && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                            <AlertCircle className="h-4 w-4" />
                            {validationErrors.media}
                        </p>
                    )}

                    {/* Selected Images Preview */}
                    {currentMedia.length > 0 && (
                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-gray-700">
                                Selected Images ({currentMedia.length}/5)
                                {currentMedia.some(img => img.isCover) && (
                                    <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                        ✓ Cover set
                                    </span>
                                )}
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                {currentMedia.map((image, index) => (
                                    <div key={index} className="relative group">
                                        <div className={`aspect-square rounded-lg overflow-hidden border-2 ${image.isCover ? "border-green-500 bg-green-50" : "border-gray-200"
                                            }`}>
                                            <img
                                                src={image.preview}
                                                alt={`Trek image ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            {image.isCover && (
                                                <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                                    Cover
                                                </div>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(index)}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                        {!image.isCover && (
                                            <button
                                                type="button"
                                                onClick={() => handleSetCover(index)}
                                                className="absolute bottom-2 right-2 bg-orange-500 text-white rounded-full p-1 hover:bg-orange-600 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Set as Cover Image"
                                            >
                                                <Star className="h-3 w-3" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MediaUploadSection;