import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, Calendar, Trophy, ArrowLeft } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUserChallenges, useGetParticipant, useCheckIn } from '../hooks/useQueries';
import { toast } from 'sonner';
import { useEffect } from 'react';

export default function UserDashboard() {
  const navigate = useNavigate();
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      toast.error('Silakan masuk terlebih dahulu');
      navigate({ to: '/' });
    }
  }, [isAuthenticated, isInitializing, navigate]);

  const { data: challenges, isLoading: challengesLoading } = useGetUserChallenges();
  const { data: participant, isLoading: participantLoading } = useGetParticipant();
  const checkInMutation = useCheckIn();

  const handleCheckIn = async (challengeId: bigint) => {
    try {
      await checkInMutation.mutateAsync(challengeId);
      toast.success('Check-in berhasil! Tetap semangat! 💪');
    } catch (error: any) {
      console.error('Check-in error:', error);
      toast.error(error.message || 'Gagal melakukan check-in');
    }
  };

  if (!isAuthenticated && !isInitializing) {
    return null;
  }

  if (challengesLoading || participantLoading || isInitializing) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const activeChallenges = challenges?.filter((c) => c.status === 'active') || [];
  const completedChallenges = challenges?.filter((c) => c.status === 'completed') || [];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate({ to: '/tantangan' })}
          className="mb-4 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Button>
        <h1 className="text-3xl md:text-4xl font-bold">Dashboard Saya</h1>
        <p className="text-muted-foreground mt-2">Pantau progress tantangan fitness Anda</p>
      </div>

      {activeChallenges.length === 0 && completedChallenges.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Anda belum bergabung dengan tantangan apapun
            </p>
            <Button onClick={() => navigate({ to: '/tantangan' })}>Jelajahi Tantangan</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* Active Challenges */}
          {activeChallenges.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Tantangan Aktif</h2>
              <div className="space-y-4">
                {activeChallenges.map((challenge) => {
                  const checkInCount = participant?.checkIns.length || 0;
                  const totalDays = Number(challenge.durationDays);
                  const progress = (checkInCount / totalDays) * 100;
                  const canCheckIn = participant?.challengeId === challenge.id;

                  return (
                    <Card key={challenge.id.toString()} className="border-2">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-xl mb-2">{challenge.title}</CardTitle>
                            <CardDescription>{challenge.description}</CardDescription>
                          </div>
                          <Badge variant="default">Aktif</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Progress Check-in</span>
                            <span className="font-semibold">
                              {checkInCount} dari {totalDays} hari
                            </span>
                          </div>
                          <Progress value={progress} className="h-3" />
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-primary" />
                            <span>{totalDays} hari</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                            <span>{checkInCount} check-in</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Trophy className="h-4 w-4 text-primary" />
                            <span>{(Number(challenge.prizePool) / 100000000).toFixed(2)} ICP</span>
                          </div>
                        </div>

                        {canCheckIn && (
                          <Button
                            className="w-full gap-2"
                            onClick={() => handleCheckIn(challenge.id)}
                            disabled={checkInMutation.isPending}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {checkInMutation.isPending ? 'Memproses...' : 'CHECK-IN HARI INI'}
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {/* Completed Challenges */}
          {completedChallenges.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Tantangan Selesai</h2>
              <div className="space-y-4">
                {completedChallenges.map((challenge) => (
                  <Card key={challenge.id.toString()} className="opacity-75">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-xl mb-2">{challenge.title}</CardTitle>
                          <CardDescription>{challenge.description}</CardDescription>
                        </div>
                        <Badge variant="secondary">Selesai</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Tantangan ini telah selesai. Terima kasih atas partisipasi Anda!
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
