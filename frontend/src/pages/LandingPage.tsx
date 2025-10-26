import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useState } from 'react';
import TrustModal from '../components/TrustModal';

export default function LandingPage() {
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const [showTrustModal, setShowTrustModal] = useState(false);

  const handleCreateChallenge = async () => {
    if (!isAuthenticated) {
      await login();
      // After login, navigate to form
      setTimeout(() => {
        navigate({ to: '/pakta-baru' });
      }, 500);
    } else {
      navigate({ to: '/pakta-baru' });
    }
  };

  const handleJoinChallenge = () => {
    navigate({ to: '/tantangan' });
  };

  const handleTrustInfo = () => {
    setShowTrustModal(true);
  };

  const features = [
    {
      icon: '/assets/generated/fitness-icon-transparent.dim_64x64.png',
      title: 'Buat Pakta Olahraga',
      description:
        'Ciptakan tantangan fitness dengan aturan yang jelas. Tentukan durasi, stake ICP, dan target harian untuk membangun komitmen yang kuat.',
      onClick: handleCreateChallenge,
    },
    {
      icon: '/assets/generated/trophy-icon-transparent.dim_64x64.png',
      title: 'Gabung Tantangan',
      description:
        'Bergabung dengan komunitas yang berkomitmen. Stake ICP Anda dan buktikan dedikasi untuk mencapai target fitness bersama.',
      onClick: handleJoinChallenge,
    },
    {
      icon: '/assets/generated/blockchain-icon-transparent.dim_64x64.png',
      title: 'Akuntabilitas On-Chain',
      description:
        'Setiap check-in tercatat di blockchain. Transparansi penuh, tidak ada manipulasi. Raih hadiah dari prize pool jika berhasil menyelesaikan tantangan.',
      onClick: handleTrustInfo,
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      {/* Hero Section */}
      <div className="text-center mb-16 md:mb-24">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
          Komitmen Fitness,
          <br />
          <span className="text-primary">Terjamin On-Chain</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Platform akuntabilitas fitness berbasis blockchain. Stake ICP, check-in harian, dan raih hadiah dari prize pool.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            onClick={() => navigate({ to: '/tantangan' })}
            className="gap-2 text-base"
          >
            Lihat Tantangan
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-6 md:gap-8">
        {features.map((feature, index) => (
          <Card
            key={index}
            className="border-2 hover:border-primary/50 transition-all cursor-pointer hover:shadow-lg"
            onClick={feature.onClick}
          >
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 flex items-center justify-center">
                <img
                  src={feature.icon}
                  alt={feature.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <CardTitle className="text-xl">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center text-base">
                {feature.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CTA Section */}
      <div className="mt-16 md:mt-24 text-center">
        <div className="bg-primary/5 border-2 border-primary/20 rounded-lg p-8 md:p-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">
            Siap Memulai Perjalanan Fitness Anda?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Bergabunglah dengan komunitas yang berkomitmen untuk mencapai target fitness mereka dengan akuntabilitas on-chain.
          </p>
          <Button
            size="lg"
            onClick={() => navigate({ to: '/tantangan' })}
            className="gap-2"
          >
            Jelajahi Tantangan
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <TrustModal open={showTrustModal} onOpenChange={setShowTrustModal} />
    </div>
  );
}
