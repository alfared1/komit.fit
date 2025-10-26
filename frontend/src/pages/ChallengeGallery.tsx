import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Coins, Trophy } from 'lucide-react';
import { useGetAllChallenges } from '../hooks/useQueries';

export default function ChallengeGallery() {
  const navigate = useNavigate();
  const { data: challenges, isLoading, isError } = useGetAllChallenges();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">Tantangan Tersedia</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4 text-destructive">Terjadi Kesalahan</h1>
          <p className="text-muted-foreground">Gagal memuat tantangan. Silakan coba lagi.</p>
        </div>
      </div>
    );
  }

  const activeChallenges = challenges?.filter((c) => c.status === 'active') || [];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Tantangan Tersedia</h1>
        <p className="text-muted-foreground text-lg">
          Pilih tantangan yang sesuai dengan target fitness Anda
        </p>
      </div>

      {activeChallenges.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            Belum ada tantangan aktif saat ini. Periksa kembali nanti!
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeChallenges.map((challenge) => (
            <Card
              key={challenge.id.toString()}
              className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-lg"
              onClick={() =>
                navigate({ to: '/tantangan/$challengeId', params: { challengeId: challenge.id.toString() } })
              }
            >
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <CardTitle className="text-xl">{challenge.title}</CardTitle>
                  <Badge variant="default" className="ml-2">
                    {challenge.status === 'active' ? 'Aktif' : 'Selesai'}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">{challenge.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="font-medium">{challenge.participants.length} Peserta</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Coins className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      Stake: {(Number(challenge.stakeAmount) / 100000000).toFixed(2)} ICP
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Trophy className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      Prize Pool: {(Number(challenge.prizePool) / 100000000).toFixed(2)} ICP
                    </span>
                  </div>
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs text-muted-foreground">
                      Durasi: {challenge.durationDays.toString()} hari
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
