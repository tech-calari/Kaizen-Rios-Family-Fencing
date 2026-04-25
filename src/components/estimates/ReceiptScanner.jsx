import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Camera, Upload, Loader2, CheckCircle2, AlertCircle, ScanLine } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { cn } from '@/lib/utils';

export default function ReceiptScanner({ onItemsExtracted }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState('upload'); // 'upload' | 'scanning' | 'preview' | 'error'
  const [preview, setPreview] = useState(null);
  const [extractedItems, setExtractedItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const reset = () => {
    setStep('upload');
    setPreview(null);
    setExtractedItems([]);
    setErrorMsg('');
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(reset, 300);
  };

  const processImage = async (file) => {
    setPreview(URL.createObjectURL(file));
    setStep('scanning');

    // Upload the image
    const { file_url } = await base44.integrations.Core.UploadFile({ file });

    // Use AI to extract line items from the receipt
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a receipt parsing assistant for a fencing contractor. 
      Analyze this receipt image and extract all line items (materials, supplies, labor, etc.).
      For each item, determine the most appropriate category from: materials, labor, hardware, concrete, other.
      For the unit, use one of: each, linear_ft, sq_ft, bag, box, roll, hour, day, panel, section.
      Extract the quantity and unit cost. If only a total is shown with no quantity, set quantity to 1 and unit_cost to the total.
      Return ONLY items that are actual purchased goods or services — skip subtotals, taxes, totals, headers.`,
      file_urls: [file_url],
      response_json_schema: {
        type: 'object',
        properties: {
          vendor: { type: 'string', description: 'Store or vendor name from the receipt' },
          receipt_date: { type: 'string', description: 'Date on the receipt (YYYY-MM-DD)' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' },
                category: { type: 'string' },
                quantity: { type: 'number' },
                unit: { type: 'string' },
                unit_cost: { type: 'number' },
                total: { type: 'number' },
              }
            }
          },
          receipt_total: { type: 'number', description: 'Grand total from receipt' }
        }
      }
    });

    if (!result?.items?.length) {
      setErrorMsg('No line items could be extracted from this image. Please ensure it\'s a clear photo of a receipt.');
      setStep('error');
      return;
    }

    // Normalize items
    const normalized = result.items.map(item => ({
      name: item.name || 'Unknown Item',
      description: item.description || (result.vendor ? `From ${result.vendor}` : ''),
      category: item.category || 'materials',
      quantity: Number(item.quantity) || 1,
      unit: item.unit || 'each',
      unit_cost: Number(item.unit_cost) || 0,
      total: Number(item.total) || (Number(item.quantity) * Number(item.unit_cost)) || 0,
    }));

    setExtractedItems(normalized);
    setStep('preview');
  };

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    processImage(file);
  };

  const handleAppend = () => {
    onItemsExtracted(extractedItems);
    handleClose();
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => setOpen(true)}
      >
        <ScanLine className="w-3.5 h-3.5" />
        Scan Receipt
      </Button>

      <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose(); else setOpen(true); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Receipt</DialogTitle>
            <DialogDescription>
              Take a photo or upload a receipt image to automatically extract line items.
            </DialogDescription>
          </DialogHeader>

          {/* Step: Upload */}
          {step === 'upload' && (
            <div className="space-y-4">
              <div
                className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
              >
                <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium text-sm">Drop receipt image here</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files[0])}
                />
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="w-4 h-4" />
                Take Photo with Camera
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files[0])}
                />
              </Button>
            </div>
          )}

          {/* Step: Scanning */}
          {step === 'scanning' && (
            <div className="space-y-4">
              {preview && (
                <div className="relative rounded-lg overflow-hidden bg-muted max-h-48">
                  <img src={preview} alt="Receipt" className="w-full h-48 object-contain" />
                  <div className="absolute inset-0 bg-background/60 flex flex-col items-center justify-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    </div>
                    <p className="text-sm font-medium">Scanning receipt...</p>
                    <p className="text-xs text-muted-foreground">AI is extracting line items</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step: Preview extracted items */}
          {step === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-primary font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Found {extractedItems.length} item{extractedItems.length !== 1 ? 's' : ''}
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {extractedItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted/40 rounded-lg text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {item.category} · {item.quantity} {item.unit?.replace(/_/g, ' ')} @ ${item.unit_cost?.toFixed(2)}
                      </p>
                    </div>
                    <span className="font-semibold ml-3 tabular-nums shrink-0">${item.total?.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1" onClick={reset}>Rescan</Button>
                <Button className="flex-1" onClick={handleAppend}>
                  Add {extractedItems.length} Item{extractedItems.length !== 1 ? 's' : ''}
                </Button>
              </div>
            </div>
          )}

          {/* Step: Error */}
          {step === 'error' && (
            <div className="space-y-4">
              {preview && (
                <img src={preview} alt="Receipt" className="w-full h-36 object-contain rounded-lg bg-muted" />
              )}
              <div className="flex items-start gap-3 p-4 bg-destructive/5 rounded-lg border border-destructive/20">
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-destructive">Extraction failed</p>
                  <p className="text-xs text-muted-foreground mt-1">{errorMsg}</p>
                </div>
              </div>
              <Button variant="outline" className="w-full" onClick={reset}>Try Again</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}