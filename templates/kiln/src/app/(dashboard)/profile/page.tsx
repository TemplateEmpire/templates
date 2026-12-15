'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  bio: string | null;
  avatarUrl: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export default function ProfilePage() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    const fetchProfile = async () => {
      try {
        const res = await fetchWithAuth('/api/users/me');
        if (res.status === 401) {
          await logout();
          return;
        }
        if (!res.ok) {
          setError('Failed to load profile');
          return;
        }
        const data = await res.json();
        setProfile(data.data);
      } catch {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [authLoading, isAuthenticated, fetchWithAuth, logout]);

  if (loading || authLoading) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="h-64 bg-muted animate-pulse rounded-xl" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{error ?? 'Failed to load profile.'}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Profile</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/settings">Edit Profile</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={profile.name}
                width={64}
                height={64}
                unoptimized
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-semibold">
                {profile.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <CardTitle>{profile.name}</CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium capitalize">{profile.role}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email Status</dt>
              <dd className="font-medium">
                {profile.emailVerified ? 'Verified' : 'Not verified'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Member Since</dt>
              <dd className="font-medium">
                {new Date(profile.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Last Updated</dt>
              <dd className="font-medium">
                {new Date(profile.updatedAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </dd>
            </div>
          </dl>

          {profile.bio && (
            <dl className="pt-4 border-t border-border">
              <dt className="text-muted-foreground text-sm mb-1">Bio</dt>
              <dd className="text-sm">{profile.bio}</dd>
            </dl>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
