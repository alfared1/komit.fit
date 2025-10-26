import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shield, Check } from 'lucide-react';

interface TrustModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TrustModal({ open, onOpenChange }: TrustModalProps) {
  const trustPoints = [
    {
      title: 'Aman',
      description: 'Data dan transaksi Anda dilindungi oleh teknologi blockchain Internet Computer',
    },
    {
      title: 'Netral',
      description: 'Tidak ada pihak ketiga yang dapat memanipulasi hasil atau aturan tantangan',
    },
    {
      title: 'Transparan',
      description: 'Semua check-in dan transaksi tercatat secara permanen dan dapat diverifikasi',
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 w-16 h-16 flex items-center justify-center bg-primary/10 rounded-full">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            Kepercayaan Anda Ditenagai oleh Kode
          </DialogTitle>
          <DialogDescription className="text-center">
            Komit.fit dibangun di atas Internet Computer blockchain untuk memberikan jaminan keamanan dan transparansi maksimal
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {trustPoints.map((point, index) => (
            <div key={index} className="flex gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Check className="h-4 w-4 text-primary" />
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-1">{point.title}</h4>
                <p className="text-sm text-muted-foreground">{point.description}</p>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={() => onOpenChange(false)} className="w-full">
          Tutup
        </Button>
      </DialogContent>
    </Dialog>
  );
}
