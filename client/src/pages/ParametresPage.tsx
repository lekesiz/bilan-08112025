import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { User, Bell, Lock, Palette, Upload } from "lucide-react";
import { useLocation } from "wouter";

export default function ParametresPage() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  
  // États pour les formulaires
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    bio: "",
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    nouveauxMessages: true,
    rappelsSeances: true,
    miseAJourBilans: true,
  });

  const [displaySettings, setDisplaySettings] = useState({
    theme: "light",
    language: "fr",
    compactMode: false,
  });

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  
  // Simuler l'upload pour l'instant (l'endpoint sera ajouté plus tard)
  const handlePhotoUploadMutation = async (photoBase64: string, mimeType: string) => {
    // TODO: Implémenter l'appel à trpc.user.uploadPhoto.mutate()
    console.log("Upload photo:", { photoBase64: photoBase64.substring(0, 50) + '...', mimeType });
    toast.success("Photo de profil mise à jour (simulation)");
    setUploadingPhoto(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation de la taille (2MB max)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Fichier trop volumineux. Taille maximale : 2MB");
      return;
    }

    // Validation du type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Type de fichier non autorisé. Formats acceptés : JPEG, PNG, GIF, WebP");
      return;
    }

    setUploadingPhoto(true);

    // Convertir en base64
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      await handlePhotoUploadMutation(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Mutations tRPC (simulées pour l'instant)
  const updateProfile = {
    mutate: (data: any) => {
      console.log("Update profile:", data);
      toast.success("Profil mis à jour avec succès");
    },
    isPending: false,
  };

  const updateNotifications = {
    mutate: (data: any) => {
      console.log("Update notifications:", data);
      toast.success("Préférences de notifications mises à jour");
    },
    isPending: false,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(profileData);
  };

  const handleNotificationsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateNotifications.mutate(notificationSettings);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container max-w-5xl py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-2">Gérez votre profil et vos préférences</p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Lock className="w-4 h-4" />
              Sécurité
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="display" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Affichage
            </TabsTrigger>
          </TabsList>

          {/* Onglet Profil */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
                <CardDescription>
                  Mettez à jour vos informations de profil
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  {/* Photo de profil */}
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <input
                        type="file"
                        id="photo-upload"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        className="flex items-center gap-2"
                        onClick={() => document.getElementById('photo-upload')?.click()}
                        disabled={uploadingPhoto}
                      >
                        <Upload className="w-4 h-4" />
                        {uploadingPhoto ? 'Upload en cours...' : 'Changer la photo'}
                      </Button>
                      <p className="text-sm text-gray-500 mt-2">JPG, PNG ou GIF. Max 2MB.</p>
                    </div>
                  </div>

                  {/* Nom */}
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom complet</Label>
                    <Input
                      id="name"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      placeholder="Votre nom complet"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      placeholder="votre.email@exemple.com"
                    />
                  </div>

                  {/* Téléphone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      placeholder="+33 6 12 34 56 78"
                    />
                  </div>

                  {/* Bio */}
                  <div className="space-y-2">
                    <Label htmlFor="bio">Biographie</Label>
                    <Textarea
                      id="bio"
                      value={profileData.bio}
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                      placeholder="Parlez-nous de vous..."
                      rows={4}
                    />
                  </div>

                  {/* Rôle (lecture seule) */}
                  <div className="space-y-2">
                    <Label>Rôle</Label>
                    <div className="px-3 py-2 bg-gray-100 rounded-md text-gray-700 capitalize">
                      {user.role}
                    </div>
                  </div>

                  <Button type="submit" disabled={updateProfile.isPending}>
                    {updateProfile.isPending ? "Enregistrement..." : "Enregistrer les modifications"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Sécurité */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Sécurité du compte</CardTitle>
                <CardDescription>
                  Gérez votre mot de passe et la sécurité de votre compte
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Changer le mot de passe</h3>
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Mot de passe actuel</Label>
                    <Input id="current-password" type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Nouveau mot de passe</Label>
                    <Input id="new-password" type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirmer le nouveau mot de passe</Label>
                    <Input id="confirm-password" type="password" placeholder="••••••••" />
                  </div>
                  <Button disabled>Changer le mot de passe (à venir)</Button>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4">Sessions actives</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">Session actuelle</p>
                        <p className="text-sm text-gray-600">Dernière activité : Maintenant</p>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Notifications */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Préférences de notifications</CardTitle>
                <CardDescription>
                  Choisissez comment vous souhaitez être notifié
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleNotificationsSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Canaux de notification</h3>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="email-notif">Notifications par email</Label>
                        <p className="text-sm text-gray-600">Recevoir les notifications par email</p>
                      </div>
                      <Switch
                        id="email-notif"
                        checked={notificationSettings.emailNotifications}
                        onCheckedChange={(checked) =>
                          setNotificationSettings({ ...notificationSettings, emailNotifications: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="sms-notif">Notifications par SMS</Label>
                        <p className="text-sm text-gray-600">Recevoir les notifications par SMS</p>
                      </div>
                      <Switch
                        id="sms-notif"
                        checked={notificationSettings.smsNotifications}
                        onCheckedChange={(checked) =>
                          setNotificationSettings({ ...notificationSettings, smsNotifications: checked })
                        }
                      />
                    </div>
                  </div>

                  <div className="border-t pt-6 space-y-4">
                    <h3 className="text-lg font-semibold">Types de notifications</h3>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="msg-notif">Nouveaux messages</Label>
                        <p className="text-sm text-gray-600">Être notifié des nouveaux messages</p>
                      </div>
                      <Switch
                        id="msg-notif"
                        checked={notificationSettings.nouveauxMessages}
                        onCheckedChange={(checked) =>
                          setNotificationSettings({ ...notificationSettings, nouveauxMessages: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="seance-notif">Rappels de séances</Label>
                        <p className="text-sm text-gray-600">Rappels avant les séances planifiées</p>
                      </div>
                      <Switch
                        id="seance-notif"
                        checked={notificationSettings.rappelsSeances}
                        onCheckedChange={(checked) =>
                          setNotificationSettings({ ...notificationSettings, rappelsSeances: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="bilan-notif">Mises à jour des bilans</Label>
                        <p className="text-sm text-gray-600">Notifications sur l'avancement des bilans</p>
                      </div>
                      <Switch
                        id="bilan-notif"
                        checked={notificationSettings.miseAJourBilans}
                        onCheckedChange={(checked) =>
                          setNotificationSettings({ ...notificationSettings, miseAJourBilans: checked })
                        }
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={updateNotifications.isPending}>
                    {updateNotifications.isPending ? "Enregistrement..." : "Enregistrer les préférences"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Affichage */}
          <TabsContent value="display">
            <Card>
              <CardHeader>
                <CardTitle>Préférences d'affichage</CardTitle>
                <CardDescription>
                  Personnalisez l'apparence de l'interface
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="theme">Thème</Label>
                    <select
                      id="theme"
                      className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md"
                      value={displaySettings.theme}
                      onChange={(e) => setDisplaySettings({ ...displaySettings, theme: e.target.value })}
                    >
                      <option value="light">Clair</option>
                      <option value="dark">Sombre</option>
                      <option value="auto">Automatique</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="language">Langue</Label>
                    <select
                      id="language"
                      className="w-full mt-2 px-3 py-2 border border-gray-300 rounded-md"
                      value={displaySettings.language}
                      onChange={(e) => setDisplaySettings({ ...displaySettings, language: e.target.value })}
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="compact">Mode compact</Label>
                      <p className="text-sm text-gray-600">Affichage plus dense des informations</p>
                    </div>
                    <Switch
                      id="compact"
                      checked={displaySettings.compactMode}
                      onCheckedChange={(checked) =>
                        setDisplaySettings({ ...displaySettings, compactMode: checked })
                      }
                    />
                  </div>
                </div>

                <Button disabled>Enregistrer les préférences (à venir)</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
