'use client';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { auth, db, storage } from '@/firebase';
import { onAuthStateChanged, updatePassword, updateProfile, User } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { User as UserIcon, Lock, Camera, History, Trash2, Loader2, Save, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Props {
  title?: string; sections?: string[]; allowPhotoUpload?: boolean;
  photoStoragePath?: string; showActivityLog?: boolean;
  style?: string; requireAuth?: boolean;
}

export function ProfileManagementBlock({
  title = 'My Profile', sections = ['personal-info', 'change-password', 'profile-photo'],
  allowPhotoUpload = true, photoStoragePath = 'avatars/',
  showActivityLog = false, style = 'tabs', requireAuth = true
}: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState(sections[0] || 'personal-info');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth!, async (u) => {
      if (u) {
        setUser(u);
        if (db) {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) setProfile(snap.data());
        }
        setLoading(false);
      } else if (requireAuth) {
        router.push('/login');
      } else {
        setLoading(false);
      }
    });
    return () => unsub();
  }, [router, requireAuth]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setMessage({ type: '', text: '' });
    try {
      if (db && user) {
        await updateDoc(doc(db, 'users', user.uid), profile);
        await updateProfile(user, { displayName: profile.name });
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setUpdating(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage) return;
    setUpdating(true);
    try {
      const storageRef = ref(storage, `${photoStoragePath}${user.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      await updateProfile(user, { photoURL: url });
      if (db) await updateDoc(doc(db, 'users', user.uid), { photoURL: url });
      setProfile({ ...profile, photoURL: url });
      setMessage({ type: 'success', text: 'Photo updated!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: 'Failed to upload photo.' });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
  );

  if (!user) return null;

  const Nav = (
    <div className={cn('flex gap-2 mb-8 overflow-x-auto pb-2', style === 'tabs' ? 'border-b' : 'flex-col')}>
      {sections.includes('personal-info') && (
        <button onClick={() => setActiveTab('personal-info')} className={cn('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap', activeTab === 'personal-info' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
          <UserIcon className="w-4 h-4" /> Personal Info
        </button>
      )}
      {sections.includes('change-password') && (
        <button onClick={() => setActiveTab('change-password')} className={cn('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap', activeTab === 'change-password' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
          <Lock className="w-4 h-4" /> Password
        </button>
      )}
      {showActivityLog && (
        <button onClick={() => setActiveTab('activity-log')} className={cn('flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap', activeTab === 'activity-log' ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>
          <History className="w-4 h-4" /> Activity
        </button>
      )}
    </div>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black">{title}</h1>
          <button onClick={() => auth?.signOut()} className="flex items-center gap-2 text-sm text-destructive font-semibold hover:underline">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <div className={cn('flex flex-col lg:flex-row gap-10', style === 'single-page' && 'lg:flex-col')}>
          {style !== 'single-page' && <div className="lg:w-64 flex-shrink-0">{Nav}</div>}

          <div className="flex-1 bg-card border rounded-2xl p-8 shadow-sm">
            {message.text && (
              <div className={cn('mb-6 p-4 rounded-xl text-sm font-medium border', message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200')}>
                {message.text}
              </div>
            )}

            {activeTab === 'personal-info' && (
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                {sections.includes('profile-photo') && allowPhotoUpload && (
                  <div className="flex flex-col items-center gap-4 mb-8">
                    <div className="relative group">
                      <div className="w-24 h-24 rounded-full bg-muted overflow-hidden border-4 border-background shadow-md">
                        {profile?.photoURL || user.photoURL ? (
                          <img src={profile?.photoURL || user.photoURL!} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground"><UserIcon className="w-10 h-10" /></div>
                        )}
                      </div>
                      <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                        <Camera className="w-6 h-6" />
                        <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                      </label>
                    </div>
                    <p className="text-xs text-muted-foreground">Click to upload new photo</p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Full Name</label>
                    <input type="text" value={profile?.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full px-4 py-2 rounded-xl border bg-background" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email Address</label>
                    <input type="email" value={user.email || ''} disabled className="w-full px-4 py-2 rounded-xl border bg-muted cursor-not-allowed" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Bio</label>
                  <textarea value={profile?.bio || ''} onChange={e => setProfile({...profile, bio: e.target.value})} className="w-full px-4 py-2 rounded-xl border bg-background h-24 resize-none" placeholder="Tell us about yourself..." />
                </div>
                <button type="submit" disabled={updating} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-60">
                  {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </button>
              </form>
            )}

            {activeTab === 'change-password' && (
              <form className="space-y-4 max-w-sm">
                <p className="text-sm text-muted-foreground mb-4">To change your password, we will send a reset link to your email.</p>
                <button type="button" onClick={() => auth?.currentUser?.email && auth?.signOut() && router.push('/forgot-password')} className="w-full py-2.5 rounded-xl border font-semibold hover:bg-muted transition-colors">
                  Send Reset Link
                </button>
              </form>
            )}

            {activeTab === 'activity-log' && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Recent activity logs will appear here.</p>
                <div className="border rounded-xl p-4 bg-muted/30">
                  <p className="text-xs font-mono text-muted-foreground">No recent activity found.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
