import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCreateChallenge } from '../hooks/useQueries';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';

export default function NewChallengeForm() {
  const navigate = useNavigate();
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const createMutation = useCreateChallenge();

  const [formData, setFormData] = useState({
    judulPakta: '',
    deskripsiPakta: '',
    durasiHari: '',
    jumlahStake: '',
    batasPeserta: '',
  });

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      toast.error('Silakan masuk terlebih dahulu');
      navigate({ to: '/' });
    }
  }, [isAuthenticated, isInitializing, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.judulPakta.trim()) {
      toast.error('Judul pakta harus diisi');
      return;
    }

    if (!formData.deskripsiPakta.trim()) {
      toast.error('Deskripsi pakta harus diisi');
      return;
    }

    const durasiHari = parseInt(formData.durasiHari);
    if (!durasiHari || durasiHari <= 0) {
      toast.error('Durasi hari harus lebih dari 0');
      return;
    }

    const jumlahStake = parseFloat(formData.jumlahStake);
    if (!jumlahStake || jumlahStake <= 0) {
      toast.error('Jumlah stake harus lebih dari 0');
      return;
    }

    try {
      // Convert ICP to e8s (1 ICP = 100,000,000 e8s)
      const stakeInE8s = BigInt(Math.floor(jumlahStake * 100000000));
      
      const challengeId = await createMutation.mutateAsync({
        title: formData.judulPakta,
        description: formData.deskripsiPakta,
        rules: `Check-in harian diperlukan selama ${durasiHari} hari berturut-turut. Stake: ${jumlahStake} ICP.`,
        stakeAmount: stakeInE8s,
        durationDays: BigInt(durasiHari),
      });

      toast.success('Pakta berhasil dibuat!');
      navigate({ to: `/tantangan/${challengeId}` });
    } catch (error: any) {
      console.error('Error creating challenge:', error);
      toast.error(error.message || 'Gagal membuat pakta');
    }
  };

  if (!isAuthenticated && !isInitializing) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <Button
        variant="ghost"
        onClick={() => navigate({ to: '/' })}
        className="mb-8 gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl">Formulir Pakta Baru</CardTitle>
          <CardDescription>
            Buat tantangan fitness baru dengan aturan dan stake yang Anda tentukan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="judulPakta">
                Judul Pakta <span className="text-destructive">*</span>
              </Label>
              <Input
                id="judulPakta"
                placeholder="Contoh: 30 Hari Push-up Challenge"
                value={formData.judulPakta}
                onChange={(e) => setFormData({ ...formData, judulPakta: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deskripsiPakta">
                Deskripsi Pakta <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="deskripsiPakta"
                placeholder="Jelaskan tujuan dan detail tantangan fitness Anda..."
                value={formData.deskripsiPakta}
                onChange={(e) => setFormData({ ...formData, deskripsiPakta: e.target.value })}
                rows={4}
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="durasiHari">
                  Durasi (Hari) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="durasiHari"
                  type="number"
                  min="1"
                  placeholder="30"
                  value={formData.durasiHari}
                  onChange={(e) => setFormData({ ...formData, durasiHari: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jumlahStake">
                  Jumlah Stake (ICP) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="jumlahStake"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="1.00"
                  value={formData.jumlahStake}
                  onChange={(e) => setFormData({ ...formData, jumlahStake: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="batasPeserta">Batas Peserta (Opsional)</Label>
              <Input
                id="batasPeserta"
                type="number"
                min="1"
                placeholder="Tidak terbatas"
                value={formData.batasPeserta}
                onChange={(e) => setFormData({ ...formData, batasPeserta: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Kosongkan jika tidak ada batasan jumlah peserta
              </p>
            </div>

            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium">Catatan:</p>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Stake akan dikunci selama durasi tantangan</li>
                <li>Peserta harus check-in setiap hari</li>
                <li>Prize pool dibagi untuk peserta yang menyelesaikan tantangan</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: '/' })}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="flex-1"
              >
                {createMutation.isPending ? 'Membuat...' : 'Buat Pakta'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
