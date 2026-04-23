import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import api from '../../utils/api';

const ScanReceipt = () => {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const intervalRef = useRef(null);

  const [isCameraSupported, setIsCameraSupported] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [receiptCode, setReceiptCode] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window;
    setIsCameraSupported(Boolean(hasBarcodeDetector));

    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsScanning(false);
  };

  const verifyReceipt = async (codeToVerify) => {
    const cleanedCode = codeToVerify.trim();
    if (!cleanedCode) return;

    setLoading(true);
    setError('');
    setReceipt(null);

    try {
      const response = await api.post('/karmachari/receipt/scan', {
        receiptCode: cleanedCode
      });
      setReceipt(response.data?.receipt || null);
    } catch (err) {
      setError(err.response?.data?.message || t('receipt.scanFailed'));
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      if (!isCameraSupported) {
        setError(t('receipt.cameraNotSupported'));
        return;
      }

      const BarcodeDetectorCtor = window.BarcodeDetector;
      detectorRef.current = new BarcodeDetectorCtor({ formats: ['qr_code'] });

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setError('');
      setIsScanning(true);

      intervalRef.current = window.setInterval(async () => {
        if (!videoRef.current || !detectorRef.current) return;

        try {
          const barcodes = await detectorRef.current.detect(videoRef.current);
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            const scannedCode = barcodes[0].rawValue;
            setReceiptCode(scannedCode);
            stopCamera();
            verifyReceipt(scannedCode);
          }
        } catch {
          // Ignore intermittent detection frame errors
        }
      }, 700);
    } catch (err) {
      setError(t('receipt.cameraPermissionError'));
      stopCamera();
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    verifyReceipt(receiptCode);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">{t('receipt.scanPageTitle')}</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('receipt.scanQrTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-hidden rounded-2xl border bg-slate-50">
              <video ref={videoRef} className="h-[280px] w-full object-cover" playsInline muted />
            </div>

            <div className="flex gap-3">
              <Button type="button" onClick={startCamera} disabled={isScanning}>
                {isScanning ? t('receipt.scanning') : t('receipt.startScanning')}
              </Button>
              <Button type="button" variant="outline" onClick={stopCamera} disabled={!isScanning}>
                {t('receipt.stopScanning')}
              </Button>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('receipt.manualEntryTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <Input
                value={receiptCode}
                onChange={(e) => setReceiptCode(e.target.value)}
                placeholder={t('receipt.receiptCodePlaceholder')}
              />
              <Button type="submit" disabled={loading}>
                {loading ? t('common.loading') : t('receipt.verifyReceipt')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {receipt && (
        <Card className="mt-6 border-emerald-200 bg-emerald-50/50">
          <CardHeader>
            <CardTitle>{t('receipt.receiptTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
            <p><span className="font-semibold">{t('receipt.receiptCode')}:</span> {receipt.receiptCode}</p>
            <p><span className="font-semibold">{t('receipt.transactionId')}:</span> {receipt.transactionId}</p>
            <p><span className="font-semibold">{t('shetkari.cropName')}:</span> {receipt.cropName}</p>
            <p><span className="font-semibold">{t('vyapari.farmer')}:</span> {receipt.farmerName}</p>
            <p><span className="font-semibold">{t('receipt.traderName')}:</span> {receipt.traderName}</p>
            <p><span className="font-semibold">{t('shetkari.quantity')}:</span> {receipt.quantity} {t(`units.${receipt.unit}`)}</p>
            <p><span className="font-semibold">{t('shetkari.vehicleName')}:</span> {receipt.vehicleName}</p>
            <p><span className="font-semibold">{t('shetkari.soldPrice')}:</span> Rs. {receipt.price}</p>
            <p><span className="font-semibold">{t('shetkari.totalAmount')}:</span> Rs. {Number(receipt.totalAmount || 0).toLocaleString()}</p>
            <p><span className="font-semibold">{t('common.date')}:</span> {new Date(receipt.transactionDate).toLocaleDateString()}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ScanReceipt;
