import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Menu, X, User, LogOut } from 'lucide-react';
import { useState } from 'react';

export default function Header() {
  const navigate = useNavigate();
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <button
          onClick={() => navigate({ to: '/' })}
          className="text-xl font-bold text-primary hover:opacity-80 transition-opacity"
        >
          Komit.fit
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            onClick={() => navigate({ to: '/tantangan' })}
            className="text-sm font-medium text-foreground hover:text-primary transition-colors"
          >
            Tantangan
          </button>
          {isAuthenticated && (
            <button
              onClick={() => navigate({ to: '/dashboard' })}
              className="text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Dashboard
            </button>
          )}
          {isAuthenticated ? (
            <Button
              onClick={clear}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </Button>
          ) : (
            <Button
              onClick={login}
              disabled={isLoggingIn}
              size="sm"
              className="gap-2"
            >
              <User className="h-4 w-4" />
              {isLoggingIn ? 'Masuk...' : 'Masuk'}
            </Button>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background">
          <nav className="container mx-auto flex flex-col gap-4 p-4">
            <button
              onClick={() => {
                navigate({ to: '/tantangan' });
                setMobileMenuOpen(false);
              }}
              className="text-left text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              Tantangan
            </button>
            {isAuthenticated && (
              <button
                onClick={() => {
                  navigate({ to: '/dashboard' });
                  setMobileMenuOpen(false);
                }}
                className="text-left text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Dashboard
              </button>
            )}
            {isAuthenticated ? (
              <Button
                onClick={() => {
                  clear();
                  setMobileMenuOpen(false);
                }}
                variant="outline"
                size="sm"
                className="gap-2 justify-start"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </Button>
            ) : (
              <Button
                onClick={() => {
                  login();
                  setMobileMenuOpen(false);
                }}
                disabled={isLoggingIn}
                size="sm"
                className="gap-2 justify-start"
              >
                <User className="h-4 w-4" />
                {isLoggingIn ? 'Masuk...' : 'Masuk'}
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
