import { useNavigate, useParams } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, Coins, Trophy, Calendar, ArrowLeft, Lock } from 'lucide-react';
import { useGetChallenge, useJoinChallenge } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';

export default function ChallengeDetail() {
  const { challengeId } = useParams({ from: '/tantangan/$challengeId' });
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  const { data: challenge, isLoading, isError } = useGetChallenge(BigInt(challengeId));
  const joinMutation = useJoinChallenge();

  const handleJoin = async () => {
    if (!isAuthenticated) {
      await login();
      return;
    }

    if (!challenge) return;

    const userPrincipal = identity!.getPrincipal();
    const isAlreadyJoined = challenge.participants.some(
      (p) => p.toString() === userPrincipal.toString()
    );

    if (isAlreadyJoined) {
      toast.error('Anda sudah bergabung dengan tantangan ini');
      return;
    }

    try {
      await joinMutation.mutateAsync(challenge.id);
      toast.success('Berhasil bergabung dengan tantangan!');
      navigate({ to: '/dashboard' });
    } catch (error: any) {
      console.error('Join error:', error);
      toast.error(error.message || 'Gagal bergabung dengan tantangan');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Skeleton className="h-64 w-full" />
          </div>
          <div>
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !challenge) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-destructive">Tantangan Tidak Ditemukan</h1>
          <Button onClick={() => navigate({ to: '/tantangan' })}>Kembali ke Galeri</Button>
        </div>
      </div>
    );
  }

  const isAlreadyJoined =
    isAuthenticated &&
    challenge.participants.some((p) => p.toString() === identity!.getPrincipal().toString());

  return (
    <div className="container mx-auto px-4 py-12">
      <Button variant="ghost" onClick={() => navigate({ to: '/tantangan' })} className="mb-8 gap-2">
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between mb-2">
                <CardTitle className="text-2xl md:text-3xl">{challenge.title}</CardTitle>
                <Badge variant="default">{challenge.status === 'active' ? 'Aktif' : 'Selesai'}</Badge>
              </div>
              <CardDescription className="text-base">{challenge.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-3">Aturan Tantangan</h3>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm whitespace-pre-wrap">{challenge.rules}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Durasi</p>
                    <p className="font-semibold">{challenge.durationDays.toString()} Hari</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Peserta</p>
                    <p className="font-semibold">{challenge.participants.length} Orang</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Participants List */}
          <Card>
            <CardHeader>
              <CardTitle>Daftar Peserta</CardTitle>
            </CardHeader>
            <CardContent>
              {challenge.participants.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Belum ada peserta. Jadilah yang pertama!
                </p>
              ) : (
                <div className="space-y-3">
                  {challenge.participants.map((participant, index) => (
                    <div
                      key={participant.toString()}
                      className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg"
                    >
                      <Avatar>
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {index + 1}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{participant.toString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle>Info Stake</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                <Coins className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Stake Diperlukan</p>
                  <p className="text-xl font-bold">
                    {(Number(challenge.stakeAmount) / 100000000).toFixed(2)} ICP
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-lg">
                <Trophy className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Total Prize Pool</p>
                  <p className="text-xl font-bold">
                    {(Number(challenge.prizePool) / 100000000).toFixed(2)} ICP
                  </p>
                </div>
              </div>

              {isAlreadyJoined ? (
                <Button className="w-full" onClick={() => navigate({ to: '/dashboard' })}>
                  Lihat Dashboard
                </Button>
              ) : (
                <Button
                  className="w-full gap-2"
                  onClick={handleJoin}
                  disabled={joinMutation.isPending || isLoggingIn}
                >
                  <Lock className="h-4 w-4" />
                  {!isAuthenticated
                    ? 'Masuk & Gabung'
                    : joinMutation.isPending
                      ? 'Memproses...'
                      : 'Gabung Pakta Ini'}
                </Button>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Stake Anda akan dikunci selama tantangan berlangsung
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
