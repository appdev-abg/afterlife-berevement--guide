import { useState, useRef, useCallback } from "react";
import { useDroppable } from '@dnd-kit/core';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { 
  Upload, 
  FileText, 
  Camera, 
  Eye, 
  Trash2, 
  Download,
  RefreshCcw,
  CheckCircle,
  XCircle,
  Clock,
  CameraOff,
  RotateCcw
} from "lucide-react";
import type { OcrDocument } from "@shared/schema";

interface DocumentScannerProps {
  document?: OcrDocument;
  onDocumentProcessed?: (document: OcrDocument) => void;
  onDocumentDeleted?: (documentId: string) => void;
}

export function DocumentScanner({ 
  document, 
  onDocumentProcessed, 
  onDocumentDeleted 
}: DocumentScannerProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Upload and create document mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      // Convert file to base64 for server processing
      const fileBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      
      // Create the OCR document record with file data
      const documentData = {
        fileName: file.name,
        fileUrl: fileBase64, // Send base64 data for server processing
        documentType: detectDocumentType(file.name),
      };
      
      const response = await apiRequest("POST", "/api/ocr-documents", documentData);
      return response.json();
    },
    onSuccess: (newDocument: OcrDocument) => {
      queryClient.invalidateQueries({ queryKey: ["/api/ocr-documents"] });
      onDocumentProcessed?.(newDocument);
      
      // Auto-process the document
      processMutation.mutate(newDocument.id);
      
      toast({
        title: "Document Uploaded",
        description: `${newDocument.fileName} has been uploaded and processing has started.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Process document mutation
  const processMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await apiRequest("POST", `/api/ocr-documents/${documentId}/process`);
      return response.json();
    },
    onSuccess: (processedDocument: OcrDocument) => {
      queryClient.invalidateQueries({ queryKey: ["/api/ocr-documents"] });
      onDocumentProcessed?.(processedDocument);
      
      toast({
        title: "Processing Complete",
        description: "Document has been successfully processed and data extracted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Processing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      await apiRequest("DELETE", `/api/ocr-documents/${documentId}`);
    },
    onSuccess: (_, documentId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/ocr-documents"] });
      onDocumentDeleted?.(documentId);
      
      toast({
        title: "Document Deleted",
        description: "Document has been successfully deleted.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    // Supported file types: images and documents
    const supportedTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/bmp',
      'image/webp',
      'application/pdf',
      'application/msword', // .doc
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'text/plain', // .txt
      'application/rtf', // .rtf
      'text/rtf' // .rtf (alternative MIME type)
    ];

    const fileExtension = file.name.toLowerCase().split('.').pop();
    const supportedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'pdf', 'doc', 'docx', 'txt', 'rtf'];

    if (!supportedTypes.includes(file.type) && !supportedExtensions.includes(fileExtension || '')) {
      toast({
        title: "Invalid File Type",
        description: "Please select an image (JPG, PNG, etc.) or document file (PDF, DOC, DOCX, TXT, RTF)",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 50 * 1024 * 1024) { // Increased to 50MB for document files
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 50MB",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    
    // Only create preview URL for images
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  // Camera functionality
  const startCamera = useCallback(async () => {
    try {
      console.log('Starting camera access...');
      
      // Check if camera is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported');
      }

      // Check permissions first
      if (navigator.permissions) {
        try {
          const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
          console.log('Camera permission status:', permission.state);
          
          if (permission.state === 'denied') {
            throw new Error('Camera permission denied by user');
          }
        } catch (permError) {
          console.log('Permission query failed:', permError);
          // Continue anyway, some browsers don't support this
        }
      }

      // Request camera access with fallback options
      let stream;
      try {
        console.log('Trying with rear camera preference...');
        // Try with preferred settings (rear camera)
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        console.log('Rear camera access successful');
      } catch (err) {
        console.log('Rear camera failed, trying any camera:', err);
        // Fallback to any available camera
        stream = await navigator.mediaDevices.getUserMedia({
          video: true
        });
        console.log('Basic camera access successful');
      }
      
      setCameraStream(stream);
      setCameraActive(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      toast({
        title: "Camera Started",
        description: "Position your document in the camera view and tap capture",
      });
    } catch (error) {
      console.error('Error accessing camera:', error);
      console.log('Error type:', typeof error);
      console.log('Error name:', (error as any)?.name);
      console.log('Error message:', (error as any)?.message);
      console.log('Navigator availability:', !!navigator.mediaDevices);
      console.log('getUserMedia availability:', !!navigator.mediaDevices?.getUserMedia);
      console.log('Location protocol:', location.protocol);
      console.log('Hostname:', location.hostname);
      
      let errorMessage = "Unable to access camera.";
      
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError') {
          errorMessage = "Camera permission denied. Please allow camera access and try again.";
        } else if (error.name === 'NotFoundError') {
          errorMessage = "No camera found on this device.";
        } else if (error.name === 'NotSupportedError') {
          errorMessage = "Camera not supported on this device.";
        } else if (error.name === 'SecurityError') {
          errorMessage = "Camera access blocked by security policy.";
        } else if (error.name === 'AbortError') {
          errorMessage = "Camera access was aborted.";
        } else if (error.name === 'NotReadableError') {
          errorMessage = "Camera is already in use by another application.";
        } else if (error.name === 'OverconstrainedError') {
          errorMessage = "Camera constraints could not be satisfied.";
        } else if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
          errorMessage = "Camera access requires a secure connection (HTTPS).";
        } else {
          errorMessage = `Camera error: ${error.name} - ${error.message}`;
        }
      }
      
      // Show specific guidance for permission denied
      if (error instanceof Error && error.name === 'NotAllowedError') {
        toast({
          title: "Camera Permission Required",
          description: "Please allow camera access in your browser settings. Look for a camera icon in your address bar and click 'Allow'.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Camera Access Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setCameraActive(false);
  }, [cameraStream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw the current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert canvas to blob
    canvas.toBlob((blob) => {
      if (blob) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const file = new File([blob], `document-scan-${timestamp}.jpg`, {
          type: 'image/jpeg'
        });
        
        handleFileSelect(file);
        stopCamera();
        
        toast({
          title: "Photo Captured",
          description: "Document captured successfully from camera",
        });
      }
    }, 'image/jpeg', 0.9);
  }, [handleFileSelect, stopCamera, toast]);

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  };

  const detectDocumentType = (fileName: string): string => {
    const name = fileName.toLowerCase();
    if (name.includes('death') || name.includes('certificate')) return 'death_certificate';
    if (name.includes('will') || name.includes('testament')) return 'will';
    if (name.includes('insurance') || name.includes('policy')) return 'insurance_policy';
    if (name.includes('bank') || name.includes('statement')) return 'bank_statement';
    if (name.includes('birth')) return 'birth_certificate';
    if (name.includes('marriage')) return 'marriage_certificate';
    if (name.includes('deed') || name.includes('property')) return 'property_deed';
    return 'unknown';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDocumentType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  // If we have an existing document, show its details
  if (document) {
    const extractedData = document.extractedData as any;
    
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-sage-600" />
              <div>
                <CardTitle className="text-lg">{document.fileName}</CardTitle>
                <div className="flex items-center space-x-2 mt-1">
                  {getStatusIcon(document.status || 'processing')}
                  <Badge className={getStatusColor(document.status || 'processing')}>
                    {document.status || 'Processing'}
                  </Badge>
                  {document.documentType && (
                    <Badge variant="outline">
                      {formatDocumentType(document.documentType)}
                    </Badge>
                  )}
                  {document.confidence && (
                    <Badge variant="secondary">
                      {Math.round(parseFloat(document.confidence.toString()) * 100)}% confidence
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {document.status === 'failed' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => processMutation.mutate(document.id)}
                  disabled={processMutation.isPending}
                >
                  <RefreshCcw className="w-4 h-4" />
                  Retry
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => deleteMutation.mutate(document.id)}
                disabled={deleteMutation.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {document.status === 'processing' && (
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Processing document...</p>
              <Progress value={75} className="w-full" />
            </div>
          )}
          
          {document.errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">
                <strong>Error:</strong> {document.errorMessage}
              </p>
            </div>
          )}
          
          {document.extractedText && (
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Extracted Text</h4>
              <Textarea
                value={document.extractedText}
                readOnly
                className="min-h-[100px] bg-gray-50"
              />
            </div>
          )}
          
          {extractedData?.extractedFields && Object.keys(extractedData.extractedFields).length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900">Extracted Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(extractedData.extractedFields).map(([key, value]) => (
                  <div key={key} className="p-3 bg-sage-50 rounded-md border border-sage-200">
                    <p className="text-xs font-medium text-sage-700 uppercase tracking-wide mb-1">
                      {key.replace(/_/g, ' ')}
                    </p>
                    <p className="text-sm text-gray-900">{value as string}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // File upload interface
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Camera className="w-5 h-5" />
          <span>Document Scanner</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Camera View */}
        {cameraActive && (
          <div className="space-y-4">
            <div className="relative bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-64 md:h-80 object-cover"
              />
              <div className="absolute inset-0 border-2 border-dashed border-white/50 m-4 rounded-lg pointer-events-none" />
              <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                Position document within the frame
              </div>
            </div>
            <div className="flex justify-center space-x-3">
              <Button
                onClick={capturePhoto}
                className="bg-sage-600 hover:bg-sage-700 text-white px-6"
              >
                <Camera className="w-5 h-5 mr-2" />
                Capture Photo
              </Button>
              <Button
                onClick={stopCamera}
                variant="outline"
                className="px-6"
              >
                <CameraOff className="w-5 h-5 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* File Upload Interface */}
        {!selectedFile && !cameraActive ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? 'border-sage-400 bg-sage-50'
                : 'border-gray-300 hover:border-sage-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Upload a document to scan
            </p>
            <p className="text-gray-600 mb-6">
              Drag and drop an image or document file here, or choose an option below
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <Button
                onClick={() => fileInputRef.current?.click()}
                className="bg-sage-600 hover:bg-sage-700 min-w-[120px]"
              >
                <Upload className="w-4 h-4 mr-2" />
                Select File
              </Button>
              
              <Button
                onClick={() => {
                  if (typeof window !== 'undefined' && window.document) {
                    const input = window.document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.capture = 'environment';
                    input.onchange = (e: Event) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) handleFileSelect(file);
                    };
                    input.click();
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]"
              >
                <Camera className="w-4 h-4 mr-2" />
                Open Camera App
              </Button>
            </div>

            {/* Camera Tips */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">📱 Photo Capture Tips</h4>
                <div className="text-xs text-blue-700 space-y-1">
                  <p>• The "Open Camera App" button opens your device camera directly</p>
                  <p>• On mobile: Opens camera app directly without browser permissions</p>
                  <p>• On desktop/website: Opens file browser to upload from computer</p>
                  <p>• For best results, ensure good lighting and hold camera steady</p>
                  <p>• Supported formats: JPG, PNG, HEIC, WebP, PDF, DOC, DOCX, TXT, RTF</p>
                </div>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf,.doc,.docx,.txt,.rtf"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />
            <p className="text-xs text-gray-500 mt-4">
              Supports: Images (JPG, PNG, GIF), Documents (PDF, DOC, DOCX, TXT, RTF) - Max 50MB
            </p>
          </div>
        ) : selectedFile ? (
          <div className="space-y-4">
            <div className="relative">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Document preview"
                  className="w-full max-h-64 object-contain rounded-lg border"
                />
              ) : (
                <div className="w-full h-48 bg-gray-100 rounded-lg border flex items-center justify-center">
                  <div className="text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
                className="absolute top-2 right-2"
              >
                <XCircle className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{selectedFile.name}</p>
                <p className="text-sm text-gray-600">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Button
                onClick={handleUpload}
                disabled={uploadMutation.isPending}
                className="bg-sage-600 hover:bg-sage-700"
              >
                {uploadMutation.isPending ? (
                  <>
                    <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload & Scan
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : null}
        
        {/* Hidden canvas for camera capture */}
        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  );
}